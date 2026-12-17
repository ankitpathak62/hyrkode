-- AlterTable
ALTER TABLE "companies"
ADD COLUMN "aliases" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "company_type" VARCHAR(64) NOT NULL DEFAULT 'MNC',
ADD COLUMN "company_types" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "business_models" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "industries" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
ADD COLUMN "hiring_types" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

CREATE INDEX "companies_name_idx" ON "companies"("name");
CREATE INDEX "companies_company_type_idx" ON "companies"("company_type");
CREATE INDEX "companies_aliases_idx" ON "companies" USING GIN ("aliases");
CREATE INDEX "companies_company_types_idx" ON "companies" USING GIN ("company_types");
CREATE INDEX "companies_business_models_idx" ON "companies" USING GIN ("business_models");
CREATE INDEX "companies_industries_idx" ON "companies" USING GIN ("industries");
CREATE INDEX "companies_hiring_types_idx" ON "companies" USING GIN ("hiring_types");
