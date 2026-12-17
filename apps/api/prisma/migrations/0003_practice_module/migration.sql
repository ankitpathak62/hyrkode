-- AlterTable
ALTER TABLE "questions" ADD COLUMN "category_slug" VARCHAR(80) NOT NULL DEFAULT 'dsa',
ADD COLUMN "company_slugs" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "acceptance_rate" DOUBLE PRECISION NOT NULL DEFAULT 75,
ADD COLUMN "solve_count" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "options" JSONB,
ADD COLUMN "correct_answer" JSONB,
ADD COLUMN "explanation" TEXT,
ADD COLUMN "starter_code" JSONB,
ADD COLUMN "sample_cases" JSONB;

-- CreateTable
CREATE TABLE "question_bookmarks" (
    "id" UUID NOT NULL,
    "learner_key" VARCHAR(120) NOT NULL,
    "question_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "question_bookmarks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "practice_attempts" (
    "id" UUID NOT NULL,
    "learner_key" VARCHAR(120) NOT NULL,
    "question_id" UUID NOT NULL,
    "selected_answer" JSONB,
    "submitted_code" TEXT,
    "language" VARCHAR(32),
    "is_correct" BOOLEAN NOT NULL DEFAULT false,
    "status" VARCHAR(24) NOT NULL DEFAULT 'ATTEMPTED',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "practice_attempts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "questions_category_slug_verification_status_idx" ON "questions"("category_slug", "verification_status");
CREATE UNIQUE INDEX "question_bookmarks_learner_key_question_id_key" ON "question_bookmarks"("learner_key", "question_id");
CREATE INDEX "question_bookmarks_learner_key_idx" ON "question_bookmarks"("learner_key");
CREATE INDEX "practice_attempts_learner_key_question_id_idx" ON "practice_attempts"("learner_key", "question_id");
CREATE INDEX "practice_attempts_learner_key_created_at_idx" ON "practice_attempts"("learner_key", "created_at");

-- AddForeignKey
ALTER TABLE "question_bookmarks" ADD CONSTRAINT "question_bookmarks_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "practice_attempts" ADD CONSTRAINT "practice_attempts_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
