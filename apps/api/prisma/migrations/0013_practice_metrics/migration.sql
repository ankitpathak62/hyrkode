BEGIN;

ALTER TABLE questions
  ALTER COLUMN acceptance_rate DROP DEFAULT,
  ALTER COLUMN acceptance_rate DROP NOT NULL,
  ADD COLUMN average_solve_sec INTEGER;

ALTER TABLE practice_attempts
  ADD COLUMN graded BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN active_seconds INTEGER CHECK (active_seconds BETWEEN 1 AND 21600);
CREATE INDEX practice_attempts_question_id_learner_key_created_at_idx
  ON practice_attempts (question_id, learner_key, created_at);

-- Previously the judge stored a user UUID, while self-reports used a browser key.
-- Account keys can never be supplied by the anonymous learner header.
UPDATE practice_attempts a SET learner_key = 'account:' || a.learner_key
FROM users u WHERE u.id::text = a.learner_key;

UPDATE practice_attempts a SET graded = false
FROM questions q WHERE a.question_id = q.id AND (
  q.format IN ('INTERVIEW','SYSTEM_DESIGN','TECHNICAL_CONCEPT','SCENARIO_BASED','SQL_QUERY')
  OR (q.format = 'CODING' AND a.learner_key NOT LIKE 'account:%')
);

-- Keep rankings cheap to page. Acceptances count submissions, solves count people,
-- and each learner contributes at most one measured successful session.
CREATE FUNCTION refresh_practice_metrics(qid uuid) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  PERFORM 1 FROM questions WHERE id = qid FOR NO KEY UPDATE;
  IF NOT FOUND THEN RETURN; END IF;

  UPDATE questions SET
    acceptance_rate = stats.rate,
    solve_count = stats.solves,
    average_solve_sec = stats.seconds
  FROM (
    SELECT round(100.0 * sum(correct) / nullif(sum(attempts), 0), 1) AS rate,
           count(*) FILTER (WHERE correct > 0) AS solves,
           round(avg(first_time)) AS seconds
    FROM (
      SELECT learner_key, count(*) AS attempts,
             count(*) FILTER (WHERE is_correct) AS correct,
             (array_agg(active_seconds ORDER BY created_at, id)
               FILTER (WHERE is_correct AND active_seconds IS NOT NULL))[1] AS first_time
      FROM practice_attempts WHERE question_id = qid AND graded
      GROUP BY learner_key
    ) per_learner
  ) stats WHERE id = qid;
END $$;

SELECT refresh_practice_metrics(id) FROM questions;

CREATE FUNCTION update_practice_metrics() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' OR (TG_OP = 'UPDATE' AND OLD.question_id <> NEW.question_id) THEN
    PERFORM refresh_practice_metrics(OLD.question_id);
  END IF;
  IF TG_OP <> 'DELETE' THEN
    PERFORM refresh_practice_metrics(NEW.question_id);
  END IF;
  RETURN NULL;
END $$;
CREATE TRIGGER practice_metrics AFTER INSERT OR UPDATE OR DELETE ON practice_attempts
FOR EACH ROW EXECUTE FUNCTION update_practice_metrics();

COMMIT;
