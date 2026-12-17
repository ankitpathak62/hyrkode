import { Injectable, NotFoundException } from '@nestjs/common';
import type {
  LeaderboardEntryDto,
  LeaderboardHistoryPointDto,
  LeaderboardHistoryRange,
  LeaderboardMyRankingDto,
  LeaderboardResponseDto,
  LeaderboardScope,
} from '@prepforge/shared';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { RedisService } from '../../infrastructure/redis/redis.service';
import { XpLedgerService } from './xp-ledger.service';

export interface LeaderboardQueryOptions {
  companyIdOrSlug?: string;
  q?: string;
  country?: string;
  college?: string;
  tier?: number;
  activity?: string;
  sort?: 'xp' | 'solved' | 'accuracy' | 'streak';
  page?: number;
  limit?: number;
  currentUserId?: string | null;
}

const TIE_BREAKING_DOC =
  '1. Higher XP -> 2. More unique solved questions -> 3. Higher verified accuracy -> 4. Earlier achievement timestamp';

@Injectable()
export class LeaderboardService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly xpLedger: XpLedgerService,
  ) {}

  async getLeaderboard(
    scope: LeaderboardScope,
    opts: LeaderboardQueryOptions = {},
  ): Promise<LeaderboardResponseDto> {
    const page = Math.max(1, Number(opts.page ?? 1));
    const limit = Math.min(50, Math.max(1, Number(opts.limit ?? 20)));
    const timezone = await this.xpLedger.getConfiguredTimezone();
    const tiers = await this.xpLedger.getRankTiers();

    let resolvedCompanySlug: string | null = null;
    let resolvedCompanyName: string | null = null;
    let resolvedCompanyLogoUrl: string | null = null;

    if (scope === 'company') {
      if (!opts.companyIdOrSlug) {
        throw new NotFoundException('Company identifier is required');
      }
      const isUuid =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
          opts.companyIdOrSlug,
        );
      const company = await this.prisma.company.findFirst({
        where: isUuid
          ? { id: opts.companyIdOrSlug, isPublished: true }
          : { slug: opts.companyIdOrSlug, isPublished: true },
      });
      if (!company) {
        throw new NotFoundException(`Company "${opts.companyIdOrSlug}" not found`);
      }
      resolvedCompanySlug = company.slug;
      resolvedCompanyName = company.name;
      resolvedCompanyLogoUrl = company.logoUrl ?? null;
    }

    const canUseCache =
      !opts.q &&
      !opts.country &&
      !opts.college &&
      !opts.tier &&
      !opts.activity &&
      (!opts.sort || opts.sort === 'xp');
    const cacheKey = `leaderboard:${scope}:${resolvedCompanySlug ?? 'none'}:${page}:${limit}`;

    if (canUseCache && !opts.currentUserId) {
      try {
        const client = this.redis.getClient();
        if (client.status === 'wait') await client.connect();
        const cached = await client.get(cacheKey);
        if (cached) {
          return JSON.parse(cached) as LeaderboardResponseDto;
        }
      } catch {
        // Fallback cleanly to PostgreSQL if Redis is unavailable
      }
    }

    // Fetch public, non-flagged user stats with profile and streak (no email/private fields selected!)
    const statRows = await this.prisma.userXpStat.findMany({
      where: {
        isFlagged: false,
        user: {
          isActive: true,
          deletedAt: null,
          profile: {
            is: {
              isPublic: true,
              showOnLeaderboard: true,
            },
          },
        },
      },
      select: {
        userId: true,
        totalXp: true,
        weeklyXp: true,
        monthlyXp: true,
        codingXp: true,
        uniqueSolvedCount: true,
        codingSolvedCount: true,
        accuracy: true,
        lastAchievementAt: true,
        previousGlobalRank: true,
        previousWeeklyRank: true,
        previousMonthlyRank: true,
        user: {
          select: {
            username: true,
            profile: {
              select: {
                fullName: true,
                avatarUrl: true,
                college: true,
                country: true,
              },
            },
            streak: {
              select: {
                currentStreak: true,
                lastQualifyingDate: true,
              },
            },
          },
        },
      },
      orderBy:
        scope === 'weekly'
          ? [
              { weeklyXp: 'desc' },
              { uniqueSolvedCount: 'desc' },
              { accuracy: 'desc' },
              { lastAchievementAt: 'asc' },
            ]
          : scope === 'monthly'
            ? [
                { monthlyXp: 'desc' },
                { uniqueSolvedCount: 'desc' },
                { accuracy: 'desc' },
                { lastAchievementAt: 'asc' },
              ]
            : scope === 'coding'
              ? [
                  { codingXp: 'desc' },
                  { codingSolvedCount: 'desc' },
                  { accuracy: 'desc' },
                  { lastAchievementAt: 'asc' },
                ]
              : [
                  { totalXp: 'desc' },
                  { uniqueSolvedCount: 'desc' },
                  { accuracy: 'desc' },
                  { lastAchievementAt: 'asc' },
                ],
      take: 500,
    });

    // If company-wise, aggregate verified XP earned on that company's tagged questions/tests
    const companyXpByUser = new Map<string, { xp: number; solved: number }>();
    if (scope === 'company' && resolvedCompanySlug) {
      const txs = await this.prisma.xpTransaction.findMany({
        where: {
          companySlugs: { has: resolvedCompanySlug },
        },
        select: {
          userId: true,
          amount: true,
          eventType: true,
        },
      });
      for (const tx of txs) {
        const cur = companyXpByUser.get(tx.userId) ?? { xp: 0, solved: 0 };
        cur.xp += tx.amount;
        if (tx.eventType === 'QUESTION_SOLVED') cur.solved += 1;
        companyXpByUser.set(tx.userId, cur);
      }
    }

    const sevenDaysAgoKey = this.xpLedger.getDateKey(
      timezone,
      new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    );

    type RankedCandidate = LeaderboardEntryDto & {
      lastAchievementAt: number;
      lastQualifyingDate: string | null;
    };

    let mapped: RankedCandidate[] = statRows
      .map((row) => {
        const xp =
          scope === 'weekly'
            ? row.weeklyXp
            : scope === 'monthly'
              ? row.monthlyXp
              : scope === 'coding'
                ? row.codingXp
                : scope === 'company'
                  ? (companyXpByUser.get(row.userId)?.xp ?? 0)
                  : row.totalXp;

        const solvedCount =
          scope === 'coding'
            ? row.codingSolvedCount
            : scope === 'company'
              ? (companyXpByUser.get(row.userId)?.solved ?? 0)
              : row.uniqueSolvedCount;

        const { currentTier } = this.xpLedger.resolveRankProgress(row.totalXp, tiers);
        const prevRank =
          scope === 'weekly'
            ? row.previousWeeklyRank
            : scope === 'monthly'
              ? row.previousMonthlyRank
              : row.previousGlobalRank;

        return {
          rank: 0,
          userId: row.userId,
          username: row.user.username,
          displayName: row.user.profile?.fullName ?? row.user.username,
          avatarUrl: row.user.profile?.avatarUrl ?? null,
          college: row.user.profile?.college ?? null,
          country: row.user.profile?.country ?? null,
          xp,
          solvedCount,
          accuracy: row.accuracy,
          streak: row.user.streak?.currentStreak ?? 0,
          rankChange: prevRank ?? 0, // resolved below once rank assigned
          tierLevel: currentTier.level,
          tierName: currentTier.name,
          tierColor: currentTier.badgeColor,
          isCurrentUser: Boolean(
            opts.currentUserId && row.userId === opts.currentUserId,
          ),
          lastAchievementAt: row.lastAchievementAt.getTime(),
          lastQualifyingDate: row.user.streak?.lastQualifyingDate ?? null,
        };
      })
      .filter((item) => {
        if (scope === 'company') return item.xp > 0 || item.solvedCount > 0;
        if (scope === 'coding') return item.xp > 0 || item.solvedCount > 0;
        return true;
      });

    // Enforce tie-breaking rule on base ranking before applying search/filters
    mapped.sort((a, b) => {
      if (b.xp !== a.xp) return b.xp - a.xp;
      if (b.solvedCount !== a.solvedCount) return b.solvedCount - a.solvedCount;
      if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
      return a.lastAchievementAt - b.lastAchievementAt;
    });

    mapped = mapped.map((entry, idx) => {
      const rank = idx + 1;
      const prev = entry.rankChange > 0 ? entry.rankChange : null;
      return {
        ...entry,
        rank,
        rankChange: prev ? prev - rank : 0,
      };
    });

    const topThree: LeaderboardEntryDto[] = mapped
      .slice(0, 3)
      .map(({ lastAchievementAt: _a, lastQualifyingDate: _d, ...dto }) => dto);

    // Apply search & filters on table entries
    let filtered = mapped;
    const q = opts.q?.trim().toLowerCase() ?? '';
    if (q) {
      filtered = filtered.filter(
        (u) =>
          u.username.toLowerCase().includes(q) ||
          u.displayName.toLowerCase().includes(q),
      );
    }
    if (opts.country) {
      const c = opts.country.trim().toLowerCase();
      filtered = filtered.filter((u) => (u.country ?? '').toLowerCase().includes(c));
    }
    if (opts.college) {
      const col = opts.college.trim().toLowerCase();
      filtered = filtered.filter((u) => (u.college ?? '').toLowerCase().includes(col));
    }
    if (opts.tier) {
      filtered = filtered.filter((u) => u.tierLevel === Number(opts.tier));
    }
    if (opts.activity === 'streak_3d') {
      filtered = filtered.filter((u) => u.streak >= 3);
    } else if (opts.activity === 'active_7d') {
      filtered = filtered.filter(
        (u) => u.lastQualifyingDate && u.lastQualifyingDate >= sevenDaysAgoKey,
      );
    }

    if (opts.sort && opts.sort !== 'xp') {
      filtered.sort((a, b) => {
        if (opts.sort === 'solved') return b.solvedCount - a.solvedCount;
        if (opts.sort === 'accuracy') return b.accuracy - a.accuracy;
        if (opts.sort === 'streak') return b.streak - a.streak;
        return a.rank - b.rank;
      });
    }

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const offset = (page - 1) * limit;
    const entries: LeaderboardEntryDto[] = filtered
      .slice(offset, offset + limit)
      .map(({ lastAchievementAt: _a, lastQualifyingDate: _d, ...dto }) => dto);

    const response: LeaderboardResponseDto = {
      scope,
      companySlug: resolvedCompanySlug,
      companyName: resolvedCompanyName,
      companyLogoUrl: resolvedCompanyLogoUrl,
      topThree,
      entries,
      meta: {
        page,
        limit,
        total,
        totalPages,
        timezone,
        tieBreakingRule: TIE_BREAKING_DOC,
      },
    };

    if (canUseCache && !opts.currentUserId) {
      try {
        const client = this.redis.getClient();
        if (client.status === 'wait') await client.connect();
        await client.set(cacheKey, JSON.stringify(response), 'EX', 30);
      } catch {
        // Best-effort cache write
      }
    }

    return response;
  }

  async getMyRanking(userId: string): Promise<LeaderboardMyRankingDto> {
    const [user, stat, streak, tiers] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          username: true,
          profile: { select: { fullName: true, avatarUrl: true } },
        },
      }),
      this.prisma.userXpStat.findUnique({ where: { userId } }),
      this.prisma.userStreak.findUnique({ where: { userId } }),
      this.xpLedger.getRankTiers(),
    ]);

    if (!user) throw new NotFoundException('User not found');

    const totalXp = stat?.totalXp ?? 0;
    const weeklyXp = stat?.weeklyXp ?? 0;
    const monthlyXp = stat?.monthlyXp ?? 0;
    const questionsSolved = stat?.uniqueSolvedCount ?? 0;
    const accuracy = stat?.accuracy ?? 0;
    const currentStreak = streak?.currentStreak ?? 0;

    let globalRank: number | null = null;
    let weeklyRank: number | null = null;
    let monthlyRank: number | null = null;

    if (stat && !stat.isFlagged) {
      const [higherGlobal, higherWeekly, higherMonthly] = await Promise.all([
        this.prisma.userXpStat.count({
          where: { isFlagged: false, totalXp: { gt: totalXp } },
        }),
        this.prisma.userXpStat.count({
          where: { isFlagged: false, weeklyXp: { gt: weeklyXp } },
        }),
        this.prisma.userXpStat.count({
          where: { isFlagged: false, monthlyXp: { gt: monthlyXp } },
        }),
      ]);
      globalRank = higherGlobal + 1;
      weeklyRank = higherWeekly + 1;
      monthlyRank = higherMonthly + 1;
    }

    const { currentTier, nextTier, xpToNextRank, progressPercent } =
      this.xpLedger.resolveRankProgress(totalXp, tiers);

    return {
      userId: user.id,
      username: user.username,
      displayName: user.profile?.fullName ?? user.username,
      avatarUrl: user.profile?.avatarUrl ?? null,
      globalRank,
      weeklyRank,
      monthlyRank,
      totalXp,
      questionsSolved,
      currentStreak,
      accuracy,
      currentTier,
      nextTier,
      xpToNextRank,
      progressPercent,
    };
  }

  async getHistory(
    userId: string,
    range: LeaderboardHistoryRange = '30d',
  ): Promise<LeaderboardHistoryPointDto[]> {
    const days = range === '7d' ? 7 : range === '90d' ? 90 : 30;
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const rows = await this.prisma.leaderboardSnapshot.findMany({
      where: {
        userId,
        recordedAt: { gte: since },
      },
      orderBy: { periodKey: 'asc' },
    });

    return rows.map((r) => ({
      periodKey: r.periodKey,
      rank: r.rank,
      xp: r.xp,
      solvedCount: r.solvedCount,
    }));
  }

  async searchUsers(q: string) {
    return this.getLeaderboard('global', { q, page: 1, limit: 20 });
  }
}
