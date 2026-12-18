import { BadRequestException, ConflictException } from '@nestjs/common';
import type { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { WalletService } from './wallet.service';

describe('WalletService (Permanent Reward Points Ledger)', () => {
  it('awards 10/20/30 points for first-time Easy/Medium/Hard accepted solve and 0 on repeat/non-accepted/concurrent', async () => {
    const createReward = jest.fn().mockResolvedValue({ id: 'rew-1' });
    const updateWallet = jest.fn().mockResolvedValue({
      userId: 'u-1',
      totalEarned: 20,
      availableBalance: 20,
      redeemedPoints: 0,
      reservedPoints: 0,
      rewardedQuestionsCount: 1,
    });
    const createTx = jest.fn().mockResolvedValue({ id: 'tx-1' });

    const mockTx = {
      codeSubmission: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'sub-1',
          userId: 'u-1',
          questionId: 'q-med',
          status: 'ACCEPTED',
          executionType: 'SUBMIT',
        }),
      },
      userQuestionReward: {
        findUnique: jest.fn().mockResolvedValue(null),
        create: createReward,
      },
      question: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'q-med',
          title: 'Max Subarray',
          difficulty: 'INTERMEDIATE',
        }),
      },
      systemSetting: {
        findUnique: jest.fn().mockResolvedValue({
          value: { easyPoints: 10, mediumPoints: 20, hardPoints: 30 },
        }),
      },
      userWallet: {
        upsert: jest.fn().mockResolvedValue({ userId: 'u-1' }),
        update: updateWallet,
      },
      walletTransaction: { create: createTx },
    };

    const prisma = {
      $transaction: jest.fn(async (cb: (tx: typeof mockTx) => Promise<unknown>) => cb(mockTx)),
    } as unknown as PrismaService;

    const service = new WalletService(prisma);

    // 1. Medium first-time solve -> +20
    const first = await service.awardFirstSolveReward({
      userId: 'u-1',
      questionId: 'q-med',
      submissionId: 'sub-1',
    });
    expect(first).toEqual({ pointsAwarded: 20, alreadyRewarded: false });
    expect(createTx).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          type: 'CODING_REWARD',
          points: 20,
          balanceAfter: 20,
          idempotencyKey: 'reward:u-1:q-med',
        }),
      }),
    );

    // 2. Hard first-time solve -> +30
    (mockTx.question.findUnique as jest.Mock).mockResolvedValueOnce({
      id: 'q-hard',
      title: 'Dijkstra',
      difficulty: 'ADVANCED',
    });
    (mockTx.codeSubmission.findUnique as jest.Mock).mockResolvedValueOnce({
      id: 'sub-hard',
      userId: 'u-1',
      questionId: 'q-hard',
      status: 'ACCEPTED',
      executionType: 'SUBMIT',
    });
    const hardRes = await service.awardFirstSolveReward({
      userId: 'u-1',
      questionId: 'q-hard',
      submissionId: 'sub-hard',
    });
    expect(hardRes).toEqual({ pointsAwarded: 30, alreadyRewarded: false });

    // 3. Second solve / different language of already rewarded question -> 0 points
    (mockTx.userQuestionReward.findUnique as jest.Mock).mockResolvedValueOnce({
      id: 'rew-1',
    });
    const repeat = await service.awardFirstSolveReward({
      userId: 'u-1',
      questionId: 'q-med',
      submissionId: 'sub-1',
    });
    expect(repeat).toEqual({ pointsAwarded: 0, alreadyRewarded: true });

    // 4. Wrong answer / unaccepted submission -> 0 points
    (mockTx.codeSubmission.findUnique as jest.Mock).mockResolvedValueOnce({
      id: 'sub-wa',
      userId: 'u-1',
      questionId: 'q-easy',
      status: 'WRONG_ANSWER',
      executionType: 'SUBMIT',
    });
    const wrong = await service.awardFirstSolveReward({
      userId: 'u-1',
      questionId: 'q-easy',
      submissionId: 'sub-wa',
    });
    expect(wrong).toEqual({ pointsAwarded: 0, alreadyRewarded: false });

    // 5. Concurrent unique constraint violation P2002 -> safe 0 points
    createReward.mockRejectedValueOnce({ code: 'P2002' });
    const concurrent = await service.awardFirstSolveReward({
      userId: 'u-1',
      questionId: 'q-med',
      submissionId: 'sub-1',
    });
    expect(concurrent).toEqual({ pointsAwarded: 0, alreadyRewarded: true });
  });

  it('prevents insufficient/duplicate redemptions and refunds points on rejection', async () => {
    const mockTx = {
      redemptionRequest: {
        findUnique: jest.fn().mockResolvedValue(null),
        findFirst: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockResolvedValue({
          id: 'red-1',
          userId: 'u-1',
          rewardId: 'rew-100',
          pointsReserved: 100,
          status: 'PENDING',
          adminNote: null,
          requestedAt: new Date(),
          processedAt: null,
          reward: { title: 'Voucher' },
        }),
        update: jest.fn().mockResolvedValue({
          id: 'red-1',
          userId: 'u-1',
          rewardId: 'rew-100',
          pointsReserved: 100,
          status: 'REJECTED',
          adminNote: 'Denied',
          requestedAt: new Date(),
          processedAt: new Date(),
          reward: { title: 'Voucher' },
        }),
      },
      rewardCatalog: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'rew-100',
          title: 'Voucher',
          pointsRequired: 100,
          availability: 5,
          requiresManualApproval: true,
          isActive: true,
        }),
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
        update: jest.fn().mockResolvedValue({}),
      },
      userWallet: {
        upsert: jest.fn().mockResolvedValue({ userId: 'u-1' }),
        updateMany: jest.fn().mockResolvedValue({ count: 0 }),
        findUniqueOrThrow: jest.fn().mockResolvedValue({
          userId: 'u-1',
          availableBalance: 120,
        }),
      },
      walletTransaction: { create: jest.fn().mockResolvedValue({ id: 'tx-r' }) },
      adminAuditLog: { create: jest.fn().mockResolvedValue({ id: 'audit-1' }) },
    };

    const prisma = {
      $transaction: jest.fn(async (cb: (tx: typeof mockTx) => Promise<unknown>) => cb(mockTx)),
    } as unknown as PrismaService;

    const service = new WalletService(prisma);

    // 1. Insufficient balance rejected
    await expect(
      service.redeemReward('u-1', {
        rewardId: '00000000-0000-0000-0000-000000000100',
      }),
    ).rejects.toThrow(BadRequestException);

    // 2. Duplicate pending request rejected
    (mockTx.redemptionRequest.findFirst as jest.Mock).mockResolvedValueOnce({
      id: 'existing-pending',
    });
    await expect(
      service.redeemReward('u-1', {
        rewardId: '00000000-0000-0000-0000-000000000100',
      }),
    ).rejects.toThrow(ConflictException);

    // 3. Rejection refunds reserved points via separate REDEMPTION_REFUND transaction
    (mockTx.redemptionRequest.findUnique as jest.Mock).mockResolvedValueOnce({
      id: 'red-1',
      userId: 'u-1',
      rewardId: 'rew-100',
      pointsReserved: 100,
      status: 'PENDING',
      adminNote: null,
      reward: { id: 'rew-100', title: 'Voucher', availability: 4 },
    });
    (mockTx.userWallet.updateMany as jest.Mock).mockResolvedValueOnce({ count: 1 });

    const rejected = await service.adminProcessRedemption('admin-1', 'red-1', {
      action: 'REJECT',
      adminNote: 'Denied',
    });
    expect(rejected.status).toBe('REJECTED');
    expect(mockTx.walletTransaction.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          type: 'REDEMPTION_REFUND',
          points: 100,
          idempotencyKey: 'refund:red-1',
        }),
      }),
    );
    expect(mockTx.adminAuditLog.create).toHaveBeenCalled();
  });

  it('awards idempotent daily challenge bonus coins once per UTC date', async () => {
    const createTx = jest.fn().mockResolvedValue({ id: 'tx-dc-1' });
    const mockTx = {
      walletTransaction: {
        findUnique: jest.fn().mockResolvedValueOnce(null).mockResolvedValueOnce({ id: 'tx-dc-1' }),
        create: createTx,
      },
      systemSetting: {
        findUnique: jest.fn().mockResolvedValue({ value: { dailyChallenge: 10 } }),
      },
      userWallet: {
        upsert: jest.fn().mockResolvedValue({ userId: 'u-1' }),
        update: jest.fn().mockResolvedValue({ availableBalance: 30 }),
      },
    };
    const prisma = {
      $transaction: jest.fn(async (cb: (tx: typeof mockTx) => Promise<unknown>) => cb(mockTx)),
    } as unknown as PrismaService;

    const service = new WalletService(prisma);

    const first = await service.awardDailyChallengeBonus({
      userId: 'u-1',
      questionId: 'q-potd',
      questionTitle: 'Coin Change',
      dateKey: '2026-12-18',
    });
    expect(first).toEqual({ coinsAwarded: 10, alreadyAwarded: false });
    expect(createTx).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          type: 'CODING_REWARD',
          points: 10,
          idempotencyKey: 'daily-challenge:u-1:2026-12-18',
        }),
      }),
    );

    const second = await service.awardDailyChallengeBonus({
      userId: 'u-1',
      questionId: 'q-potd',
      questionTitle: 'Coin Change',
      dateKey: '2026-12-18',
    });
    expect(second).toEqual({ coinsAwarded: 0, alreadyAwarded: true });
  });
});
