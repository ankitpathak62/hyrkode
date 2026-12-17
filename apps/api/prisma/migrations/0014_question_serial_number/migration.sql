BEGIN;

ALTER TABLE "questions" ADD COLUMN "serial_number" SERIAL NOT NULL;

WITH ordered AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY created_at ASC, id ASC) AS rn
  FROM "questions"
)
UPDATE "questions" q
SET
  "serial_number" = ordered.rn,
  "title" = CASE
    WHEN q."title" ~ '^[0-9]+[A-Za-z]?\.\s+' THEN REGEXP_REPLACE(q."title", '^[0-9]+[A-Za-z]?\.\s+', '')
    ELSE q."title"
  END
FROM ordered
WHERE q.id = ordered.id;

SELECT setval(
  pg_get_serial_sequence('questions', 'serial_number'),
  GREATEST(COALESCE((SELECT MAX("serial_number") FROM "questions"), 1), 1),
  COALESCE((SELECT COUNT(*) > 0 FROM "questions"), false)
);

CREATE UNIQUE INDEX "questions_serial_number_key" ON "questions"("serial_number");

COMMIT;
