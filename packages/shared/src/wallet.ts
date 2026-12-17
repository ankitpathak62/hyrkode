import { z } from 'zod';
import { DifficultyLevel } from './enums';

export const WalletTransactionTypeSchema = z.enum([
  'CODING_REWARD',
  'REDEMPTION_RESERVE',
  'REDEMPTION',
  'REDEMPTION_REFUND',
  'ADMIN_CREDIT',
  'ADMIN_DEBIT',
  'REWARD_REVERSAL',
]);
export type WalletTransactionType = z.infer<typeof WalletTransactionTypeSchema>;

export const RedemptionStatusSchema = z.enum([
  'PENDING',
  'APPROVED',
  'REJECTED',
  'COMPLETED',
  'CANCELLED',
]);
export type RedemptionStatus = z.infer<typeof RedemptionStatusSchema>;

export const WalletRewardRulesSchema = z.object({
  easyPoints: z.number().int().min(0).max(500),
  mediumPoints: z.number().int().min(0).max(500),
  hardPoints: z.number().int().min(0).max(500),
});
export type WalletRewardRulesDto = z.infer<typeof WalletRewardRulesSchema>;

export interface UserWalletSummaryDto {
  userId: string;
  totalEarned: number;
  availableBalance: number;
  redeemedPoints: number;
  reservedPoints: number;
  rewardedQuestionsCount: number;
  rewardRules: WalletRewardRulesDto;
  updatedAt: string;
}

export interface WalletTransactionDto {
  id: string;
  userId: string;
  username?: string;
  type: WalletTransactionType;
  points: number;
  balanceAfter: number;
  description: string;
  relatedQuestionId: string | null;
  relatedQuestionTitle: string | null;
  relatedQuestionSlug: string | null;
  relatedRedemptionId: string | null;
  idempotencyKey: string;
  createdAt: string;
}

export interface RewardCatalogItemDto {
  id: string;
  slug: string;
  title: string;
  description: string;
  pointsRequired: number;
  rewardType: string;
  availability: number | null;
  requiresManualApproval: boolean;
  isActive: boolean;
  canRedeem?: boolean;
  pointsShortfall?: number;
}

export interface RedemptionRequestDto {
  id: string;
  userId: string;
  username?: string;
  rewardId: string;
  rewardTitle: string;
  pointsReserved: number;
  status: RedemptionStatus;
  adminNote: string | null;
  requestedAt: string;
  processedAt: string | null;
}

export const RedeemRewardSchema = z.object({
  rewardId: z.string().uuid('Invalid rewardId'),
  idempotencyKey: z.string().min(8).max(160).optional(),
});
export type RedeemRewardInput = z.infer<typeof RedeemRewardSchema>;

export const UpsertRewardCatalogSchema = z.object({
  slug: z.string().min(2).max(100).regex(/^[a-z0-9-]+$/).optional(),
  title: z.string().min(2).max(140),
  description: z.string().min(4).max(1000),
  pointsRequired: z.number().int().min(1).max(100000),
  rewardType: z.enum(['VOUCHER', 'BADGE', 'MERCH', 'CERTIFICATION', 'CUSTOM']).default('CUSTOM'),
  availability: z.number().int().min(0).nullable().optional(),
  requiresManualApproval: z.boolean().default(true),
  isActive: z.boolean().default(true),
});
export type UpsertRewardCatalogInput = z.infer<typeof UpsertRewardCatalogSchema>;

export const ProcessRedemptionSchema = z.object({
  action: z.enum(['APPROVE', 'COMPLETE', 'REJECT', 'CANCEL']),
  adminNote: z.string().max(400).optional(),
});
export type ProcessRedemptionInput = z.infer<typeof ProcessRedemptionSchema>;

export const AdminAdjustWalletSchema = z.object({
  userId: z.string().uuid(),
  amount: z.number().int().refine((v) => v !== 0, 'Amount must be non-zero'),
  type: z.enum(['ADMIN_CREDIT', 'ADMIN_DEBIT', 'REWARD_REVERSAL']),
  reason: z.string().min(4).max(300),
});
export type AdminAdjustWalletInput = z.infer<typeof AdminAdjustWalletSchema>;

export interface UserQuestionRewardDto {
  questionId: string;
  submissionId: string;
  pointsAwarded: number;
  difficulty: DifficultyLevel;
  awardedAt: string;
}
