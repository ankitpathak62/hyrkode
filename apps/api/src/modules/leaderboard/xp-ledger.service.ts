import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import {
  DifficultyLevel,
  type RankTierDto,
  type XpRewardRulesDto,
} from '@prepforge/shared';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { RedisService } from '../../infrastructure/redis/redis.service';

const DEFAULT_REWARD_RULES: XpRewardRulesDto = {
  dailyChallenge: 10,
  easyQuestion: 5,
  mediumQuestion: 10,
  hardQuestion: 20,
  mockTestComplete: 15,
  weeklyGoalComplete: 30,
};

const DEFAULT_RANK_TIERS: RankTierDto[] = [
  { level: 1, name: 'Beginner', minXp: 0, badgeColor: '#64748B' },
  { level: 2, name: 'Learner', minXp: 100, badgeColor: '#0EA5E9' },
  { level: 3, name: 'Explorer', minXp: 300, badgeColor: '#10B981' },
  { level: 4, name: 'Achiever', minXp: 600, badgeColor: '#2563EB' },
  { level: 5, name: 'Specialist', minXp: 1000, badgeColor: '#7C3AED' },
  { level: 6, name: 'Expert', minXp: 1600, badgeColor: '#D97706' },
  { level: 7, name: 'Master', minXp: 2400, badgeColor: '#EA580C' },
  { level: 8, name: 'Grandmaster', minXp: 3500, badgeColor: '#DC2626' },
];

@Injectable()
export class XpLedgerService {
  private readonly logger = new Logger(XpLedgerService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  getDateKey(timezone = 'Asia/Kolkata', date = new Date()): string {
    try {
      return new Intl.DateTimeFormat('en-CA', {
        timeZone: timezone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(date);
    } catch {
      return date.toISOString().slice(0, 10);
    }
  }

  private getPreviousDateKey(timezone: string): string {
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
    return this.getDateKey(timezone, yesterday);
  }

  async getConfiguredTimezone(): Promise<string> {
    const setting = await this.prisma.systemSetting.findUnique({
      where: { key: 'leaderboard.config' },
    });
    const val = setting?.value as { timezone?: string } | null;
    return val?.timezone ?? 'Asia/Kolkata';
  }

  async getRewardRules(): Promise<XpRewardRulesDto> {
    const setting = await this.prisma.systemSetting.findUnique({
      where: { key: 'xp.reward_rules' },
    });
    const val = setting?.value as Partial<XpRewardRulesDto> | null;
    return { ...DEFAULT_REWARD_RULES, ...(val ?? {}) };
  }

  async getRankTiers(): Promise<RankTierDto[]> {
    const rows = await this.prisma.rankTier.findMany({
      orderBy: { level: 'asc' },
    });
    if (!rows.length) return DEFAULT_RANK_TIERS;
    return rows.map((r) => ({
      level: r.level,
      name: r.name,
      minXp: r.minXp,
      badgeColor: r.badgeColor,
    }));
  }

  resolveRankProgress(totalXp: number, tiers: RankTierDto[]) {
    const sorted = [...tiers].sort((a, b) => a.minXp - b.minXp);
    let currentTier = sorted[0] ?? DEFAULT_RANK_TIERS[0]!;
    let nextTier: RankTierDto | null = null;

    for (let i = 0; i < sorted.length; i++) {
      if (totalXp >= sorted[i]!.minXp) {
        currentTier = sorted[i]!;
        nextTier = sorted[i + 1] ?? null;
      }
    }

    const xpToNextRank = nextTier ? Math.max(0, nextTier.minXp - totalXp) : 0;
    const span = nextTier ? Math.max(1, nextTier.minXp - currentTier.minXp) : 1;
    const progressPercent = nextTier
      ? Math.min(100, Math.round(((totalXp - currentTier.minXp) / span) * 100))
      : 100;

    return { currentTier, nextTier, xpToNextRank, progressPercent };
  }

  private async invalidateCache(): Promise<void> {
    try {
      const client = this.redis.getClient();
      if (client.status === 'wait') await client.connect();
      const keys = await client.keys('leaderboard:*');
      if (keys.length) {
        await client.del(...keys);
      }
    } catch {
      // Redis cache invalidation is best-effort
    }
  }

  async recordAttemptOutcome(params: {
    userId: string;
    questionId: string;
    difficulty: DifficultyLevel;
    isCorrect: boolean;
    isCoding: boolean;
    isDailyChallenge: boolean;
    companySlugs: string[];
  }): Promise<{ xpAwarded: number }> {
    const [rules, timezone] = await Promise.all([
      this.getRewardRules(),
      this.getConfiguredTimezone(),
    ]);
    const todayKey = this.getDateKey(timezone);
    const yesterdayKey = this.getPreviousDateKey(timezone);

    const baseXp =
      params.difficulty === DifficultyLevel.ADVANCED
        ? rules.hardQuestion
        : params.difficulty === DifficultyLevel.INTERMEDIATE
          ? rules.mediumQuestion
          : rules.easyQuestion;

    const result = await this.prisma.$transaction(async (tx) => {
      const stat = await tx.userXpStat.upsert({
        where: { userId: params.userId },
        update: {},
        create: { userId: params.userId },
      });

      const nextValidAttempts = stat.totalValidAttempts + 1;
      const nextAccepted = stat.acceptedAttempts + (params.isCorrect ? 1 : 0);
      const nextAccuracy = Number(
        ((nextAccepted / Math.max(1, nextValidAttempts)) * 100).toFixed(1),
      );

      if (!params.isCorrect) {
        await tx.userXpStat.update({
          where: { userId: params.userId },
          data: {
            totalValidAttempts: nextValidAttempts,
            accuracy: nextAccuracy,
          },
        });
        return { xpAwarded: 0 };
      }

      // Check idempotency: never reward solving the same problem twice
      const solveKey = `solve:${params.userId}:${params.questionId}`;
      const existingSolve = await tx.xpTransaction.findUnique({
        where: { idempotencyKey: solveKey },
      });

      let xpAwarded = 0;
      let isNewSolve = false;

      if (!existingSolve) {
        isNewSolve = true;
        xpAwarded += baseXp;
        await tx.xpTransaction.create({
          data: {
            userId: params.userId,
            amount: baseXp,
            eventType: 'QUESTION_SOLVED',
            referenceId: params.questionId,
            idempotencyKey: solveKey,
            companySlugs: params.companySlugs,
            isCoding: params.isCoding,
            metadata: { difficulty: params.difficulty },
          },
        });
      }

      if (params.isDailyChallenge) {
        const dailyKey = `daily:${params.userId}:${params.questionId}:${todayKey}`;
        const existingDaily = await tx.xpTransaction.findUnique({
          where: { idempotencyKey: dailyKey },
        });
        if (!existingDaily) {
          xpAwarded += rules.dailyChallenge;
          await tx.xpTransaction.create({
            data: {
              userId: params.userId,
              amount: rules.dailyChallenge,
              eventType: 'DAILY_CHALLENGE',
              referenceId: params.questionId,
              idempotencyKey: dailyKey,
              companySlugs: params.companySlugs,
              isCoding: params.isCoding,
            },
          });
        }
      }

      // Velocity abuse detection (>35 XP events in last 5 minutes)
      const fiveMinsAgo = new Date(Date.now() - 5 * 60 * 1000);
      const recentBurst = await tx.xpTransaction.count({
        where: { userId: params.userId, createdAt: { gte: fiveMinsAgo } },
      });
      const flagged = stat.isFlagged || recentBurst > 35;

      const updatedStat = await tx.userXpStat.update({
        where: { userId: params.userId },
        data: {
          totalXp: { increment: xpAwarded },
          weeklyXp: { increment: xpAwarded },
          monthlyXp: { increment: xpAwarded },
          codingXp: { increment: params.isCoding ? xpAwarded : 0 },
          uniqueSolvedCount: { increment: isNewSolve ? 1 : 0 },
          codingSolvedCount: {
            increment: isNewSolve && params.isCoding ? 1 : 0,
          },
          acceptedAttempts: nextAccepted,
          totalValidAttempts: nextValidAttempts,
          accuracy: nextAccuracy,
          ...(xpAwarded > 0 ? { lastAchievementAt: new Date() } : {}),
          ...(flagged && !stat.isFlagged
            ? {
                isFlagged: true,
                flagReason: 'Suspicious submission velocity (>35 XP events in 5m)',
              }
            : {}),
        },
      });

      // Update qualifying activity streak
      const streak = await tx.userStreak.upsert({
        where: { userId: params.userId },
        update: {},
        create: { userId: params.userId },
      });

      if (streak.lastQualifyingDate !== todayKey) {
        const nextStreak =
          streak.lastQualifyingDate === yesterdayKey
            ? streak.currentStreak + 1
            : 1;
        await tx.userStreak.update({
          where: { userId: params.userId },
          data: {
            currentStreak: nextStreak,
            longestStreak: Math.max(streak.longestStreak, nextStreak),
            lastQualifyingDate: todayKey,
          },
        });
      }

      // Update daily history snapshot for Rank History & Performance charts
      const higherCount = await tx.userXpStat.count({
        where: {
          isFlagged: false,
          totalXp: { gt: updatedStat.totalXp },
        },
      });
      await tx.leaderboardSnapshot.upsert({
        where: {
          userId_periodType_periodKey: {
            userId: params.userId,
            periodType: 'daily',
            periodKey: todayKey,
          },
        },
        update: {
          rank: higherCount + 1,
          xp: updatedStat.totalXp,
          solvedCount: updatedStat.uniqueSolvedCount,
        },
        create: {
          userId: params.userId,
          periodType: 'daily',
          periodKey: todayKey,
          rank: higherCount + 1,
          xp: updatedStat.totalXp,
          solvedCount: updatedStat.uniqueSolvedCount,
        },
      });

      return { xpAwarded };
    });

    if (result.xpAwarded > 0) {
      await this.invalidateCache();
    }
    return result;
  }

  async awardXpForMockTest(params: {
    userId: string;
    attemptId: string;
    companySlug: string | null;
  }): Promise<{ xpAwarded: number }> {
    const [rules, timezone] = await Promise.all([
      this.getRewardRules(),
      this.getConfiguredTimezone(),
    ]);
    const todayKey = this.getDateKey(timezone);
    const idempotencyKey = `mock:${params.userId}:${params.attemptId}`;

    const awarded = await this.prisma.$transaction(async (tx) => {
      const existing = await tx.xpTransaction.findUnique({
        where: { idempotencyKey },
      });
      if (existing) return 0;

      await tx.xpTransaction.create({
        data: {
          userId: params.userId,
          amount: rules.mockTestComplete,
          eventType: 'MOCK_TEST_COMPLETED',
          referenceId: params.attemptId,
          idempotencyKey,
          companySlugs: params.companySlug ? [params.companySlug] : [],
          isCoding: false,
        },
      });

      const updated = await tx.userXpStat.upsert({
        where: { userId: params.userId },
        update: {
          totalXp: { increment: rules.mockTestComplete },
          weeklyXp: { increment: rules.mockTestComplete },
          monthlyXp: { increment: rules.mockTestComplete },
          lastAchievementAt: new Date(),
        },
        create: {
          userId: params.userId,
          totalXp: rules.mockTestComplete,
          weeklyXp: rules.mockTestComplete,
          monthlyXp: rules.mockTestComplete,
        },
      });

      const higherCount = await tx.userXpStat.count({
        where: { isFlagged: false, totalXp: { gt: updated.totalXp } },
      });
      await tx.leaderboardSnapshot.upsert({
        where: {
          userId_periodType_periodKey: {
            userId: params.userId,
            periodType: 'daily',
            periodKey: todayKey,
          },
        },
        update: {
          rank: higherCount + 1,
          xp: updated.totalXp,
          solvedCount: updated.uniqueSolvedCount,
        },
        create: {
          userId: params.userId,
          periodType: 'daily',
          periodKey: todayKey,
          rank: higherCount + 1,
          xp: updated.totalXp,
          solvedCount: updated.uniqueSolvedCount,
        },
      });

      return rules.mockTestComplete;
    });

    if (awarded > 0) await this.invalidateCache();
    return { xpAwarded: awarded };
  }

  async adminAdjustXp(
    actorUserId: string,
    input: { userId: string; amount: number; reason: string },
    ipAddress?: string,
  ) {
    const user = await this.prisma.user.findUnique({ where: { id: input.userId } });
    if (!user) throw new NotFoundException('Target user not found');

    const res = await this.prisma.$transaction(async (tx) => {
      const idempotencyKey = `admin:${actorUserId}:${input.userId}:${Date.now()}`;
      const txRow = await tx.xpTransaction.create({
        data: {
          userId: input.userId,
          amount: input.amount,
          eventType: 'ADMIN_ADJUSTMENT',
          referenceId: actorUserId,
          idempotencyKey,
          metadata: { reason: input.reason },
        },
      });

      const currentStat = await tx.userXpStat.upsert({
        where: { userId: input.userId },
        update: {},
        create: { userId: input.userId },
      });

      const nextTotal = Math.max(0, currentStat.totalXp + input.amount);
      const nextWeekly = Math.max(0, currentStat.weeklyXp + input.amount);
      const nextMonthly = Math.max(0, currentStat.monthlyXp + input.amount);

      await tx.userXpStat.update({
        where: { userId: input.userId },
        data: {
          totalXp: nextTotal,
          weeklyXp: nextWeekly,
          monthlyXp: nextMonthly,
        },
      });

      await tx.adminAuditLog.create({
        data: {
          actorUserId:
            actorUserId === '00000000-0000-0000-0000-000000000000'
              ? null
              : actorUserId,
          action: 'ADJUST_USER_XP',
          entityType: 'UserXpStat',
          entityId: input.userId,
          metadata: { amount: input.amount, reason: input.reason, txId: txRow.id },
          ipAddress: ipAddress ?? null,
        },
      });

      return { transactionId: txRow.id, nextTotal };
    });

    await this.invalidateCache();
    this.logger.log(`Admin ${actorUserId} adjusted XP for ${input.userId} by ${input.amount}`);
    return res;
  }
}
