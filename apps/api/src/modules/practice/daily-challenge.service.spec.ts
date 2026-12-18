import { QuestionFormat } from '@hyrkode/shared';
import type { PrismaService } from '../../infrastructure/prisma/prisma.service';
import type { WalletService } from '../wallet/wallet.service';
import { DailyChallengeService } from './daily-challenge.service';

describe('DailyChallengeService (Non-repeating Random POTD & Completion)', () => {
  it('cycles through every verified CODING question once before repeating and avoids immediate boundary repeats', async () => {
    const codingPool = [
      { id: 'c1', verificationStatus: 'VERIFIED', format: QuestionFormat.CODING },
      { id: 'c2', verificationStatus: 'VERIFIED', format: QuestionFormat.CODING },
      { id: 'c3', verificationStatus: 'VERIFIED', format: QuestionFormat.CODING },
      { id: 'c4', verificationStatus: 'VERIFIED', format: QuestionFormat.CODING },
    ];
    const store: Array<{
      id: string;
      dateKey: string;
      questionId: string;
      cycle: number;
    }> = [];

    const txMock = {
      dailyChallenge: {
        findUnique: jest.fn(async ({ where }: { where: { dateKey: string } }) => {
          const row = store.find((s) => s.dateKey === where.dateKey);
          if (!row) return null;
          const q = codingPool.find((c) => c.id === row.questionId);
          return {
            ...row,
            question: q ?? { verificationStatus: 'DRAFT', format: QuestionFormat.CODING },
          };
        }),
        delete: jest.fn(async ({ where }: { where: { id: string } }) => {
          const idx = store.findIndex((s) => s.id === where.id);
          if (idx >= 0) store.splice(idx, 1);
        }),
        findFirst: jest.fn(
          async ({
            where,
            orderBy,
          }: {
            where?: { dateKey?: { lt?: string } };
            orderBy?: Array<Record<string, string>> | Record<string, string>;
          }) => {
            let list = [...store];
            if (where?.dateKey?.lt) {
              list = list.filter((s) => s.dateKey < where.dateKey!.lt!);
            }
            if (Array.isArray(orderBy)) {
              list.sort((a, b) => b.cycle - a.cycle || b.dateKey.localeCompare(a.dateKey));
            } else if (orderBy?.dateKey === 'desc') {
              list.sort((a, b) => b.dateKey.localeCompare(a.dateKey));
            }
            return list[0] ?? null;
          },
        ),
        findMany: jest.fn(async ({ where }: { where: { cycle: number } }) =>
          store
            .filter((s) => s.cycle === where.cycle)
            .map((s) => ({ questionId: s.questionId })),
        ),
        create: jest.fn(
          async ({
            data,
          }: {
            data: { dateKey: string; questionId: string; cycle: number };
          }) => {
            const entry = { id: `dc-${store.length + 1}`, ...data };
            store.push(entry);
            return entry;
          },
        ),
      },
      question: {
        findMany: jest.fn(async () => codingPool.map((c) => ({ id: c.id }))),
        updateMany: jest.fn().mockResolvedValue({ count: 0 }),
        update: jest.fn().mockResolvedValue({}),
      },
    };

    const prisma = {
      dailyChallenge: txMock.dailyChallenge,
      $transaction: jest.fn(async (cb: (tx: typeof txMock) => Promise<unknown>) => cb(txMock)),
    } as unknown as PrismaService;

    const service = new DailyChallengeService(prisma);

    const cycle1Ids: string[] = [];
    for (let day = 1; day <= 4; day++) {
      const dateKey = `2026-12-0${day}`;
      const assigned = await service.getOrAssignDailyChallenge(dateKey);
      expect(assigned).not.toBeNull();
      expect(assigned!.cycle).toBe(1);
      cycle1Ids.push(assigned!.questionId);
      // Same day called again returns identical POTD
      const repeatSameDay = await service.getOrAssignDailyChallenge(dateKey);
      expect(repeatSameDay?.questionId).toBe(assigned!.questionId);
    }

    // All 4 coding questions appeared exactly once in cycle 1
    expect(new Set(cycle1Ids).size).toBe(4);

    // Day 5 starts cycle 2 and does not immediately repeat Day 4's question
    const day5 = await service.getOrAssignDailyChallenge('2026-12-05');
    expect(day5?.cycle).toBe(2);
    expect(day5?.questionId).not.toBe(cycle1Ids[3]);
  });

  it('records POTD completion, computes consecutive UTC streak, awards coins once, and ignores non-POTD solves', async () => {
    const completions = [
      {
        id: 'comp-1',
        learnerKey: 'account:u-1',
        dateKey: '2026-12-17',
        questionId: 'q-yesterday',
        submissionId: 'sub-prev',
        streakCount: 1,
        coinsAwarded: 10,
      },
    ];

    const prisma = {
      dailyChallenge: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'dc-today',
          dateKey: '2026-12-18',
          questionId: 'q-potd',
          cycle: 1,
          question: { verificationStatus: 'VERIFIED', format: QuestionFormat.CODING },
        }),
      },
      dailyChallengeCompletion: {
        findUnique: jest.fn(
          async ({
            where,
          }: {
            where: { learnerKey_dateKey?: { learnerKey: string; dateKey: string } };
          }) => {
            if (!where.learnerKey_dateKey) return null;
            return (
              completions.find(
                (c) =>
                  c.learnerKey === where.learnerKey_dateKey!.learnerKey &&
                  c.dateKey === where.learnerKey_dateKey!.dateKey,
              ) ?? null
            );
          },
        ),
        findMany: jest.fn(async ({ where }: { where: { learnerKey: string } }) =>
          completions
            .filter((c) => c.learnerKey === where.learnerKey)
            .map((c) => ({ dateKey: c.dateKey })),
        ),
        create: jest.fn(
          async ({
            data,
          }: {
            data: {
              learnerKey: string;
              dateKey: string;
              questionId: string;
              submissionId: string | null;
              streakCount: number;
              coinsAwarded: number;
            };
          }) => {
            const row = {
              id: `comp-${completions.length + 1}`,
              ...data,
              submissionId: data.submissionId ?? '',
            };
            completions.push(row);
            return { id: row.id };
          },
        ),
        update: jest.fn(
          async ({ where, data }: { where: { id: string }; data: { coinsAwarded: number } }) => {
            const found = completions.find((c) => c.id === where.id);
            if (found) found.coinsAwarded = data.coinsAwarded;
            return found;
          },
        ),
      },
      question: {
        findUnique: jest.fn().mockResolvedValue({ title: 'Minimum Cost Array' }),
      },
    } as unknown as PrismaService;

    const walletService = {
      awardDailyChallengeBonus: jest
        .fn()
        .mockResolvedValue({ coinsAwarded: 10, alreadyAwarded: false }),
    } as unknown as WalletService;

    const service = new DailyChallengeService(prisma, walletService);

    // 1. Solving a non-POTD question does not mark POTD complete or award coins
    const nonPotd = await service.recordCompletion({
      learnerKey: 'account:u-1',
      userId: 'u-1',
      questionId: 'q-other',
      submissionId: 'sub-other',
      dateKey: '2026-12-18',
    });
    expect(nonPotd).toEqual({
      completedToday: false,
      newlyCompleted: false,
      dateKey: '2026-12-18',
      streakCount: 0,
      coinsAwarded: 0,
    });
    expect(walletService.awardDailyChallengeBonus).not.toHaveBeenCalled();

    // 2. Solving today's POTD records completion, increments streak (17 + 18 = 2), awards 10 coins
    const potdRes = await service.recordCompletion({
      learnerKey: 'account:u-1',
      userId: 'u-1',
      questionId: 'q-potd',
      submissionId: 'sub-potd',
      dateKey: '2026-12-18',
    });
    expect(potdRes).toEqual({
      completedToday: true,
      newlyCompleted: true,
      dateKey: '2026-12-18',
      streakCount: 2,
      coinsAwarded: 10,
    });
    expect(walletService.awardDailyChallengeBonus).toHaveBeenCalledTimes(1);

    // 3. Re-submitting today's POTD does not award coins or open celebration again
    const repeatRes = await service.recordCompletion({
      learnerKey: 'account:u-1',
      userId: 'u-1',
      questionId: 'q-potd',
      submissionId: 'sub-potd-2',
      dateKey: '2026-12-18',
    });
    expect(repeatRes).toEqual({
      completedToday: true,
      newlyCompleted: false,
      dateKey: '2026-12-18',
      streakCount: 2,
      coinsAwarded: 0,
    });
    expect(walletService.awardDailyChallengeBonus).toHaveBeenCalledTimes(1);
  });
});
