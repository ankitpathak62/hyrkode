-- AlterTable
ALTER TABLE "companies"
ADD COLUMN "website_domain" VARCHAR(255),
ADD COLUMN "logo_source" VARCHAR(200),
ADD COLUMN "logo_format" VARCHAR(16),
ADD COLUMN "logo_verified" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "logo_fetch_error" VARCHAR(500);

CREATE INDEX "companies_logo_verified_idx" ON "companies"("logo_verified");
