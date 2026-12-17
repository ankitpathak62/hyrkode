-- AlterTable
ALTER TABLE "user_profiles" ADD COLUMN "country" VARCHAR(80),
ADD COLUMN "show_on_leaderboard" BOOLEAN NOT NULL DEFAULT true;

-- CreateTable
CREATE TABLE "rank_tiers" (
    "level" INTEGER NOT NULL,
    "name" VARCHAR(64) NOT NULL,
    "min_xp" INTEGER NOT NULL,
    "badge_color" VARCHAR(32) NOT NULL DEFAULT '#2563EB',
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "rank_tiers_pkey" PRIMARY KEY ("level")
);

-- CreateTable
CREATE TABLE "user_xp_stats" (
    "user_id" UUID NOT NULL,
    "total_xp" INTEGER NOT NULL DEFAULT 0,
    "weekly_xp" INTEGER NOT NULL DEFAULT 0,
    "monthly_xp" INTEGER NOT NULL DEFAULT 0,
    "coding_xp" INTEGER NOT NULL DEFAULT 0,
    "unique_solved_count" INTEGER NOT NULL DEFAULT 0,
    "coding_solved_count" INTEGER NOT NULL DEFAULT 0,
    "accepted_attempts" INTEGER NOT NULL DEFAULT 0,
    "total_valid_attempts" INTEGER NOT NULL DEFAULT 0,
    "accuracy" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "last_achievement_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "previous_global_rank" INTEGER,
    "previous_weekly_rank" INTEGER,
    "previous_monthly_rank" INTEGER,
    "is_flagged" BOOLEAN NOT NULL DEFAULT false,
    "flag_reason" VARCHAR(300),
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_xp_stats_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "xp_transactions" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "amount" INTEGER NOT NULL,
    "event_type" VARCHAR(64) NOT NULL,
    "reference_id" VARCHAR(140) NOT NULL,
    "idempotency_key" VARCHAR(200) NOT NULL,
    "company_slugs" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "is_coding" BOOLEAN NOT NULL DEFAULT false,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "xp_transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_streaks" (
    "user_id" UUID NOT NULL,
    "current_streak" INTEGER NOT NULL DEFAULT 0,
    "longest_streak" INTEGER NOT NULL DEFAULT 0,
    "last_qualifying_date" VARCHAR(16),
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_streaks_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "leaderboard_snapshots" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "period_type" VARCHAR(24) NOT NULL,
    "period_key" VARCHAR(24) NOT NULL,
    "rank" INTEGER NOT NULL,
    "xp" INTEGER NOT NULL,
    "solved_count" INTEGER NOT NULL,
    "recorded_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "leaderboard_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "user_xp_stats_total_xp_unique_solved_count_accuracy_last_ac_idx" ON "user_xp_stats"("total_xp" DESC, "unique_solved_count" DESC, "accuracy" DESC, "last_achievement_at" ASC);
CREATE INDEX "user_xp_stats_weekly_xp_unique_solved_count_idx" ON "user_xp_stats"("weekly_xp" DESC, "unique_solved_count" DESC);
CREATE INDEX "user_xp_stats_monthly_xp_unique_solved_count_idx" ON "user_xp_stats"("monthly_xp" DESC, "unique_solved_count" DESC);
CREATE INDEX "user_xp_stats_coding_xp_coding_solved_count_idx" ON "user_xp_stats"("coding_xp" DESC, "coding_solved_count" DESC);

CREATE UNIQUE INDEX "xp_transactions_idempotency_key_key" ON "xp_transactions"("idempotency_key");
CREATE INDEX "xp_transactions_user_id_created_at_idx" ON "xp_transactions"("user_id", "created_at");
CREATE INDEX "xp_transactions_event_type_created_at_idx" ON "xp_transactions"("event_type", "created_at");

CREATE UNIQUE INDEX "leaderboard_snapshots_user_id_period_type_period_key_key" ON "leaderboard_snapshots"("user_id", "period_type", "period_key");
CREATE INDEX "leaderboard_snapshots_user_id_period_type_recorded_at_idx" ON "leaderboard_snapshots"("user_id", "period_type", "recorded_at");

-- AddForeignKey
ALTER TABLE "user_xp_stats" ADD CONSTRAINT "user_xp_stats_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "xp_transactions" ADD CONSTRAINT "xp_transactions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "user_streaks" ADD CONSTRAINT "user_streaks_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "leaderboard_snapshots" ADD CONSTRAINT "leaderboard_snapshots_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
