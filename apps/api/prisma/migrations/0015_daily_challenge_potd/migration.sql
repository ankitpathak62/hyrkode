-- Problem of the Day (POTD) non-repeating daily rotation & per-learner completions
CREATE TABLE IF NOT EXISTS "daily_challenges" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "date_key" VARCHAR(16) NOT NULL,
  "question_id" UUID NOT NULL,
  "cycle" INTEGER NOT NULL DEFAULT 1,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "daily_challenges_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "daily_challenges_question_id_fkey"
    FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "daily_challenges_date_key_key"
  ON "daily_challenges"("date_key");
CREATE UNIQUE INDEX IF NOT EXISTS "daily_challenges_cycle_question_id_key"
  ON "daily_challenges"("cycle", "question_id");
CREATE INDEX IF NOT EXISTS "daily_challenges_question_id_idx"
  ON "daily_challenges"("question_id");

CREATE TABLE IF NOT EXISTS "daily_challenge_completions" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "learner_key" VARCHAR(120) NOT NULL,
  "date_key" VARCHAR(16) NOT NULL,
  "question_id" UUID NOT NULL,
  "submission_id" UUID,
  "streak_count" INTEGER NOT NULL DEFAULT 1,
  "coins_awarded" INTEGER NOT NULL DEFAULT 0,
  "completed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "daily_challenge_completions_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "daily_challenge_completions_question_id_fkey"
    FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "daily_challenge_completions_submission_id_key"
  ON "daily_challenge_completions"("submission_id");
CREATE UNIQUE INDEX IF NOT EXISTS "daily_challenge_completions_learner_key_date_key_key"
  ON "daily_challenge_completions"("learner_key", "date_key");
CREATE INDEX IF NOT EXISTS "daily_challenge_completions_learner_key_completed_at_idx"
  ON "daily_challenge_completions"("learner_key", "completed_at");
CREATE INDEX IF NOT EXISTS "daily_challenge_completions_question_id_idx"
  ON "daily_challenge_completions"("question_id");
