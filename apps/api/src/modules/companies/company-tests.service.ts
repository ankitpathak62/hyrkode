import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { CompanyTestAttemptDto, TestAttemptQuestion } from '@hyrkode/shared';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';

@Injectable()
export class CompanyTestsService {
  constructor(private readonly prisma: PrismaService) {}

  async listMockTests() {
    const rows = await this.prisma.mockTest.findMany({
      where: { isPublished: true },
      include: { company: true },
      orderBy: [{ createdAt: 'asc' }],
    });

    return rows.map((test) => ({
      id: test.id,
      slug: test.slug,
      title: test.title,
      description: test.description,
      companySlug: test.company?.slug ?? null,
      companyName: test.company?.name ?? null,
      companyLogoUrl: test.company?.logoUrl ?? null,
      durationMinutes: test.durationMinutes,
      totalQuestions: test.totalQuestions,
      totalMarks: test.totalMarks,
      negativeMarking: test.negativeMarking,
      difficulty: test.difficulty,
      sections: test.sections ?? [],
    }));
  }

  async getMockTestPreview(slug: string) {
    const test = await this.prisma.mockTest.findFirst({
      where: { slug, isPublished: true },
      include: { company: true },
    });
    if (!test) {
      throw new NotFoundException(`Mock test "${slug}" not found`);
    }
    return {
      id: test.id,
      slug: test.slug,
      title: test.title,
      description: test.description,
      instructions:
        test.instructions ??
        'This assessment uses a server-authoritative timer. Your answers autosave automatically and submit when time expires.',
      companySlug: test.company?.slug ?? null,
      companyName: test.company?.name ?? null,
      companyLogoUrl: test.company?.logoUrl ?? null,
      durationMinutes: test.durationMinutes,
      totalQuestions: test.totalQuestions,
      totalMarks: test.totalMarks,
      negativeMarking: test.negativeMarking,
      difficulty: test.difficulty,
      sections: test.sections ?? [],
    };
  }

  async startTestAttempt(
    slug: string,
    learnerKey: string,
  ): Promise<CompanyTestAttemptDto> {
    const test = await this.prisma.mockTest.findFirst({
      where: { slug, isPublished: true },
      include: { company: true },
    });
    if (!test) {
      throw new NotFoundException(`Mock test "${slug}" not found`);
    }

    // Pull verified company questions (or general verified MCQ/Coding questions) for the snapshot
    const candidates = await this.prisma.question.findMany({
      where: {
        verificationStatus: 'VERIFIED',
        ...(test.company?.slug
          ? { companySlugs: { has: test.company.slug } }
          : {}),
      },
      take: Math.max(3, Math.min(20, test.totalQuestions)),
      orderBy: { solveCount: 'desc' },
    });

    const fallbackPool =
      candidates.length > 0
        ? candidates
        : await this.prisma.question.findMany({
            where: { verificationStatus: 'VERIFIED' },
            take: 5,
          });

    const marksPerQ = fallbackPool.length
      ? Math.max(1, Math.round(test.totalMarks / fallbackPool.length))
      : 5;

    const snapshot: TestAttemptQuestion[] = fallbackPool.map((q) => ({
      id: q.id,
      slug: q.slug,
      title: q.title,
      statement: q.statement,
      format: q.format,
      options: (q.options as Array<{ id: string; text: string }> | null) ?? null,
      marks: marksPerQ,
    }));

    const startedAt = new Date();
    const expiresAt = new Date(
      startedAt.getTime() + test.durationMinutes * 60 * 1000,
    );

    const attempt = await this.prisma.companyTestAttempt.create({
      data: {
        learnerKey,
        mockTestId: test.id,
        status: 'IN_PROGRESS',
        startedAt,
        expiresAt,
        answers: {},
        questionsSnapshot: snapshot as unknown as object,
        maxScore: snapshot.reduce((sum, q) => sum + q.marks, 0),
      },
    });

    return {
      attemptId: attempt.id,
      mockTestId: test.id,
      mockTestSlug: test.slug,
      mockTestTitle: test.title,
      companySlug: test.company?.slug ?? null,
      companyName: test.company?.name ?? null,
      instructions: test.instructions,
      status: 'IN_PROGRESS',
      startedAt: startedAt.toISOString(),
      expiresAt: expiresAt.toISOString(),
      remainingSeconds: Math.max(
        0,
        Math.floor((expiresAt.getTime() - Date.now()) / 1000),
      ),
      answers: {},
      questions: snapshot,
      score: null,
      maxScore: attempt.maxScore,
    };
  }

  private async gradeAndFinalize(
    attemptId: string,
    finalStatus: 'SUBMITTED' | 'EXPIRED',
  ) {
    const attempt = await this.prisma.companyTestAttempt.findUnique({
      where: { id: attemptId },
      include: { mockTest: { include: { company: true } } },
    });
    if (!attempt) {
      throw new NotFoundException('Test attempt not found');
    }

    if (attempt.status !== 'IN_PROGRESS') {
      return attempt;
    }

    const snapshot = attempt.questionsSnapshot as unknown as TestAttemptQuestion[];
    const answers = (attempt.answers as Record<string, string> | null) ?? {};

    const dbQuestions = await this.prisma.question.findMany({
      where: { id: { in: snapshot.map((s) => s.id) } },
      select: { id: true, correctAnswer: true, format: true },
    });
    const answerKeyMap = new Map(dbQuestions.map((q) => [q.id, q]));

    let score = 0;
    for (const q of snapshot) {
      const userAns = answers[q.id];
      if (!userAns) continue;
      const dbQ = answerKeyMap.get(q.id);
      if (!dbQ) continue;
      if (dbQ.correctAnswer !== null) {
        if (userAns.trim() === String(dbQ.correctAnswer).trim()) {
          score += q.marks;
        } else if (attempt.mockTest.negativeMarking > 0) {
          score = Math.max(0, score - attempt.mockTest.negativeMarking);
        }
      } else if (userAns.trim().length >= 10) {
        // Coding/SQL/Interview draft recorded
        score += q.marks;
      }
    }

    return this.prisma.companyTestAttempt.update({
      where: { id: attempt.id },
      data: {
        status: finalStatus,
        submittedAt: new Date(),
        score,
      },
      include: { mockTest: { include: { company: true } } },
    });
  }

  async getAttempt(
    attemptId: string,
    learnerKey: string,
  ): Promise<CompanyTestAttemptDto> {
    let attempt = await this.prisma.companyTestAttempt.findUnique({
      where: { id: attemptId },
      include: { mockTest: { include: { company: true } } },
    });
    if (!attempt) {
      throw new NotFoundException('Test attempt not found');
    }
    if (attempt.learnerKey !== learnerKey) {
      throw new ForbiddenException('You do not have access to this test attempt');
    }

    if (
      attempt.status === 'IN_PROGRESS' &&
      Date.now() > attempt.expiresAt.getTime()
    ) {
      attempt = await this.gradeAndFinalize(attempt.id, 'EXPIRED');
    }

    const remainingSeconds =
      attempt.status === 'IN_PROGRESS'
        ? Math.max(0, Math.floor((attempt.expiresAt.getTime() - Date.now()) / 1000))
        : 0;

    return {
      attemptId: attempt.id,
      mockTestId: attempt.mockTestId,
      mockTestSlug: attempt.mockTest.slug,
      mockTestTitle: attempt.mockTest.title,
      companySlug: attempt.mockTest.company?.slug ?? null,
      companyName: attempt.mockTest.company?.name ?? null,
      instructions: attempt.mockTest.instructions,
      status: attempt.status as CompanyTestAttemptDto['status'],
      startedAt: attempt.startedAt.toISOString(),
      expiresAt: attempt.expiresAt.toISOString(),
      remainingSeconds,
      answers: (attempt.answers as Record<string, string>) ?? {},
      questions: attempt.questionsSnapshot as unknown as TestAttemptQuestion[],
      score: attempt.score,
      maxScore: attempt.maxScore,
    };
  }

  async autosaveAnswers(
    attemptId: string,
    learnerKey: string,
    answers: Record<string, string>,
  ) {
    const attempt = await this.prisma.companyTestAttempt.findUnique({
      where: { id: attemptId },
    });
    if (!attempt) {
      throw new NotFoundException('Test attempt not found');
    }
    if (attempt.learnerKey !== learnerKey) {
      throw new ForbiddenException('You do not have access to this test attempt');
    }
    if (attempt.status !== 'IN_PROGRESS') {
      throw new BadRequestException('Test attempt is already finalized');
    }
    if (Date.now() > attempt.expiresAt.getTime()) {
      await this.gradeAndFinalize(attempt.id, 'EXPIRED');
      throw new BadRequestException('Server timer expired; attempt was auto-submitted');
    }

    const merged = {
      ...((attempt.answers as Record<string, string>) ?? {}),
      ...answers,
    };

    await this.prisma.companyTestAttempt.update({
      where: { id: attempt.id },
      data: { answers: merged },
    });

    return {
      saved: true,
      remainingSeconds: Math.max(
        0,
        Math.floor((attempt.expiresAt.getTime() - Date.now()) / 1000),
      ),
    };
  }

  async submitAttempt(
    attemptId: string,
    learnerKey: string,
    answers?: Record<string, string>,
  ): Promise<CompanyTestAttemptDto> {
    const attempt = await this.prisma.companyTestAttempt.findUnique({
      where: { id: attemptId },
    });
    if (!attempt) {
      throw new NotFoundException('Test attempt not found');
    }
    if (attempt.learnerKey !== learnerKey) {
      throw new ForbiddenException('You do not have access to this test attempt');
    }

    if (attempt.status === 'IN_PROGRESS' && answers) {
      const merged = {
        ...((attempt.answers as Record<string, string>) ?? {}),
        ...answers,
      };
      await this.prisma.companyTestAttempt.update({
        where: { id: attempt.id },
        data: { answers: merged },
      });
    }

    const finalStatus =
      Date.now() > attempt.expiresAt.getTime() ? 'EXPIRED' : 'SUBMITTED';
    await this.gradeAndFinalize(attempt.id, finalStatus);

    return this.getAttempt(attemptId, learnerKey);
  }
}
