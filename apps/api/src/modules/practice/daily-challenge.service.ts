import { Injectable, Optional } from '@nestjs/common';
import { QuestionFormat } from '@hyrkode/shared';
import { randomInt } from 'crypto';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { WalletService } from '../wallet/wallet.service';

export interface AssignedDailyChallenge {
  id: string;
  dateKey: string;
  questionId: string;
  cycle: number;
}

export interface DailyChallengeCompletionResult {
  completedToday: boolean;
  newlyCompleted: boolean;
  dateKey: string;
  streakCount: number;
  coinsAwarded: number;
}

function isPrismaUniqueError(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: string }).code === 'P2002'
  );
}

@Injectable()
export class DailyChallengeService {
  constructor(
    private readonly prisma: PrismaService,
    @Optional() private readonly walletService?: WalletService,
  ) {}

  getUtcDateKey(date = new Date()): string {
    return date.toISOString().slice(0, 10);
  }

  computeStreak(
    dateKeys: Iterable<string>,
    todayKey = this.getUtcDateKey(),
  ): number {
    const set = new Set(dateKeys);
    if (set.size === 0) return 0;

    let streak = 0;
    const cursor = new Date(`${todayKey}T00:00:00.000Z`);
    for (let i = 0; i <= set.size; i++) {
      const key = cursor.toISOString().slice(0, 10);
      if (set.has(key)) {
        streak += 1;
        cursor.setUTCDate(cursor.getUTCDate() - 1);
      } else if (i === 0) {
        cursor.setUTCDate(cursor.getUTCDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  }

  /**
   * Returns the global Problem of the Day for the given UTC dateKey,
   * randomly selecting an unpicked verified CODING question without repeats
   * until every verified CODING question has appeared once in the current cycle.
   */
  async getOrAssignDailyChallenge(
    dateKey = this.getUtcDateKey(),
  ): Promise<AssignedDailyChallenge | null> {
    if (!this.prisma.dailyChallenge) {
      return null;
    }

    const existing = await this.prisma.dailyChallenge.findUnique({
      where: { dateKey },
      select: {
        id: true,
        dateKey: true,
        questionId: true,
        cycle: true,
        question: { select: { verificationStatus: true, format: true } },
      },
    });

    if (
      existing &&
      existing.question.verificationStatus === 'VERIFIED' &&
      existing.question.format === QuestionFormat.CODING
    ) {
      return {
        id: existing.id,
        dateKey: existing.dateKey,
        questionId: existing.questionId,
        cycle: existing.cycle,
      };
    }

    try {
      return await this.prisma.$transaction(async (tx) => {
        const recheck = await tx.dailyChallenge.findUnique({
          where: { dateKey },
          select: {
            id: true,
            dateKey: true,
            questionId: true,
            cycle: true,
            question: { select: { verificationStatus: true, format: true } },
          },
        });
        if (
          recheck &&
          recheck.question.verificationStatus === 'VERIFIED' &&
          recheck.question.format === QuestionFormat.CODING
        ) {
          return {
            id: recheck.id,
            dateKey: recheck.dateKey,
            questionId: recheck.questionId,
            cycle: recheck.cycle,
          };
        }
        if (recheck) {
          await tx.dailyChallenge.delete({ where: { id: recheck.id } });
        }

        const allCoding = await tx.question.findMany({
          where: {
            verificationStatus: 'VERIFIED',
            format: QuestionFormat.CODING,
          },
          select: { id: true },
          orderBy: { id: 'asc' },
        });
        if (allCoding.length === 0) {
          return null;
        }

        const latest = await tx.dailyChallenge.findFirst({
          orderBy: [{ cycle: 'desc' }, { dateKey: 'desc' }],
          select: { cycle: true },
        });
        let cycle = latest?.cycle ?? 1;

        const pickedInCycle = await tx.dailyChallenge.findMany({
          where: { cycle },
          select: { questionId: true },
        });
        const pickedSet = new Set(pickedInCycle.map((p) => p.questionId));
        let candidates = allCoding.filter((q) => !pickedSet.has(q.id));

        if (candidates.length === 0) {
          cycle += 1;
          const previousChallenge = await tx.dailyChallenge.findFirst({
            where: { dateKey: { lt: dateKey } },
            orderBy: { dateKey: 'desc' },
            select: { questionId: true },
          });
          candidates =
            allCoding.length > 1 && previousChallenge
              ? allCoding.filter((q) => q.id !== previousChallenge.questionId)
              : allCoding;
        }

        const chosen = candidates[randomInt(0, candidates.length)]!;
        const created = await tx.dailyChallenge.create({
          data: { dateKey, questionId: chosen.id, cycle },
          select: { id: true, dateKey: true, questionId: true, cycle: true },
        });

        if (dateKey === this.getUtcDateKey()) {
          await tx.question.updateMany({
            where: { isDailyChallenge: true, id: { not: chosen.id } },
            data: { isDailyChallenge: false },
          });
          await tx.question.update({
            where: { id: chosen.id },
            data: { isDailyChallenge: true },
          });
        }

        return created;
      });
    } catch (err) {
      if (isPrismaUniqueError(err)) {
        return this.prisma.dailyChallenge.findUnique({
          where: { dateKey },
          select: { id: true, dateKey: true, questionId: true, cycle: true },
        });
      }
      throw err;
    }
  }

  async getCompletionState(
    learnerKey: string,
    dateKey = this.getUtcDateKey(),
  ): Promise<{
    solvedToday: boolean;
    potdSolvedDays: string[];
    currentStreak: number;
  }> {
    if (!this.prisma.dailyChallengeCompletion) {
      return { solvedToday: false, potdSolvedDays: [], currentStreak: 0 };
    }

    const rows = await this.prisma.dailyChallengeCompletion.findMany({
      where: { learnerKey },
      select: { dateKey: true },
      orderBy: { dateKey: 'asc' },
    });
    const potdSolvedDays = rows.map((r) => r.dateKey);
    return {
      solvedToday: potdSolvedDays.includes(dateKey),
      potdSolvedDays,
      currentStreak: this.computeStreak(potdSolvedDays, dateKey),
    };
  }

  async recordCompletion(params: {
    learnerKey: string;
    userId?: string | null;
    questionId: string;
    submissionId?: string | null;
    dateKey?: string;
  }): Promise<DailyChallengeCompletionResult> {
    const todayKey = params.dateKey ?? this.getUtcDateKey();
    if (!this.prisma.dailyChallengeCompletion) {
      return {
        completedToday: false,
        newlyCompleted: false,
        dateKey: todayKey,
        streakCount: 0,
        coinsAwarded: 0,
      };
    }

    const potd = await this.getOrAssignDailyChallenge(todayKey);
    if (!potd || potd.questionId !== params.questionId) {
      return {
        completedToday: false,
        newlyCompleted: false,
        dateKey: todayKey,
        streakCount: 0,
        coinsAwarded: 0,
      };
    }

    const existing = await this.prisma.dailyChallengeCompletion.findUnique({
      where: {
        learnerKey_dateKey: {
          learnerKey: params.learnerKey,
          dateKey: todayKey,
        },
      },
      select: { id: true, streakCount: true },
    });
    if (existing) {
      return {
        completedToday: true,
        newlyCompleted: false,
        dateKey: todayKey,
        streakCount: existing.streakCount,
        coinsAwarded: 0,
      };
    }

    const priorRows = await this.prisma.dailyChallengeCompletion.findMany({
      where: { learnerKey: params.learnerKey },
      select: { dateKey: true },
    });
    const streakCount = this.computeStreak(
      [...priorRows.map((r) => r.dateKey), todayKey],
      todayKey,
    );

    let createdId: string;
    try {
      const created = await this.prisma.dailyChallengeCompletion.create({
        data: {
          learnerKey: params.learnerKey,
          dateKey: todayKey,
          questionId: params.questionId,
          submissionId: params.submissionId ?? null,
          streakCount,
          coinsAwarded: 0,
        },
        select: { id: true },
      });
      createdId = created.id;
    } catch (err) {
      if (isPrismaUniqueError(err)) {
        const winner = await this.prisma.dailyChallengeCompletion.findUnique({
          where: {
            learnerKey_dateKey: {
              learnerKey: params.learnerKey,
              dateKey: todayKey,
            },
          },
          select: { streakCount: true },
        });
        return {
          completedToday: true,
          newlyCompleted: false,
          dateKey: todayKey,
          streakCount: winner?.streakCount ?? streakCount,
          coinsAwarded: 0,
        };
      }
      throw err;
    }

    let coinsAwarded = 0;
    if (params.userId && this.walletService) {
      const question = await this.prisma.question.findUnique({
        where: { id: params.questionId },
        select: { title: true },
      });
      const bonus = await this.walletService.awardDailyChallengeBonus({
        userId: params.userId,
        questionId: params.questionId,
        questionTitle: question?.title ?? 'Problem of the Day',
        dateKey: todayKey,
      });
      coinsAwarded = bonus.coinsAwarded;
      if (coinsAwarded > 0) {
        await this.prisma.dailyChallengeCompletion.update({
          where: { id: createdId },
          data: { coinsAwarded },
        });
      }
    }

    return {
      completedToday: true,
      newlyCompleted: true,
      dateKey: todayKey,
      streakCount,
      coinsAwarded,
    };
  }
}
