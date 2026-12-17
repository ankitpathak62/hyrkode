-- AlterTable
ALTER TABLE "companies" ADD COLUMN "industry" VARCHAR(80) NOT NULL DEFAULT 'Technology',
ADD COLUMN "logo_url" VARCHAR(500),
ADD COLUMN "website_url" VARCHAR(500),
ADD COLUMN "hiring_roles" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "difficulty" "DifficultyLevel" NOT NULL DEFAULT 'INTERMEDIATE',
ADD COLUMN "is_published" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "popularity_score" INTEGER NOT NULL DEFAULT 100,
ADD COLUMN "selection_process" JSONB,
ADD COLUMN "exam_patterns" JSONB,
ADD COLUMN "roadmap_templates" JSONB;

-- AlterTable
ALTER TABLE "questions" ADD COLUMN "role_tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "hiring_year" INTEGER,
ADD COLUMN "hiring_drive" VARCHAR(120);

-- AlterTable
ALTER TABLE "mock_tests" ADD COLUMN "instructions" TEXT,
ADD COLUMN "negative_marking" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN "sections" JSONB;

-- CreateTable
CREATE TABLE "company_test_attempts" (
    "id" UUID NOT NULL,
    "learner_key" VARCHAR(120) NOT NULL,
    "mock_test_id" UUID NOT NULL,
    "status" VARCHAR(24) NOT NULL DEFAULT 'IN_PROGRESS',
    "started_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "submitted_at" TIMESTAMP(3),
    "answers" JSONB NOT NULL DEFAULT '{}',
    "questions_snapshot" JSONB NOT NULL,
    "score" DOUBLE PRECISION,
    "max_score" DOUBLE PRECISION,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "company_test_attempts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "interview_experiences" (
    "id" UUID NOT NULL,
    "company_id" UUID NOT NULL,
    "job_role" VARCHAR(120) NOT NULL,
    "hiring_year" INTEGER NOT NULL,
    "rounds" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "summary" TEXT NOT NULL,
    "difficulty_rating" VARCHAR(32) NOT NULL,
    "candidate_label" VARCHAR(80) NOT NULL DEFAULT 'Anonymous Candidate',
    "is_candidate_submitted" BOOLEAN NOT NULL DEFAULT true,
    "is_published" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "interview_experiences_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "companies_is_published_popularity_score_idx" ON "companies"("is_published", "popularity_score");
CREATE INDEX "company_test_attempts_learner_key_mock_test_id_idx" ON "company_test_attempts"("learner_key", "mock_test_id");
CREATE INDEX "company_test_attempts_status_expires_at_idx" ON "company_test_attempts"("status", "expires_at");
CREATE INDEX "interview_experiences_company_id_hiring_year_idx" ON "interview_experiences"("company_id", "hiring_year");

-- AddForeignKey
ALTER TABLE "company_test_attempts" ADD CONSTRAINT "company_test_attempts_mock_test_id_fkey" FOREIGN KEY ("mock_test_id") REFERENCES "mock_tests"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "interview_experiences" ADD CONSTRAINT "interview_experiences_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE CASCADE;
