import { DifficultyLevel } from '@prepforge/shared';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { RedisService } from '../../infrastructure/redis/redis.service';
import { LeaderboardService } from './leaderboard.service';
import { XpLedgerService } from './xp-ledger.service';

describe('XpLedgerService & LeaderboardService', () => {
  const mockRedis = {
    getClient: jest.fn(() => ({ status: 'end' })),
  } as unknown as RedisService;

  it('prevents duplicate XP rewards for the same already-solved question', async () => {
    const existingKeys = new Set<string>();
    let storedTotalXp = 0;

    const txClient = {
      userXpStat: {
        upsert: jest.fn().mockResolvedValue({
          userId: 'u-1',
          totalXp: 0,
          weeklyXp: 0,
          monthlyXp: 0,
          codingXp: 0,
          uniqueSolvedCount: 0,
          codingSolvedCount: 0,
          acceptedAttempts: 0,
          totalValidAttempts: 0,
          accuracy: 0,
          isFlagged: false,
        }),
        update: jest.fn().mockImplementation(({ data }) => {
          storedTotalXp += data.totalXp?.increment ?? 0;
          return Promise.resolve({
            userId: 'u-1',
            totalXp: storedTotalXp,
            uniqueSolvedCount: 1,
          });
        }),
        count: jest.fn().mockResolvedValue(0),
      },
      xpTransaction: {
        findUnique: jest.fn().mockImplementation(({ where }) =>
          existingKeys.has(where.idempotencyKey)
            ? Promise.resolve({ id: 'tx-existing' })
            : Promise.resolve(null),
        ),
        create: jest.fn().mockImplementation(({ data }) => {
          existingKeys.add(data.idempotencyKey);
          return Promise.resolve({ id: 'tx-new' });
        }),
        count: jest.fn().mockResolvedValue(1),
      },
      userStreak: {
        upsert: jest.fn().mockResolvedValue({
          userId: 'u-1',
          currentStreak: 0,
          longestStreak: 0,
          lastQualifyingDate: null,
        }),
        update: jest.fn().mockResolvedValue({}),
      },
      leaderboardSnapshot: {
        upsert: jest.fn().mockResolvedValue({}),
      },
    };

    const mockPrisma = {
      systemSetting: { findUnique: jest.fn().mockResolvedValue(null) },
      $transaction: jest.fn((cb: (tx: typeof txClient) => unknown) => cb(txClient)),
    } as unknown as PrismaService;

    const ledger = new XpLedgerService(mockPrisma, mockRedis);

    const first = await ledger.recordAttemptOutcome({
      userId: 'u-1',
      questionId: 'q-1',
      difficulty: DifficultyLevel.INTERMEDIATE,
      isCorrect: true,
      isCoding: true,
      isDailyChallenge: false,
      companySlugs: ['tcs'],
    });
    expect(first.xpAwarded).toBe(10);

    const duplicate = await ledger.recordAttemptOutcome({
      userId: 'u-1',
      questionId: 'q-1',
      difficulty: DifficultyLevel.INTERMEDIATE,
      isCorrect: true,
      isCoding: true,
      isDailyChallenge: false,
      companySlugs: ['tcs'],
    });
    expect(duplicate.xpAwarded).toBe(0);
    expect(storedTotalXp).toBe(10);
  });

  it('computes 8-tier rank progression accurately', () => {
    const ledger = new XpLedgerService({} as PrismaService, mockRedis);
    const tiers = [
      { level: 1, name: 'Beginner', minXp: 0, badgeColor: '#64748B' },
      { level: 2, name: 'Learner', minXp: 100, badgeColor: '#0EA5E9' },
      { level: 3, name: 'Explorer', minXp: 300, badgeColor: '#10B981' },
    ];
    const progress = ledger.resolveRankProgress(150, tiers);
    expect(progress.currentTier.name).toBe('Learner');
    expect(progress.nextTier?.name).toBe('Explorer');
    expect(progress.xpToNextRank).toBe(150);
    expect(progress.progressPercent).toBe(25);
  });

  it('applies exact tie-breaking rules and never exposes private fields like email', async () => {
    const mockPrisma = {
      systemSetting: { findUnique: jest.fn().mockResolvedValue(null) },
      rankTier: { findMany: jest.fn().mockResolvedValue([]) },
      userXpStat: {
        findMany: jest.fn().mockResolvedValue([
          {
            userId: 'u-b',
            totalXp: 500,
            weeklyXp: 100,
            monthlyXp: 200,
            codingXp: 300,
            uniqueSolvedCount: 20,
            codingSolvedCount: 10,
            accuracy: 90,
            lastAchievementAt: new Date('2026-11-29T10:00:00Z'),
            previousGlobalRank: null,
            previousWeeklyRank: null,
            previousMonthlyRank: null,
            user: {
              username: 'bob_dev',
              profile: { fullName: 'Bob', avatarUrl: null, college: 'NIT', country: 'India' },
              streak: { currentStreak: 4, lastQualifyingDate: '2026-11-30' },
            },
          },
          {
            userId: 'u-a',
            totalXp: 500,
            weeklyXp: 100,
            monthlyXp: 200,
            codingXp: 300,
            uniqueSolvedCount: 25,
            codingSolvedCount: 12,
            accuracy: 85,
            lastAchievementAt: new Date('2026-11-30T10:00:00Z'),
            previousGlobalRank: 2,
            previousWeeklyRank: null,
            previousMonthlyRank: null,
            user: {
              username: 'alice_dev',
              profile: { fullName: 'Alice', avatarUrl: null, college: 'IIT', country: 'India' },
              streak: { currentStreak: 6, lastQualifyingDate: '2026-11-30' },
            },
          },
        ]),
      },
    } as unknown as PrismaService;

    const ledger = new XpLedgerService(mockPrisma, mockRedis);
    const service = new LeaderboardService(mockPrisma, mockRedis, ledger);

    const res = await service.getLeaderboard('global', {
      currentUserId: 'u-a',
      page: 1,
      limit: 10,
    });

    // Same XP (500), Alice has more solved (25 > 20) so Alice ranks #1
    expect(res.entries[0]?.username).toBe('alice_dev');
    expect(res.entries[0]?.rank).toBe(1);
    expect(res.entries[0]?.isCurrentUser).toBe(true);
    expect(res.entries[0]?.rankChange).toBe(1); // improved from rank 2 -> 1
    expect((res.entries[0] as unknown as Record<string, unknown>).email).toBeUndefined();
  });
});
