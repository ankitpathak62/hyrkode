-- Add execution metadata columns to questions
ALTER TABLE "questions"
  ADD COLUMN IF NOT EXISTS "execution_mode" VARCHAR(32) NOT NULL DEFAULT 'STDIN_STDOUT',
  ADD COLUMN IF NOT EXISTS "harness_config" JSONB;

-- Central backend language configuration
CREATE TABLE IF NOT EXISTS "code_language_configs" (
  "key" VARCHAR(24) NOT NULL,
  "display_name" VARCHAR(48) NOT NULL,
  "display_order" INTEGER NOT NULL,
  "judge0_language_id" INTEGER NOT NULL,
  "compiler_version" VARCHAR(80) NOT NULL,
  "monaco_language" VARCHAR(32) NOT NULL,
  "file_extension" VARCHAR(16) NOT NULL,
  "default_starter_code" TEXT NOT NULL,
  "cpu_time_limit_sec" DOUBLE PRECISION NOT NULL DEFAULT 2.0,
  "wall_time_limit_sec" DOUBLE PRECISION NOT NULL DEFAULT 5.0,
  "memory_limit_kb" INTEGER NOT NULL DEFAULT 262144,
  "max_source_bytes" INTEGER NOT NULL DEFAULT 65536,
  "max_stdin_bytes" INTEGER NOT NULL DEFAULT 32768,
  "is_enabled" BOOLEAN NOT NULL DEFAULT true,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "code_language_configs_pkey" PRIMARY KEY ("key")
);

CREATE INDEX IF NOT EXISTS "code_language_configs_display_order_idx"
  ON "code_language_configs"("display_order");

-- Sample and hidden test cases per coding problem
CREATE TABLE IF NOT EXISTS "code_test_cases" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "question_id" UUID NOT NULL,
  "order_index" INTEGER NOT NULL,
  "input" TEXT NOT NULL,
  "expected_output" TEXT NOT NULL,
  "is_sample" BOOLEAN NOT NULL DEFAULT false,
  "is_hidden" BOOLEAN NOT NULL DEFAULT true,
  "comparison_mode" VARCHAR(32) NOT NULL DEFAULT 'TRIM',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "code_test_cases_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "code_test_cases_question_id_fkey"
    FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "code_test_cases_question_id_order_index_key"
  ON "code_test_cases"("question_id", "order_index");

CREATE INDEX IF NOT EXISTS "code_test_cases_question_id_is_sample_idx"
  ON "code_test_cases"("question_id", "is_sample");

-- Authenticated user code executions and submissions
CREATE TABLE IF NOT EXISTS "code_submissions" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "user_id" UUID NOT NULL,
  "question_id" UUID,
  "language_key" VARCHAR(24) NOT NULL,
  "judge0_language_id" INTEGER NOT NULL,
  "execution_type" VARCHAR(16) NOT NULL,
  "source_code" TEXT NOT NULL,
  "custom_input" TEXT,
  "status" VARCHAR(32) NOT NULL DEFAULT 'PROCESSING',
  "stdout" TEXT,
  "stderr" TEXT,
  "compile_output" TEXT,
  "execution_time_sec" DOUBLE PRECISION,
  "memory_kb" INTEGER,
  "passed_count" INTEGER NOT NULL DEFAULT 0,
  "total_count" INTEGER NOT NULL DEFAULT 0,
  "test_results" JSONB,
  "judge0_tokens" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "completed_at" TIMESTAMP(3),
  CONSTRAINT "code_submissions_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "code_submissions_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "code_submissions_question_id_fkey"
    FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "code_submissions_user_id_created_at_idx"
  ON "code_submissions"("user_id", "created_at");

CREATE INDEX IF NOT EXISTS "code_submissions_user_id_question_id_created_at_idx"
  ON "code_submissions"("user_id", "question_id", "created_at");

CREATE INDEX IF NOT EXISTS "code_submissions_status_idx"
  ON "code_submissions"("status");
