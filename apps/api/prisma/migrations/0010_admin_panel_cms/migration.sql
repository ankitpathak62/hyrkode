-- AlterEnum
ALTER TYPE "QuestionFormat" ADD VALUE IF NOT EXISTS 'APTITUDE';
ALTER TYPE "QuestionFormat" ADD VALUE IF NOT EXISTS 'LOGICAL_REASONING';
ALTER TYPE "QuestionFormat" ADD VALUE IF NOT EXISTS 'VERBAL_ABILITY';

-- AlterTable: topics
ALTER TABLE "topics"
ADD COLUMN "parent_id" UUID,
ADD COLUMN "icon" VARCHAR(64),
ADD COLUMN "is_active" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "display_order" INTEGER NOT NULL DEFAULT 100,
ADD COLUMN "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE "topics"
ADD CONSTRAINT "topics_parent_id_fkey"
FOREIGN KEY ("parent_id") REFERENCES "topics"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE INDEX "topics_parent_id_idx" ON "topics"("parent_id");
CREATE INDEX "topics_is_active_display_order_idx" ON "topics"("is_active", "display_order");

-- AlterTable: questions
ALTER TABLE "questions"
ADD COLUMN "source_name" VARCHAR(150),
ADD COLUMN "source_type" VARCHAR(48) NOT NULL DEFAULT 'ADMIN_CREATED',
ADD COLUMN "attribution_text" TEXT,
ADD COLUMN "review_state" VARCHAR(40) NOT NULL DEFAULT 'VERIFIED',
ADD COLUMN "admin_notes" TEXT,
ADD COLUMN "question_language" VARCHAR(48),
ADD COLUMN "image_url" VARCHAR(500),
ADD COLUMN "code_snippet" TEXT,
ADD COLUMN "input_format" TEXT,
ADD COLUMN "output_format" TEXT,
ADD COLUMN "constraints_text" TEXT,
ADD COLUMN "function_signature" VARCHAR(200),
ADD COLUMN "time_limit_ms" INTEGER DEFAULT 2000,
ADD COLUMN "memory_limit_mb" INTEGER DEFAULT 256,
ADD COLUMN "sql_dialect" VARCHAR(32),
ADD COLUMN "sql_schema" TEXT,
ADD COLUMN "sql_sample_tables" JSONB,
ADD COLUMN "published_at" TIMESTAMP(3);

UPDATE "questions"
SET "published_at" = "created_at"
WHERE "verification_status" = 'VERIFIED' AND "published_at" IS NULL;

CREATE INDEX "questions_verification_status_format_difficulty_idx"
ON "questions"("verification_status", "format", "difficulty");
CREATE INDEX "questions_created_at_idx" ON "questions"("created_at");

-- AlterTable: code_test_cases
ALTER TABLE "code_test_cases"
ADD COLUMN "weight" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN "explanation" VARCHAR(300);

-- AlterTable: admin_audit_logs (allow nullable actor for explicit local dev bypass audit trail)
ALTER TABLE "admin_audit_logs"
DROP CONSTRAINT IF EXISTS "admin_audit_logs_actor_user_id_fkey";

ALTER TABLE "admin_audit_logs"
ALTER COLUMN "actor_user_id" DROP NOT NULL,
ADD COLUMN "actor_label" VARCHAR(100) NOT NULL DEFAULT 'admin';

ALTER TABLE "admin_audit_logs"
ADD CONSTRAINT "admin_audit_logs_actor_user_id_fkey"
FOREIGN KEY ("actor_user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE INDEX "admin_audit_logs_created_at_idx" ON "admin_audit_logs"("created_at");

-- CreateTable: question_companies (many-to-many join table)
CREATE TABLE "question_companies" (
  "question_id" UUID NOT NULL,
  "company_id" UUID NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "question_companies_pkey" PRIMARY KEY ("question_id", "company_id"),
  CONSTRAINT "question_companies_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "question_companies_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "question_companies_company_id_idx" ON "question_companies"("company_id");

-- CreateTable: question_topics (many-to-many join table)
CREATE TABLE "question_topics" (
  "question_id" UUID NOT NULL,
  "topic_id" UUID NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "question_topics_pkey" PRIMARY KEY ("question_id", "topic_id"),
  CONSTRAINT "question_topics_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "question_topics_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "topics"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE INDEX "question_topics_topic_id_idx" ON "question_topics"("topic_id");

-- Backfill many-to-many join rows from existing question company_slugs and primary topic_id
INSERT INTO "question_companies" ("question_id", "company_id")
SELECT DISTINCT q."id", c."id"
FROM "questions" q
CROSS JOIN LATERAL unnest(q."company_slugs") AS cs(slug)
JOIN "companies" c ON c."slug" = cs."slug"
ON CONFLICT DO NOTHING;

INSERT INTO "question_topics" ("question_id", "topic_id")
SELECT DISTINCT q."id", q."topic_id"
FROM "questions" q
ON CONFLICT DO NOTHING;
