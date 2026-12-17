-- Permanent Reward Points Wallet System
CREATE TABLE IF NOT EXISTS "user_wallets" (
  "user_id" UUID NOT NULL,
  "total_earned" INTEGER NOT NULL DEFAULT 0,
  "available_balance" INTEGER NOT NULL DEFAULT 0,
  "redeemed_points" INTEGER NOT NULL DEFAULT 0,
  "reserved_points" INTEGER NOT NULL DEFAULT 0,
  "rewarded_questions_count" INTEGER NOT NULL DEFAULT 0,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "user_wallets_pkey" PRIMARY KEY ("user_id"),
  CONSTRAINT "user_wallets_non_negative_chk"
    CHECK ("available_balance" >= 0 AND "reserved_points" >= 0 AND "redeemed_points" >= 0 AND "total_earned" >= 0),
  CONSTRAINT "user_wallets_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS "wallet_transactions" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "user_id" UUID NOT NULL,
  "type" VARCHAR(32) NOT NULL,
  "points" INTEGER NOT NULL,
  "balance_after" INTEGER NOT NULL,
  "description" VARCHAR(300) NOT NULL,
  "related_question_id" UUID,
  "related_redemption_id" UUID,
  "idempotency_key" VARCHAR(200) NOT NULL,
  "metadata" JSONB,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "wallet_transactions_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "wallet_transactions_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "wallet_transactions_related_question_id_fkey"
    FOREIGN KEY ("related_question_id") REFERENCES "questions"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "wallet_transactions_idempotency_key_key"
  ON "wallet_transactions"("idempotency_key");
CREATE INDEX IF NOT EXISTS "wallet_transactions_user_id_created_at_idx"
  ON "wallet_transactions"("user_id", "created_at");
CREATE INDEX IF NOT EXISTS "wallet_transactions_type_created_at_idx"
  ON "wallet_transactions"("type", "created_at");
CREATE INDEX IF NOT EXISTS "wallet_transactions_related_redemption_id_idx"
  ON "wallet_transactions"("related_redemption_id");

CREATE TABLE IF NOT EXISTS "user_question_rewards" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "user_id" UUID NOT NULL,
  "question_id" UUID NOT NULL,
  "submission_id" UUID NOT NULL,
  "points_awarded" INTEGER NOT NULL,
  "difficulty" "DifficultyLevel" NOT NULL,
  "awarded_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "user_question_rewards_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "user_question_rewards_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "user_question_rewards_question_id_fkey"
    FOREIGN KEY ("question_id") REFERENCES "questions"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "user_question_rewards_user_id_question_id_key"
  ON "user_question_rewards"("user_id", "question_id");
CREATE INDEX IF NOT EXISTS "user_question_rewards_user_id_awarded_at_idx"
  ON "user_question_rewards"("user_id", "awarded_at");

CREATE TABLE IF NOT EXISTS "reward_catalog" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "slug" VARCHAR(100) NOT NULL,
  "title" VARCHAR(140) NOT NULL,
  "description" TEXT NOT NULL,
  "points_required" INTEGER NOT NULL,
  "reward_type" VARCHAR(32) NOT NULL DEFAULT 'CUSTOM',
  "availability" INTEGER,
  "requires_manual_approval" BOOLEAN NOT NULL DEFAULT true,
  "is_active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "reward_catalog_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "reward_catalog_slug_key"
  ON "reward_catalog"("slug");
CREATE INDEX IF NOT EXISTS "reward_catalog_is_active_points_required_idx"
  ON "reward_catalog"("is_active", "points_required");

CREATE TABLE IF NOT EXISTS "redemption_requests" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "user_id" UUID NOT NULL,
  "reward_id" UUID NOT NULL,
  "points_reserved" INTEGER NOT NULL,
  "status" VARCHAR(24) NOT NULL DEFAULT 'PENDING',
  "idempotency_key" VARCHAR(200) NOT NULL,
  "admin_note" VARCHAR(400),
  "processed_by_user_id" UUID,
  "requested_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "processed_at" TIMESTAMP(3),
  CONSTRAINT "redemption_requests_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "redemption_requests_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "redemption_requests_reward_id_fkey"
    FOREIGN KEY ("reward_id") REFERENCES "reward_catalog"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "redemption_requests_idempotency_key_key"
  ON "redemption_requests"("idempotency_key");
CREATE INDEX IF NOT EXISTS "redemption_requests_user_id_requested_at_idx"
  ON "redemption_requests"("user_id", "requested_at");
CREATE INDEX IF NOT EXISTS "redemption_requests_status_requested_at_idx"
  ON "redemption_requests"("status", "requested_at");
