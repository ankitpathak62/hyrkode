import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import {
  DifficultyLevel,
  PRACTICE_CATEGORY_DEFINITIONS,
  QuestionFormat,
  type PracticeCategoryCount,
  type PracticeProgressSummary,
  type PracticeQuestionDetail,
  type PracticeQuestionItem,
  type PracticeSort,
  type PracticeStatus,
  type ProblemExecutionMode,
  type SubmitPracticeAttemptInput,
  type SubmitPracticeAttemptResult,
} from '@hyrkode/shared';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { XpLedgerService } from '../leaderboard/xp-ledger.service';

export interface PracticeQueryParams {
  category?: string;
  q?: string;
  difficulty?: string;
  topics?: string;
  types?: string;
  companies?: string;
  status?: string;
  sort?: PracticeSort;
  page?: number;
  limit?: number;
}

@Injectable()
export class PracticeService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly xpLedger?: XpLedgerService,
  ) {}

  private parseCsv(raw?: string): string[] {
    if (!raw) return [];
    return raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }

  private async getLearnerState(learnerKey: string) {
    const [bookmarks, attempts] = await Promise.all([
      this.prisma.questionBookmark.findMany({
        where: { learnerKey },
        select: { questionId: true },
      }),
      this.prisma.practiceAttempt.findMany({
        where: { learnerKey },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    const bookmarkedSet = new Set(bookmarks.map((b) => b.questionId));
    const statusByQuestion = new Map<string, PracticeStatus>();

    for (const attempt of attempts) {
      const prev = statusByQuestion.get(attempt.questionId);
      if (attempt.status === 'SOLVED' || attempt.isCorrect) {
        statusByQuestion.set(attempt.questionId, 'SOLVED');
      } else if (prev !== 'SOLVED') {
        statusByQuestion.set(attempt.questionId, 'ATTEMPTED');
      }
    }

    return { bookmarkedSet, statusByQuestion, attempts };
  }

  private mapQuestionItem(
    row: {
      id: string;
      slug: string;
      title: string;
      shortPreview: string | null;
      format: string;
      difficulty: string;
      categorySlug: string;
      tags: string[];
      companySlugs: string[];
      acceptanceRate: number;
      solveCount: number;
      timeEstimateSec: number;
      isDailyChallenge: boolean;
      topic: { slug: string; name: string };
    },
    bookmarkedSet: Set<string>,
    statusByQuestion: Map<string, PracticeStatus>,
  ): PracticeQuestionItem {
    return {
      id: row.id,
      slug: row.slug,
      title: row.title,
      shortPreview: row.shortPreview,
      format: row.format as QuestionFormat,
      difficulty: row.difficulty as DifficultyLevel,
      categorySlug: row.categorySlug,
      topicSlug: row.topic.slug,
      topicName: row.topic.name,
      tags: row.tags,
      companySlugs: row.companySlugs,
      acceptanceRate: row.acceptanceRate,
      solveCount: row.solveCount,
      timeEstimateSec: row.timeEstimateSec,
      isDailyChallenge: row.isDailyChallenge,
      userStatus: statusByQuestion.get(row.id) ?? 'UNSOLVED',
      isBookmarked: bookmarkedSet.has(row.id),
    };
  }

  async getCategories(): Promise<PracticeCategoryCount[]> {
    const grouped = await this.prisma.question.groupBy({
      by: ['categorySlug'],
      where: { verificationStatus: 'VERIFIED' },
      _count: { _all: true },
    });

    const counts = new Map(grouped.map((g) => [g.categorySlug, g._count._all]));
    const total = grouped.reduce((acc, g) => acc + g._count._all, 0);

    return PRACTICE_CATEGORY_DEFINITIONS.map((cat) => ({
      slug: cat.slug,
      label: cat.label,
      count: cat.slug === 'all' ? total : (counts.get(cat.slug) ?? 0),
    }));
  }

  async getFilters() {
    const select = { name: true, slug: true };
    const [topics, companies] = await Promise.all([
      this.prisma.topic.findMany({ where: { isActive: true }, select, orderBy: { name: 'asc' } }),
      this.prisma.company.findMany({ where: { isPublished: true }, select, orderBy: { name: 'asc' } }),
    ]);
    return { topics, companies };
  }

  async listQuestions(learnerKey: string, query: PracticeQueryParams) {
    const page = Math.max(1, Number(query.page ?? 1));
    const limit = Math.min(50, Math.max(1, Number(query.limit ?? 8)));
    const difficulties = this.parseCsv(query.difficulty) as DifficultyLevel[];
    const topics = this.parseCsv(query.topics);
    const types = this.parseCsv(query.types) as QuestionFormat[];
    const companies = this.parseCsv(query.companies);
    const statuses = this.parseCsv(query.status);
    const search = query.q?.trim().toLowerCase() ?? '';

    const [{ bookmarkedSet, statusByQuestion }, allRows] = await Promise.all([
      this.getLearnerState(learnerKey),
      this.prisma.question.findMany({
        where: {
          verificationStatus: 'VERIFIED',
          ...(query.category && query.category !== 'all'
            ? { categorySlug: query.category }
            : {}),
          ...(difficulties.length ? { difficulty: { in: difficulties } } : {}),
          ...(topics.length ? { OR: [
            { topic: { slug: { in: topics } } },
            { topics: { some: { topic: { slug: { in: topics } } } } },
          ] } : {}),
          ...(types.length ? { format: { in: types } } : {}),
          ...(companies.length ? { companySlugs: { hasSome: companies } } : {}),
        },
        orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
        include: { topic: true },
      }),
    ]);

    let items = allRows.map((row) =>
      this.mapQuestionItem(row, bookmarkedSet, statusByQuestion),
    );

    if (search) {
      items = items.filter(
        (item) =>
          item.title.toLowerCase().includes(search) ||
          (item.shortPreview ?? '').toLowerCase().includes(search) ||
          item.topicName.toLowerCase().includes(search) ||
          item.tags.some((t) => t.toLowerCase().includes(search)) ||
          item.companySlugs.some((c) => c.toLowerCase().includes(search)),
      );
    }

    if (statuses.length) {
      items = items.filter((item) => {
        if (statuses.includes('BOOKMARKED') && item.isBookmarked) return true;
        return statuses.includes(item.userStatus);
      });
    }

    const difficultyOrder: Record<DifficultyLevel, number> = {
      BEGINNER: 1,
      INTERMEDIATE: 2,
      ADVANCED: 3,
    };

    const sort = query.sort ?? 'recommended';
    items.sort((a, b) => {
      if (sort === 'most_solved') return b.solveCount - a.solveCount;
      if (sort === 'difficulty') {
        return difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty];
      }
      if (sort === 'newest') return 0;
      // recommended: unsolved first, then daily challenge, then solveCount
      const aSolved = a.userStatus === 'SOLVED' ? 1 : 0;
      const bSolved = b.userStatus === 'SOLVED' ? 1 : 0;
      if (aSolved !== bSolved) return aSolved - bSolved;
      if (a.isDailyChallenge !== b.isDailyChallenge) {
        return a.isDailyChallenge ? -1 : 1;
      }
      return b.solveCount - a.solveCount;
    });

    const totalFiltered = items.length;
    const totalPages = Math.max(1, Math.ceil(totalFiltered / limit));
    const offset = (page - 1) * limit;
    const paginated = items.slice(offset, offset + limit);

    const totalQuestions = await this.prisma.question.count({
      where: { verificationStatus: 'VERIFIED' },
    });
    const solvedQuestions = statusByQuestion.size
      ? Array.from(statusByQuestion.values()).filter((s) => s === 'SOLVED').length
      : 0;

    return {
      data: paginated,
      meta: {
        page,
        limit,
        total: totalFiltered,
        totalPages,
        summary: {
          totalQuestions,
          solvedQuestions,
          availableQuestions: totalFiltered,
        },
      },
    };
  }

  async getProgress(learnerKey: string): Promise<PracticeProgressSummary> {
    const [{ bookmarkedSet, statusByQuestion, attempts }, rows] = await Promise.all([
      this.getLearnerState(learnerKey),
      this.prisma.question.findMany({
        where: { verificationStatus: 'VERIFIED' },
        include: { topic: true },
        orderBy: { solveCount: 'desc' },
      }),
    ]);

    const items = rows.map((row) =>
      this.mapQuestionItem(row, bookmarkedSet, statusByQuestion),
    );

    const solvedCount = items.filter((i) => i.userStatus === 'SOLVED').length;
    const attemptedCount = items.filter((i) => i.userStatus === 'ATTEMPTED').length;

    const totalAttempts = attempts.length;
    const correctAttempts = attempts.filter((a) => a.isCorrect).length;
    const overallAccuracy = totalAttempts
      ? Math.round((correctAttempts / totalAttempts) * 100)
      : 0;

    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const weeklySolvedQuestionIds = new Set(
      attempts
        .filter((a) => a.isCorrect && a.createdAt.getTime() >= sevenDaysAgo)
        .map((a) => a.questionId),
    );

    // Consecutive UTC day streak from verified correct attempts
    const solvedDayKeys = new Set(
      attempts
        .filter((a) => a.isCorrect)
        .map((a) => a.createdAt.toISOString().slice(0, 10)),
    );
    let dailyStreak = 0;
    const cursor = new Date();
    for (let i = 0; i < 30; i++) {
      const key = cursor.toISOString().slice(0, 10);
      if (solvedDayKeys.has(key)) {
        dailyStreak += 1;
        cursor.setUTCDate(cursor.getUTCDate() - 1);
      } else if (i === 0) {
        cursor.setUTCDate(cursor.getUTCDate() - 1);
      } else {
        break;
      }
    }

    const byDifficulty = {
      beginner: {
        solved: items.filter((i) => i.difficulty === 'BEGINNER' && i.userStatus === 'SOLVED').length,
        total: items.filter((i) => i.difficulty === 'BEGINNER').length,
      },
      intermediate: {
        solved: items.filter((i) => i.difficulty === 'INTERMEDIATE' && i.userStatus === 'SOLVED').length,
        total: items.filter((i) => i.difficulty === 'INTERMEDIATE').length,
      },
      advanced: {
        solved: items.filter((i) => i.difficulty === 'ADVANCED' && i.userStatus === 'SOLVED').length,
        total: items.filter((i) => i.difficulty === 'ADVANCED').length,
      },
    };

    const dailyChallenge = items.find((i) => i.isDailyChallenge) ?? items[0] ?? null;

    // Recommend unsolved beginner/intermediate questions from topics not yet solved
    const solvedTopics = new Set(
      items.filter((i) => i.userStatus === 'SOLVED').map((i) => i.topicSlug),
    );
    const recommended = items
      .filter((i) => i.userStatus !== 'SOLVED')
      .sort((a, b) => {
        const aWeak = solvedTopics.has(a.topicSlug) ? 1 : 0;
        const bWeak = solvedTopics.has(b.topicSlug) ? 1 : 0;
        return aWeak - bWeak || b.acceptanceRate - a.acceptanceRate;
      })
      .slice(0, 3);

    return {
      dailyStreak,
      solvedCount,
      attemptedCount,
      totalQuestions: items.length,
      weeklyGoalTarget: 10,
      weeklySolvedCount: weeklySolvedQuestionIds.size,
      overallAccuracy,
      byDifficulty,
      dailyChallenge,
      recommended,
    };
  }

  async getQuestionDetail(
    learnerKey: string,
    slug: string,
  ): Promise<PracticeQuestionDetail> {
    const [{ bookmarkedSet, statusByQuestion, attempts }, row] = await Promise.all([
      this.getLearnerState(learnerKey),
      this.prisma.question.findFirst({
        where: { slug, verificationStatus: 'VERIFIED' },
        include: {
          topic: true,
          topics: { select: { topic: { select: { name: true, slug: true } } } },
          companies: { select: { company: { select: { name: true, slug: true } } } },
        },
      }),
    ]);

    if (!row) {
      throw new NotFoundException(`Question "${slug}" not found`);
    }

    const item = this.mapQuestionItem(row, bookmarkedSet, statusByQuestion);
    const lastAttempt = attempts.find((a) => a.questionId === row.id) ?? null;

    return {
      ...item,
      sourceName: row.sourceName,
      topics: [{ name: row.topic.name, slug: row.topic.slug },
        ...(row.topics ?? []).map(entry => entry.topic).filter(topic => topic.slug !== row.topic.slug)],
      companies: (row.companies ?? []).map(entry => entry.company),
      statement: row.statement,
      options: (row.options as Array<{ id: string; text: string }> | null) ?? null,
      starterCode: (row.starterCode as Record<string, string> | null) ?? null,
      // Strict separation: ONLY public non-hidden sample cases are returned; hidden CodeTestCase rows stay private.
      sampleCases:
        (row.sampleCases as Array<{ input: string; output: string; explanation?: string }> | null) ??
        null,
      executionMode:
        ((row as { executionMode?: string }).executionMode as ProblemExecutionMode) ??
        'STDIN_STDOUT',
      codeSnippet: row.codeSnippet ?? null,
      inputFormat: row.inputFormat ?? null,
      outputFormat: row.outputFormat ?? null,
      constraintsText: row.constraintsText ?? null,
      sqlDialect: row.sqlDialect ?? null,
      sqlSchema: row.sqlSchema ?? null,
      imageUrl: row.imageUrl ?? null,
      lastAttempt: lastAttempt
        ? {
            isCorrect: lastAttempt.isCorrect,
            status: lastAttempt.status,
            selectedAnswer: lastAttempt.selectedAnswer,
            submittedCode: lastAttempt.submittedCode,
            language: lastAttempt.language,
            createdAt: lastAttempt.createdAt.toISOString(),
          }
        : null,
      // Only reveal explanation after learner has attempted or solved
      explanation: lastAttempt ? row.explanation : null,
    };
  }

  async toggleBookmark(learnerKey: string, slug: string) {
    const question = await this.prisma.question.findFirst({
      where: { slug, verificationStatus: 'VERIFIED' },
      select: { id: true },
    });
    if (!question) {
      throw new NotFoundException(`Question "${slug}" not found`);
    }

    const existing = await this.prisma.questionBookmark.findUnique({
      where: {
        learnerKey_questionId: {
          learnerKey,
          questionId: question.id,
        },
      },
    });

    if (existing) {
      await this.prisma.questionBookmark.delete({ where: { id: existing.id } });
      return { isBookmarked: false };
    }

    await this.prisma.questionBookmark.create({
      data: { learnerKey, questionId: question.id },
    });
    return { isBookmarked: true };
  }

  async submitAttempt(
    learnerKey: string,
    slug: string,
    input: SubmitPracticeAttemptInput,
    authenticatedUserId?: string | null,
  ): Promise<SubmitPracticeAttemptResult> {
    const question = await this.prisma.question.findFirst({
      where: { slug, verificationStatus: 'VERIFIED' },
    });
    if (!question) {
      throw new NotFoundException(`Question "${slug}" not found`);
    }

    const isChoiceQuestion =
      question.format === QuestionFormat.MCQ ||
      question.format === QuestionFormat.OUTPUT_PREDICTION ||
      question.format === QuestionFormat.DEBUGGING ||
      question.format === QuestionFormat.TRUE_FALSE ||
      question.format === QuestionFormat.APTITUDE ||
      question.format === QuestionFormat.LOGICAL_REASONING ||
      question.format === QuestionFormat.VERBAL_ABILITY;

    let isCorrect = false;
    let feedback = '';

    if (question.format === QuestionFormat.MSQ) {
      if (!input.selectedAnswer) {
        throw new BadRequestException('Please select one or more options.');
      }
      const chosen = input.selectedAnswer
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .sort();
      const rawExpected = Array.isArray(question.correctAnswer)
        ? question.correctAnswer.map((s) => String(s).trim())
        : String(question.correctAnswer ?? '')
            .split(',')
            .map((s) => s.trim());
      const expected = rawExpected.filter(Boolean).sort();
      isCorrect =
        expected.length > 0 &&
        chosen.length === expected.length &&
        chosen.every((v, i) => v === expected[i]);
      feedback = isCorrect
        ? 'All selected answers match! Explanation unlocked below.'
        : 'Selection does not match all required answers. Review the explanation below.';
    } else if (question.format === QuestionFormat.FILL_BLANK) {
      if (!input.selectedAnswer || !input.selectedAnswer.trim()) {
        throw new BadRequestException('Please enter your answer.');
      }
      const normalizedInput = input.selectedAnswer.trim().toLowerCase();
      const rawExpected = question.correctAnswer;
      const acceptedAnswers = Array.isArray(rawExpected)
        ? rawExpected.map((v) => String(v).trim().toLowerCase())
        : typeof rawExpected === 'object' && rawExpected !== null
          ? [
              String((rawExpected as { primary?: unknown }).primary ?? ''),
              ...(((rawExpected as { alternatives?: unknown[] }).alternatives ?? []).map(
                String,
              )),
            ]
              .map((v) => v.trim().toLowerCase())
              .filter(Boolean)
          : [String(rawExpected ?? '').trim().toLowerCase()];
      isCorrect = acceptedAnswers.includes(normalizedInput);
      feedback = isCorrect
        ? 'Correct answer! Explanation unlocked below.'
        : 'Answer did not match expected values. Review the explanation below.';
    } else if (isChoiceQuestion) {
      if (!input.selectedAnswer) {
        throw new BadRequestException('Please select an answer option.');
      }
      const expected = String(question.correctAnswer ?? '').trim().toLowerCase();
      isCorrect = input.selectedAnswer.trim().toLowerCase() === expected;
      feedback = isCorrect
        ? 'Correct answer! Explanation unlocked below.'
        : 'Not quite right. Review the explanation below and try again.';
    } else if (
      question.format === QuestionFormat.CODING ||
      question.format === QuestionFormat.SQL_QUERY
    ) {
      const code = input.submittedCode?.trim() ?? '';
      const starter =
        input.language &&
        question.starterCode &&
        typeof question.starterCode === 'object'
          ? String(
              (question.starterCode as Record<string, unknown>)[input.language] ?? '',
            ).trim()
          : '';
      if (code.length < 10 || (starter && code === starter)) {
        throw new BadRequestException(
          'Please write your solution inside the starter template before submitting.',
        );
      }
      isCorrect = Boolean(input.markSolved ?? true);
      feedback =
        question.format === QuestionFormat.SQL_QUERY
          ? 'SQL query recorded. Compare your query against the reference explanation below.'
          : 'Solution saved! Full sandboxed multi-language Judge0 execution will verify hidden test cases in Phase 7.';
    } else {
      isCorrect = Boolean(input.markSolved ?? true);
      feedback = 'Response recorded. Compare your approach with the editorial rubric below.';
    }

    const status: PracticeStatus = isCorrect ? 'SOLVED' : 'ATTEMPTED';

    await this.prisma.practiceAttempt.create({
      data: {
        learnerKey,
        questionId: question.id,
        selectedAnswer: input.selectedAnswer ?? undefined,
        submittedCode: input.submittedCode ?? undefined,
        language: input.language ?? undefined,
        isCorrect,
        status,
      },
    });

    if (isCorrect) {
      await this.prisma.question.update({
        where: { id: question.id },
        data: { solveCount: { increment: 1 } },
      });
    }

    if (authenticatedUserId && this.xpLedger) {
      await this.xpLedger.recordAttemptOutcome({
        userId: authenticatedUserId,
        questionId: question.id,
        difficulty: question.difficulty as DifficultyLevel,
        isCorrect,
        isCoding:
          question.format === QuestionFormat.CODING ||
          question.format === QuestionFormat.SQL_QUERY,
        isDailyChallenge: question.isDailyChallenge,
        companySlugs: question.companySlugs,
      });
    }

    return {
      isCorrect,
      status,
      explanation: question.explanation,
      correctAnswer: isChoiceQuestion ? String(question.correctAnswer ?? '') : null,
      feedback,
    };
  }
}
