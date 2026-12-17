-- Retain existing visibility and application history, including unpublished listings.
ALTER TABLE "job_listings"
  ADD COLUMN "indeed_url" VARCHAR(128),
  ALTER COLUMN "status" SET DEFAULT 'ACTIVE';
CREATE UNIQUE INDEX "job_listings_indeed_url_key" ON "job_listings"("indeed_url");
