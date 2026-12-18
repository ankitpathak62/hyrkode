import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { DifficultyLevel, Prisma } from '@prisma/client';
import type {
  AdminAdjustWalletInput,
  ProcessRedemptionInput,
  RedeemRewardInput,
  RedemptionRequestDto,
  RedemptionStatus,
  RewardCatalogItemDto,
  UpsertRewardCatalogInput,
  UserWalletSummaryDto,
  WalletRewardRulesDto,
  WalletTransactionDto,
  WalletTransactionType,
} from '@hyrkode/shared';
import { randomUUID } from 'crypto';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';

const DEFAULT_WALLET_RULES: WalletRewardRulesDto = {
  easyPoints: 10,
  mediumPoints: 20,
  hardPoints: 30,
};

const DIFFICULTY_LABELS: Record<DifficultyLevel, string> = {
  BEGINNER: 'Easy',
  INTERMEDIATE: 'Medium',
  ADVANCED: 'Hard',
};

function isPrismaUniqueError(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: string }).code === 'P2002'
  );
}

@Injectable()
export class WalletService {
  private readonly logger = new Logger(WalletService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getRewardRules(
    tx: Prisma.TransactionClient | PrismaService = this.prisma,
  ): Promise<WalletRewardRulesDto> {
    const setting = await tx.systemSetting.findUnique({
      where: { key: 'wallet.reward_rules' },
    });
    const val = setting?.value as Partial<WalletRewardRulesDto> | null;
    return {
      easyPoints:
        typeof val?.easyPoints === 'number'
          ? val.easyPoints
          : DEFAULT_WALLET_RULES.easyPoints,
      mediumPoints:
        typeof val?.mediumPoints === 'number'
          ? val.mediumPoints
          : DEFAULT_WALLET_RULES.mediumPoints,
      hardPoints:
        typeof val?.hardPoints === 'number'
          ? val.hardPoints
          : DEFAULT_WALLET_RULES.hardPoints,
    };
  }

  private pointsForDifficulty(
    difficulty: DifficultyLevel,
    rules: WalletRewardRulesDto,
  ): number {
    if (difficulty === 'BEGINNER') return rules.easyPoints;
    if (difficulty === 'INTERMEDIATE') return rules.mediumPoints;
    return rules.hardPoints;
  }

  async ensureWallet(
    userId: string,
    tx: Prisma.TransactionClient | PrismaService = this.prisma,
  ) {
    return tx.userWallet.upsert({
      where: { userId },
      update: {},
      create: { userId },
    });
  }

  /**
   * Awards a once-per-UTC-day Problem of the Day bonus coin reward.
   * Idempotent per (userId, dateKey) via wallet_transactions.idempotency_key.
   */
  async awardDailyChallengeBonus(params: {
    userId: string;
    questionId: string;
    questionTitle: string;
    dateKey: string;
  }): Promise<{ coinsAwarded: number; alreadyAwarded: boolean }> {
    const idempotencyKey = `daily-challenge:${params.userId}:${params.dateKey}`;
    try {
      return await this.prisma.$transaction(
        async (tx) => {
          const existing = await tx.walletTransaction.findUnique({
            where: { idempotencyKey },
            select: { id: true },
          });
          if (existing) {
            return { coinsAwarded: 0, alreadyAwarded: true };
          }

          const coinSetting = await tx.systemSetting.findUnique({
            where: { key: 'gamification.coin_rewards' },
          });
          const rawDaily = (
            coinSetting?.value as { dailyChallenge?: unknown } | null
          )?.dailyChallenge;
          const coins =
            typeof rawDaily === 'number' &&
            Number.isFinite(rawDaily) &&
            rawDaily >= 0
              ? Math.floor(rawDaily)
              : 10;
          if (coins <= 0) {
            return { coinsAwarded: 0, alreadyAwarded: false };
          }

          await this.ensureWallet(params.userId, tx);
          const updatedWallet = await tx.userWallet.update({
            where: { userId: params.userId },
            data: {
              totalEarned: { increment: coins },
              availableBalance: { increment: coins },
            },
          });

          await tx.walletTransaction.create({
            data: {
              userId: params.userId,
              type: 'CODING_REWARD',
              points: coins,
              balanceAfter: updatedWallet.availableBalance,
              description: `Daily Coding Challenge: ${params.questionTitle} (${params.dateKey})`,
              relatedQuestionId: params.questionId,
              idempotencyKey,
              metadata: {
                kind: 'DAILY_CHALLENGE_BONUS',
                dateKey: params.dateKey,
              },
            },
          });

          return { coinsAwarded: coins, alreadyAwarded: false };
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    } catch (err) {
      if (isPrismaUniqueError(err)) {
        return { coinsAwarded: 0, alreadyAwarded: true };
      }
      throw err;
    }
  }

  /**
   * Awards first-solve permanent points inside a Serializable/atomic transaction.
   * Independently verifies that the referenced submission exists, belongs to userId,
   * matches questionId, and has status === 'ACCEPTED'.
   * Guarantees at most ONE reward per (userId, questionId) via unique constraint + idempotencyKey.
   */
  async awardFirstSolveReward(params: {
    userId: string;
    questionId: string;
    submissionId: string;
  }): Promise<{ pointsAwarded: number; alreadyRewarded: boolean }> {
    try {
      return await this.prisma.$transaction(
        async (tx) => {
          const submission = await tx.codeSubmission.findUnique({
            where: { id: params.submissionId },
            select: {
              id: true,
              userId: true,
              questionId: true,
              status: true,
              executionType: true,
            },
          });

          if (
            !submission ||
            submission.userId !== params.userId ||
            submission.questionId !== params.questionId ||
            submission.executionType !== 'SUBMIT' ||
            submission.status !== 'ACCEPTED'
          ) {
            return { pointsAwarded: 0, alreadyRewarded: false };
          }

          const existingReward = await tx.userQuestionReward.findUnique({
            where: {
              userId_questionId: {
                userId: params.userId,
                questionId: params.questionId,
              },
            },
          });
          if (existingReward) {
            return { pointsAwarded: 0, alreadyRewarded: true };
          }

          const question = await tx.question.findUnique({
            where: { id: params.questionId },
            select: { id: true, title: true, difficulty: true },
          });
          if (!question) {
            return { pointsAwarded: 0, alreadyRewarded: false };
          }

          const rules = await this.getRewardRules(tx);
          const points = this.pointsForDifficulty(question.difficulty, rules);
          if (points <= 0) {
            return { pointsAwarded: 0, alreadyRewarded: false };
          }

          // Unique constraint (user_id, question_id) protects against concurrent solves
          await tx.userQuestionReward.create({
            data: {
              userId: params.userId,
              questionId: question.id,
              submissionId: submission.id,
              pointsAwarded: points,
              difficulty: question.difficulty,
            },
          });

          await this.ensureWallet(params.userId, tx);
          const updatedWallet = await tx.userWallet.update({
            where: { userId: params.userId },
            data: {
              totalEarned: { increment: points },
              availableBalance: { increment: points },
              rewardedQuestionsCount: { increment: 1 },
            },
          });

          const diffLabel = DIFFICULTY_LABELS[question.difficulty] ?? question.difficulty;
          await tx.walletTransaction.create({
            data: {
              userId: params.userId,
              type: 'CODING_REWARD',
              points,
              balanceAfter: updatedWallet.availableBalance,
              description: `Solved ${question.title} (${diffLabel})`,
              relatedQuestionId: question.id,
              idempotencyKey: `reward:${params.userId}:${question.id}`,
              metadata: {
                submissionId: submission.id,
                difficulty: question.difficulty,
              },
            },
          });

          return { pointsAwarded: points, alreadyRewarded: false };
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    } catch (err) {
      if (isPrismaUniqueError(err)) {
        return { pointsAwarded: 0, alreadyRewarded: true };
      }
      throw err;
    }
  }

  async getWalletSummary(userId: string): Promise<UserWalletSummaryDto> {
    const [wallet, rewardRules] = await Promise.all([
      this.ensureWallet(userId),
      this.getRewardRules(),
    ]);

    return {
      userId: wallet.userId,
      totalEarned: wallet.totalEarned,
      availableBalance: wallet.availableBalance,
      redeemedPoints: wallet.redeemedPoints,
      reservedPoints: wallet.reservedPoints,
      rewardedQuestionsCount: wallet.rewardedQuestionsCount,
      rewardRules,
      updatedAt: wallet.updatedAt.toISOString(),
    };
  }

  async getTransactions(
    userId: string,
    query: { type?: string; page?: number; limit?: number } = {},
  ) {
    const page = Math.max(1, Number(query.page ?? 1));
    const limit = Math.min(50, Math.max(1, Number(query.limit ?? 20)));
    const where: Prisma.WalletTransactionWhereInput = {
      userId,
      ...(query.type && query.type !== 'ALL' ? { type: query.type } : {}),
    };

    const [total, rows] = await Promise.all([
      this.prisma.walletTransaction.count({ where }),
      this.prisma.walletTransaction.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          question: { select: { title: true, slug: true } },
        },
      }),
    ]);

    const items: WalletTransactionDto[] = rows.map((row) => ({
      id: row.id,
      userId: row.userId,
      type: row.type as WalletTransactionType,
      points: row.points,
      balanceAfter: row.balanceAfter,
      description: row.description,
      relatedQuestionId: row.relatedQuestionId,
      relatedQuestionTitle: row.question?.title ?? null,
      relatedQuestionSlug: row.question?.slug ?? null,
      relatedRedemptionId: row.relatedRedemptionId,
      idempotencyKey: row.idempotencyKey,
      createdAt: row.createdAt.toISOString(),
    }));

    return {
      data: items,
      meta: { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) },
    };
  }

  async getCatalogForUser(userId: string): Promise<RewardCatalogItemDto[]> {
    const [wallet, rewards] = await Promise.all([
      this.ensureWallet(userId),
      this.prisma.rewardCatalog.findMany({
        where: { isActive: true },
        orderBy: [{ pointsRequired: 'asc' }, { title: 'asc' }],
      }),
    ]);

    return rewards.map((r) => {
      const inStock = r.availability === null || r.availability > 0;
      const shortfall = Math.max(0, r.pointsRequired - wallet.availableBalance);
      return {
        id: r.id,
        slug: r.slug,
        title: r.title,
        description: r.description,
        pointsRequired: r.pointsRequired,
        rewardType: r.rewardType,
        availability: r.availability,
        requiresManualApproval: r.requiresManualApproval,
        isActive: r.isActive,
        canRedeem: inStock && shortfall === 0,
        pointsShortfall: shortfall,
      };
    });
  }

  async redeemReward(
    userId: string,
    input: RedeemRewardInput,
  ): Promise<RedemptionRequestDto> {
    const idempotencyKey =
      input.idempotencyKey?.trim() || `redeem:${userId}:${input.rewardId}:${randomUUID()}`;

    return this.prisma.$transaction(
      async (tx) => {
        if (input.idempotencyKey) {
          const existingByKey = await tx.redemptionRequest.findUnique({
            where: { idempotencyKey },
            include: { reward: { select: { title: true } } },
          });
          if (existingByKey) {
            if (existingByKey.userId !== userId) {
              throw new ForbiddenException('Invalid idempotency key');
            }
            return this.toRedemptionDto(existingByKey);
          }
        }

        const reward = await tx.rewardCatalog.findUnique({
          where: { id: input.rewardId },
        });
        if (!reward || !reward.isActive) {
          throw new NotFoundException('Reward item is not available');
        }
        if (reward.availability !== null && reward.availability <= 0) {
          throw new ConflictException('This reward is currently out of stock');
        }

        // Prevent duplicate concurrent active pending requests for the exact same reward
        const activePending = await tx.redemptionRequest.findFirst({
          where: {
            userId,
            rewardId: reward.id,
            status: 'PENDING',
          },
        });
        if (activePending) {
          throw new ConflictException(
            'You already have a pending redemption request for this reward.',
          );
        }

        await this.ensureWallet(userId, tx);

        // Atomic non-negative balance deduction / reservation
        const walletUpdate = reward.requiresManualApproval
          ? await tx.userWallet.updateMany({
              where: {
                userId,
                availableBalance: { gte: reward.pointsRequired },
              },
              data: {
                availableBalance: { decrement: reward.pointsRequired },
                reservedPoints: { increment: reward.pointsRequired },
              },
            })
          : await tx.userWallet.updateMany({
              where: {
                userId,
                availableBalance: { gte: reward.pointsRequired },
              },
              data: {
                availableBalance: { decrement: reward.pointsRequired },
                redeemedPoints: { increment: reward.pointsRequired },
              },
            });

        if (walletUpdate.count === 0) {
          throw new BadRequestException(
            `Insufficient points balance. You need ${reward.pointsRequired} points.`,
          );
        }

        if (reward.availability !== null) {
          const stockUpdate = await tx.rewardCatalog.updateMany({
            where: { id: reward.id, availability: { gte: 1 } },
            data: { availability: { decrement: 1 } },
          });
          if (stockUpdate.count === 0) {
            throw new ConflictException('This reward just ran out of stock.');
          }
        }

        const walletAfter = await tx.userWallet.findUniqueOrThrow({
          where: { userId },
        });

        const status: RedemptionStatus = reward.requiresManualApproval
          ? 'PENDING'
          : 'COMPLETED';

        const redemption = await tx.redemptionRequest.create({
          data: {
            userId,
            rewardId: reward.id,
            pointsReserved: reward.pointsRequired,
            status,
            idempotencyKey,
            ...(status === 'COMPLETED' ? { processedAt: new Date() } : {}),
          },
          include: { reward: { select: { title: true } } },
        });

        await tx.walletTransaction.create({
          data: {
            userId,
            type: reward.requiresManualApproval ? 'REDEMPTION_RESERVE' : 'REDEMPTION',
            points: -reward.pointsRequired,
            balanceAfter: walletAfter.availableBalance,
            description: reward.requiresManualApproval
              ? `Reserved for ${reward.title}`
              : `Redeemed ${reward.title}`,
            relatedRedemptionId: redemption.id,
            idempotencyKey: `tx:${redemption.id}`,
            metadata: { rewardId: reward.id, status },
          },
        });

        return this.toRedemptionDto(redemption);
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  }

  async getUserRedemptions(userId: string): Promise<RedemptionRequestDto[]> {
    const rows = await this.prisma.redemptionRequest.findMany({
      where: { userId },
      orderBy: { requestedAt: 'desc' },
      include: { reward: { select: { title: true } } },
    });
    return rows.map((r) => this.toRedemptionDto(r));
  }

  async getRedemptionById(
    userId: string,
    redemptionId: string,
  ): Promise<RedemptionRequestDto> {
    const row = await this.prisma.redemptionRequest.findUnique({
      where: { id: redemptionId },
      include: { reward: { select: { title: true } } },
    });
    if (!row) throw new NotFoundException('Redemption request not found');
    if (row.userId !== userId) {
      throw new ForbiddenException('You do not have access to this redemption');
    }
    return this.toRedemptionDto(row);
  }

  async cancelRedemptionByUser(
    userId: string,
    redemptionId: string,
  ): Promise<RedemptionRequestDto> {
    return this.transitionRedemption({
      actorUserId: userId,
      expectedOwnerId: userId,
      redemptionId,
      action: 'CANCEL',
      adminNote: 'Cancelled by user',
      writeAuditLog: false,
    });
  }

  async adminProcessRedemption(
    adminUserId: string,
    redemptionId: string,
    input: ProcessRedemptionInput,
  ): Promise<RedemptionRequestDto> {
    return this.transitionRedemption({
      actorUserId: adminUserId,
      expectedOwnerId: null,
      redemptionId,
      action: input.action,
      adminNote: input.adminNote,
      writeAuditLog: true,
    });
  }

  private async transitionRedemption(params: {
    actorUserId: string;
    expectedOwnerId: string | null;
    redemptionId: string;
    action: ProcessRedemptionInput['action'];
    adminNote?: string;
    writeAuditLog: boolean;
  }): Promise<RedemptionRequestDto> {
    return this.prisma.$transaction(
      async (tx) => {
        const reqRow = await tx.redemptionRequest.findUnique({
          where: { id: params.redemptionId },
          include: { reward: { select: { id: true, title: true, availability: true } } },
        });
        if (!reqRow) {
          throw new NotFoundException('Redemption request not found');
        }
        if (params.expectedOwnerId && reqRow.userId !== params.expectedOwnerId) {
          throw new ForbiddenException('You do not own this redemption request');
        }
        if (['COMPLETED', 'REJECTED', 'CANCELLED'].includes(reqRow.status)) {
          throw new ConflictException(
            `Redemption is already finalized with status ${reqRow.status}`,
          );
        }

        let nextStatus: RedemptionStatus = reqRow.status as RedemptionStatus;
        if (params.action === 'APPROVE') {
          if (reqRow.status !== 'PENDING') {
            throw new ConflictException('Only PENDING redemptions can be approved');
          }
          nextStatus = 'APPROVED';
        } else if (params.action === 'COMPLETE') {
          nextStatus = 'COMPLETED';
          await tx.userWallet.updateMany({
            where: {
              userId: reqRow.userId,
              reservedPoints: { gte: reqRow.pointsReserved },
            },
            data: {
              reservedPoints: { decrement: reqRow.pointsReserved },
              redeemedPoints: { increment: reqRow.pointsReserved },
            },
          });
        } else if (params.action === 'REJECT' || params.action === 'CANCEL') {
          nextStatus = params.action === 'REJECT' ? 'REJECTED' : 'CANCELLED';

          const walletRefund = await tx.userWallet.updateMany({
            where: {
              userId: reqRow.userId,
              reservedPoints: { gte: reqRow.pointsReserved },
            },
            data: {
              reservedPoints: { decrement: reqRow.pointsReserved },
              availableBalance: { increment: reqRow.pointsReserved },
            },
          });
          if (walletRefund.count === 0) {
            throw new ConflictException('Reserved balance mismatch during refund');
          }

          if (reqRow.reward.availability !== null) {
            await tx.rewardCatalog.update({
              where: { id: reqRow.reward.id },
              data: { availability: { increment: 1 } },
            });
          }

          const walletAfter = await tx.userWallet.findUniqueOrThrow({
            where: { userId: reqRow.userId },
          });

          await tx.walletTransaction.create({
            data: {
              userId: reqRow.userId,
              type: 'REDEMPTION_REFUND',
              points: reqRow.pointsReserved,
              balanceAfter: walletAfter.availableBalance,
              description: `Refund for ${reqRow.reward.title} (${nextStatus.toLowerCase()})`,
              relatedRedemptionId: reqRow.id,
              idempotencyKey: `refund:${reqRow.id}`,
              metadata: { reason: params.adminNote ?? nextStatus },
            },
          });
        }

        const updated = await tx.redemptionRequest.update({
          where: { id: reqRow.id },
          data: {
            status: nextStatus,
            adminNote: params.adminNote ?? reqRow.adminNote,
            processedByUserId: params.actorUserId,
            processedAt: new Date(),
          },
          include: { reward: { select: { title: true } } },
        });

        if (params.writeAuditLog) {
          await tx.adminAuditLog.create({
            data: {
              actorUserId:
                params.actorUserId === '00000000-0000-0000-0000-000000000000'
                  ? null
                  : params.actorUserId,
              action: `wallet.redemption.${nextStatus.toLowerCase()}`,
              entityType: 'redemption_request',
              entityId: reqRow.id,
              metadata: {
                targetUserId: reqRow.userId,
                rewardId: reqRow.reward.id,
                pointsReserved: reqRow.pointsReserved,
                adminNote: params.adminNote ?? null,
              },
            },
          });
        }

        return this.toRedemptionDto(updated);
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  }

  async adminGetOverview() {
    const [rules, agg, rewards, redemptions, wallets] = await Promise.all([
      this.getRewardRules(),
      this.prisma.userWallet.aggregate({
        _sum: {
          totalEarned: true,
          availableBalance: true,
          redeemedPoints: true,
          reservedPoints: true,
        },
        _count: { _all: true },
      }),
      this.prisma.rewardCatalog.findMany({
        orderBy: [{ pointsRequired: 'asc' }, { createdAt: 'desc' }],
      }),
      this.prisma.redemptionRequest.findMany({
        orderBy: [{ status: 'asc' }, { requestedAt: 'desc' }],
        take: 40,
        include: {
          user: { select: { username: true } },
          reward: { select: { title: true } },
        },
      }),
      this.prisma.userWallet.findMany({
        orderBy: { totalEarned: 'desc' },
        take: 25,
        include: {
          user: { select: { id: true, username: true, email: true, role: true } },
        },
      }),
    ]);

    return {
      totals: {
        walletsCount: agg._count._all,
        totalIssued: agg._sum.totalEarned ?? 0,
        totalAvailable: agg._sum.availableBalance ?? 0,
        totalRedeemed: agg._sum.redeemedPoints ?? 0,
        totalReserved: agg._sum.reservedPoints ?? 0,
      },
      rewardRules: rules,
      rewards: rewards.map((r) => ({
        id: r.id,
        slug: r.slug,
        title: r.title,
        description: r.description,
        pointsRequired: r.pointsRequired,
        rewardType: r.rewardType,
        availability: r.availability,
        requiresManualApproval: r.requiresManualApproval,
        isActive: r.isActive,
      })),
      redemptions: redemptions.map((r) => ({
        ...this.toRedemptionDto(r),
        username: r.user.username,
      })),
      wallets: wallets.map((w) => ({
        userId: w.userId,
        username: w.user.username,
        email: w.user.email,
        totalEarned: w.totalEarned,
        availableBalance: w.availableBalance,
        redeemedPoints: w.redeemedPoints,
        reservedPoints: w.reservedPoints,
        rewardedQuestionsCount: w.rewardedQuestionsCount,
        updatedAt: w.updatedAt.toISOString(),
      })),
    };
  }

  async adminUpdateRewardRules(
    adminUserId: string,
    rules: WalletRewardRulesDto,
  ): Promise<WalletRewardRulesDto> {
    await this.prisma.$transaction(async (tx) => {
      await tx.systemSetting.upsert({
        where: { key: 'wallet.reward_rules' },
        update: { value: rules },
        create: {
          key: 'wallet.reward_rules',
          value: rules,
          description: 'Configurable first-solve permanent wallet points by difficulty',
        },
      });
      await tx.adminAuditLog.create({
        data: {
          actorUserId:
            adminUserId === '00000000-0000-0000-0000-000000000000'
              ? null
              : adminUserId,
          action: 'wallet.rules.updated',
          entityType: 'system_setting',
          entityId: 'wallet.reward_rules',
          metadata: rules,
        },
      });
    });
    return rules;
  }

  async adminUpsertReward(
    adminUserId: string,
    rewardId: string | null,
    input: UpsertRewardCatalogInput,
  ): Promise<RewardCatalogItemDto> {
    const slug =
      input.slug ??
      input.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 80);

    return this.prisma.$transaction(async (tx) => {
      const saved = rewardId
        ? await tx.rewardCatalog.update({
            where: { id: rewardId },
            data: {
              title: input.title,
              description: input.description,
              pointsRequired: input.pointsRequired,
              rewardType: input.rewardType,
              availability: input.availability ?? null,
              requiresManualApproval: input.requiresManualApproval,
              isActive: input.isActive,
            },
          })
        : await tx.rewardCatalog.create({
            data: {
              slug: `${slug}-${randomUUID().slice(0, 6)}`,
              title: input.title,
              description: input.description,
              pointsRequired: input.pointsRequired,
              rewardType: input.rewardType,
              availability: input.availability ?? null,
              requiresManualApproval: input.requiresManualApproval,
              isActive: input.isActive,
            },
          });

      await tx.adminAuditLog.create({
        data: {
          actorUserId:
            adminUserId === '00000000-0000-0000-0000-000000000000'
              ? null
              : adminUserId,
          action: rewardId ? 'wallet.reward.updated' : 'wallet.reward.created',
          entityType: 'reward_catalog',
          entityId: saved.id,
          metadata: {
            title: saved.title,
            pointsRequired: saved.pointsRequired,
            isActive: saved.isActive,
          },
        },
      });

      return {
        id: saved.id,
        slug: saved.slug,
        title: saved.title,
        description: saved.description,
        pointsRequired: saved.pointsRequired,
        rewardType: saved.rewardType,
        availability: saved.availability,
        requiresManualApproval: saved.requiresManualApproval,
        isActive: saved.isActive,
      };
    });
  }

  async adminAdjustWallet(
    adminUserId: string,
    input: AdminAdjustWalletInput,
  ): Promise<WalletTransactionDto> {
    const signedDelta =
      input.type === 'ADMIN_CREDIT'
        ? Math.abs(input.amount)
        : -Math.abs(input.amount);

    return this.prisma.$transaction(
      async (tx) => {
        const targetUser = await tx.user.findUnique({
          where: { id: input.userId },
          select: { id: true, username: true },
        });
        if (!targetUser) {
          throw new NotFoundException('Target user not found');
        }

        await this.ensureWallet(input.userId, tx);

        if (signedDelta < 0) {
          const abs = Math.abs(signedDelta);
          const dec = await tx.userWallet.updateMany({
            where: { userId: input.userId, availableBalance: { gte: abs } },
            data: { availableBalance: { decrement: abs } },
          });
          if (dec.count === 0) {
            throw new BadRequestException(
              'Adjustment would result in a negative available balance.',
            );
          }
        } else {
          await tx.userWallet.update({
            where: { userId: input.userId },
            data: {
              totalEarned: { increment: signedDelta },
              availableBalance: { increment: signedDelta },
            },
          });
        }

        const updatedWallet = await tx.userWallet.findUniqueOrThrow({
          where: { userId: input.userId },
        });

        const txRow = await tx.walletTransaction.create({
          data: {
            userId: input.userId,
            type: input.type,
            points: signedDelta,
            balanceAfter: updatedWallet.availableBalance,
            description: `${input.type.replace('_', ' ')}: ${input.reason}`,
            idempotencyKey: `admin:${adminUserId}:${randomUUID()}`,
            metadata: { adminUserId, reason: input.reason },
          },
        });

        await tx.adminAuditLog.create({
          data: {
            actorUserId:
              adminUserId === '00000000-0000-0000-0000-000000000000'
                ? null
                : adminUserId,
            action: `wallet.${input.type.toLowerCase()}`,
            entityType: 'user_wallet',
            entityId: input.userId,
            metadata: {
              signedDelta,
              reason: input.reason,
              balanceAfter: updatedWallet.availableBalance,
            },
          },
        });

        return {
          id: txRow.id,
          userId: txRow.userId,
          username: targetUser.username,
          type: txRow.type as WalletTransactionType,
          points: txRow.points,
          balanceAfter: txRow.balanceAfter,
          description: txRow.description,
          relatedQuestionId: null,
          relatedQuestionTitle: null,
          relatedQuestionSlug: null,
          relatedRedemptionId: null,
          idempotencyKey: txRow.idempotencyKey,
          createdAt: txRow.createdAt.toISOString(),
        };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  }

  async adminGetTransactions(query: {
    userId?: string;
    type?: string;
    page?: number;
    limit?: number;
  }) {
    const page = Math.max(1, Number(query.page ?? 1));
    const limit = Math.min(50, Math.max(1, Number(query.limit ?? 25)));
    const where: Prisma.WalletTransactionWhereInput = {
      ...(query.userId ? { userId: query.userId } : {}),
      ...(query.type && query.type !== 'ALL' ? { type: query.type } : {}),
    };

    const [total, rows] = await Promise.all([
      this.prisma.walletTransaction.count({ where }),
      this.prisma.walletTransaction.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          user: { select: { username: true } },
          question: { select: { title: true, slug: true } },
        },
      }),
    ]);

    return {
      data: rows.map((row) => ({
        id: row.id,
        userId: row.userId,
        username: row.user.username,
        type: row.type as WalletTransactionType,
        points: row.points,
        balanceAfter: row.balanceAfter,
        description: row.description,
        relatedQuestionId: row.relatedQuestionId,
        relatedQuestionTitle: row.question?.title ?? null,
        relatedQuestionSlug: row.question?.slug ?? null,
        relatedRedemptionId: row.relatedRedemptionId,
        idempotencyKey: row.idempotencyKey,
        createdAt: row.createdAt.toISOString(),
      })),
      meta: { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) },
    };
  }

  private toRedemptionDto(row: {
    id: string;
    userId: string;
    rewardId: string;
    pointsReserved: number;
    status: string;
    adminNote: string | null;
    requestedAt: Date;
    processedAt: Date | null;
    reward: { title: string };
  }): RedemptionRequestDto {
    return {
      id: row.id,
      userId: row.userId,
      rewardId: row.rewardId,
      rewardTitle: row.reward.title,
      pointsReserved: row.pointsReserved,
      status: row.status as RedemptionStatus,
      adminNote: row.adminNote,
      requestedAt: row.requestedAt.toISOString(),
      processedAt: row.processedAt ? row.processedAt.toISOString() : null,
    };
  }
}
