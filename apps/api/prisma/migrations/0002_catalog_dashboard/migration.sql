-- AlterTable
ALTER TABLE "companies" ADD COLUMN "tagline" VARCHAR(200),
ADD COLUMN "brand_color" VARCHAR(32),
ADD COLUMN "display_order" INTEGER NOT NULL DEFAULT 100;

-- AlterTable
ALTER TABLE "job_roles" ADD COLUMN "skill_tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "icon_name" VARCHAR(64),
ADD COLUMN "accent_color" VARCHAR(32),
ADD COLUMN "display_order" INTEGER NOT NULL DEFAULT 100;

-- AlterTable
ALTER TABLE "questions" ADD COLUMN "short_preview" VARCHAR(300),
ADD COLUMN "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "is_daily_challenge" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "mock_tests" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(120) NOT NULL,
    "title" VARCHAR(180) NOT NULL,
    "description" TEXT NOT NULL,
    "company_id" UUID,
    "role_id" UUID,
    "duration_minutes" INTEGER NOT NULL,
    "total_questions" INTEGER NOT NULL,
    "total_marks" INTEGER NOT NULL,
    "difficulty" "DifficultyLevel" NOT NULL DEFAULT 'INTERMEDIATE',
    "is_published" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mock_tests_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "companies_display_order_idx" ON "companies"("display_order");
CREATE INDEX "job_roles_display_order_idx" ON "job_roles"("display_order");
CREATE INDEX "questions_is_daily_challenge_idx" ON "questions"("is_daily_challenge");
CREATE UNIQUE INDEX "mock_tests_slug_key" ON "mock_tests"("slug");
CREATE INDEX "mock_tests_is_published_idx" ON "mock_tests"("is_published");

-- AddForeignKey
ALTER TABLE "mock_tests" ADD CONSTRAINT "mock_tests_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "mock_tests" ADD CONSTRAINT "mock_tests_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "job_roles"("id") ON DELETE SET NULL ON UPDATE CASCADE;
