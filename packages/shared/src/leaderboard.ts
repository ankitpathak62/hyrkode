import { z } from 'zod';

export const LeaderboardScopeSchema = z.enum([
  'global',
  'weekly',
  'monthly',
  'coding',
  'company',
]);
export type LeaderboardScope = z.infer<typeof LeaderboardScopeSchema>;

export const LeaderboardHistoryRangeSchema = z.enum(['7d', '30d', '90d']);
export type LeaderboardHistoryRange = z.infer<typeof LeaderboardHistoryRangeSchema>;

export interface RankTierDto {
  level: number;
  name: string;
  minXp: number;
  badgeColor: string;
}

export interface XpRewardRulesDto {
  dailyChallenge: number;
  easyQuestion: number;
  mediumQuestion: number;
  hardQuestion: number;
  mockTestComplete: number;
  weeklyGoalComplete: number;
}

export interface LeaderboardEntryDto {
  rank: number;
  userId: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  college: string | null;
  country: string | null;
  xp: number;
  solvedCount: number;
  accuracy: number;
  streak: number;
  rankChange: number;
  tierLevel: number;
  tierName: string;
  tierColor: string;
  isCurrentUser: boolean;
}

export interface LeaderboardResponseDto {
  scope: LeaderboardScope;
  companySlug: string | null;
  companyName: string | null;
  companyLogoUrl?: string | null;
  topThree: LeaderboardEntryDto[];
  entries: LeaderboardEntryDto[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    timezone: string;
    tieBreakingRule: string;
  };
}

export interface LeaderboardMyRankingDto {
  userId: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  globalRank: number | null;
  weeklyRank: number | null;
  monthlyRank: number | null;
  totalXp: number;
  questionsSolved: number;
  currentStreak: number;
  accuracy: number;
  currentTier: RankTierDto;
  nextTier: RankTierDto | null;
  xpToNextRank: number;
  progressPercent: number;
}

export interface LeaderboardHistoryPointDto {
  periodKey: string;
  rank: number;
  xp: number;
  solvedCount: number;
}

export const UpdateXpRewardRulesSchema = z.object({
  dailyChallenge: z.number().int().min(0).max(500),
  easyQuestion: z.number().int().min(0).max(500),
  mediumQuestion: z.number().int().min(0).max(500),
  hardQuestion: z.number().int().min(0).max(500),
  mockTestComplete: z.number().int().min(0).max(500),
  weeklyGoalComplete: z.number().int().min(0).max(500),
});

export const UpdateRankTiersSchema = z.object({
  tiers: z
    .array(
      z.object({
        level: z.number().int().min(1).max(8),
        name: z.string().trim().min(2).max(64),
        minXp: z.number().int().min(0),
        badgeColor: z.string().trim().min(4).max(32),
      }),
    )
    .length(8),
});

export const AdminAdjustXpSchema = z.object({
  userId: z.string().uuid(),
  amount: z.number().int().min(-10000).max(10000),
  reason: z.string().trim().min(5).max(300),
});

export const AdminFlagUserSchema = z.object({
  userId: z.string().uuid(),
  isFlagged: z.boolean(),
  flagReason: z.string().trim().max(300).optional(),
});
