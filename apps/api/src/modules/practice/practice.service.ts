import { BadRequestException, Injectable, NotFoundException, Optional } from '@nestjs/common';
import {
  DifficultyLevel,
  PRACTICE_CATEGORY_DEFINITIONS,
  QuestionFormat,
  type DailyChallengeCompletionPayload,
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
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { XpLedgerService } from '../leaderboard/xp-ledger.service';
import { DailyChallengeService } from './daily-challenge.service';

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

const listFields = {
  id: true, serialNumber: true, slug: true, title: true, shortPreview: true, format: true, difficulty: true,
  categorySlug: true, tags: true, companySlugs: true, acceptanceRate: true,
  solveCount: true, averageSolveSec: true, isDailyChallenge: true,
  topic: { select: { slug: true, name: true } },
} satisfies Prisma.QuestionSelect;

@Injectable()
export class PracticeService {
  constructor(
    private readonly prisma: PrismaService,
    @Optional() private readonly xpLedger?: XpLedgerService,
    @Optional() private readonly dailyChallengeService?: DailyChallengeService,
  ) {}

  private async resolveDailyContext(learnerKey: string) {
    if (!this.dailyChallengeService) {
      return null;
    }
    const [assigned, completion] = await Promise.all([
      this.dailyChallengeService.getOrAssignDailyChallenge(),
      this.dailyChallengeService.getCompletionState(learnerKey),
    ]);
    return {
      potdQuestionId: assigned?.questionId ?? null,
      solvedToday: completion.solvedToday,
      potdSolvedDays: completion.potdSolvedDays,
      currentStreak: completion.currentStreak,
    };
  }

  private parseCsv(raw?: string): string[] {
    if (!raw) return [];
    return raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }

  private async getLearnerState(learnerKey: string, history = false) {
    const [bookmarks, attempts] = await Promise.all([
      this.prisma.questionBookmark.findMany({
        where: { learnerKey, question: { verificationStatus: 'VERIFIED' } },
        select: { questionId: true },
      }),
      this.prisma.practiceAttempt.findMany({
        where: { learnerKey, question: { verificationStatus: 'VERIFIED' } },
        select: { questionId: true, isCorrect: true, status: true, createdAt: true, graded: true },
        ...(history ? {} : { distinct: ['questionId', 'isCorrect'] as Prisma.PracticeAttemptScalarFieldEnum[] }),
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
    row: Prisma.QuestionGetPayload<{ select: typeof listFields }>,
    bookmarkedSet: Set<string>,
    statusByQuestion: Map<string, PracticeStatus>,
    dailyContext?: { potdQuestionId: string | null; solvedToday: boolean } | null,
  ): PracticeQuestionItem {
    const isDailyChallenge = dailyContext
      ? Boolean(dailyContext.potdQuestionId && row.id === dailyContext.potdQuestionId)
      : row.isDailyChallenge;

    return {
      id: row.id,
      serialNumber: row.serialNumber,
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
      averageSolveSec: row.averageSolveSec,
      isDailyChallenge,
      ...(isDailyChallenge && dailyContext
        ? { dailyChallengeCompleted: dailyContext.solvedToday }
        : {}),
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
    // Include secondary topics without double-counting the primary topic.
    const [topics, companies] = await Promise.all([
      this.prisma.$queryRaw<{ slug: string; name: string; count: number }[]>`
        WITH links AS (
          SELECT id, topic_id FROM questions WHERE verification_status = 'VERIFIED'
          UNION
          SELECT q.id, qt.topic_id FROM question_topics qt
          JOIN questions q ON q.id = qt.question_id WHERE q.verification_status = 'VERIFIED'
        )
        SELECT t.slug, t.name, count(l.id)::int AS count
        FROM topics t LEFT JOIN links l ON l.topic_id = t.id
        WHERE t.is_active GROUP BY t.id ORDER BY t.name`,
      this.prisma.$queryRaw<{ slug: string; name: string; count: number; logoUrl: string | null }[]>`
        WITH links AS (
          SELECT id, unnest(company_slugs) AS slug FROM questions
          WHERE verification_status = 'VERIFIED'
        )
        SELECT c.slug, c.name, c.logo_url AS "logoUrl", count(DISTINCT l.id)::int AS count
        FROM companies c LEFT JOIN links l ON l.slug = c.slug
        WHERE c.is_published GROUP BY c.id ORDER BY c.name`,
    ]);
    return { topics, companies };
  }

  async listQuestions(learnerKey: string, query: PracticeQueryParams) {
    const page = query.page ?? 1;
    const limit = Math.min(query.limit ?? 8, 50);
    if (!Number.isSafeInteger(page) || page < 1 || page > 2147483647 ||
        !Number.isSafeInteger(limit) || limit < 1) {
      throw new BadRequestException('Invalid page or limit');
    }
    const difficulties = this.parseCsv(query.difficulty) as DifficultyLevel[];
    const topics = this.parseCsv(query.topics);
    const types = this.parseCsv(query.types) as QuestionFormat[];
    const companies = this.parseCsv(query.companies);
    const statuses = this.parseCsv(query.status);
    const search = query.q?.trim().toLowerCase();
    if (difficulties.some(d => !Object.values(DifficultyLevel).includes(d)) ||
        types.some(t => !Object.values(QuestionFormat).includes(t))) {
      throw new BadRequestException('Invalid difficulty or question type');
    }

    const [{ bookmarkedSet, statusByQuestion }, dailyContext] = await Promise.all([
      this.getLearnerState(learnerKey),
      this.resolveDailyContext(learnerKey),
    ]);
    const solved = [...statusByQuestion].filter(([, s]) => s === 'SOLVED').map(([id]) => id);
    const conditions: Prisma.QuestionWhereInput[] = [];
    if (statuses.length) {
      const included = [...statusByQuestion].filter(([, s]) => statuses.includes(s)).map(([id]) => id);
      if (statuses.includes('BOOKMARKED')) included.push(...bookmarkedSet);
      conditions.push({ OR: [
        { id: { in: included } },
        ...(statuses.includes('UNSOLVED') ? [{ id: { notIn: [...statusByQuestion.keys()] } }] : []),
      ] });
    }
    if (search) {
      const contains = { contains: search.replace(/[\\%_]/g, '\\$&'), mode: 'insensitive' as const };
      const matches = await this.prisma.$queryRaw<{ id: string }[]>`
        SELECT id FROM questions WHERE verification_status = 'VERIFIED'
        AND EXISTS (SELECT FROM unnest(tags || company_slugs) tag
                    WHERE strpos(lower(tag), ${search}) > 0)`;
      conditions.push({ OR: [
        { title: contains }, { shortPreview: contains }, { topic: { name: contains } },
        { topics: { some: { topic: { name: contains } } } },
        { companies: { some: { company: { name: contains } } } },
        { id: { in: matches.map(m => m.id) } },
      ] });
    }
    const where: Prisma.QuestionWhereInput = {
      verificationStatus: 'VERIFIED',
      ...(query.category && query.category !== 'all' ? { categorySlug: query.category } : {}),
      ...(difficulties.length ? { difficulty: { in: difficulties } } : {}),
      ...(topics.length ? { OR: [
        { topic: { slug: { in: topics } } },
        { topics: { some: { topic: { slug: { in: topics } } } } },
      ] } : {}),
      ...(types.length ? { format: { in: types } } : {}),
      ...(companies.length ? { companySlugs: { hasSome: companies } } : {}),
      AND: conditions,
    };
    const sort = query.sort ?? 'recommended';
    const orderBy: Prisma.QuestionOrderByWithRelationInput[] = [];
    if (sort === 'recommended') {
      orderBy.push({ serialNumber: 'asc' }, { id: 'asc' });
    } else if (sort === 'difficulty') {
      orderBy.push({ difficulty: 'asc' }, { serialNumber: 'asc' }, { id: 'asc' });
    } else {
      if (sort === 'most_solved') orderBy.push({ solveCount: 'desc' });
      orderBy.push({ createdAt: 'desc' }, { id: 'asc' });
    }

    const [total, totalQuestions, potdRow] = await Promise.all([
      this.prisma.question.count({ where }),
      this.prisma.question.count({ where: { verificationStatus: 'VERIFIED' } }),
      sort === 'recommended' && !search && dailyContext?.potdQuestionId
        ? this.prisma.question.findFirst({
            where: { AND: [where, { id: dailyContext.potdQuestionId }] },
            select: listFields,
          })
        : Promise.resolve(null),
    ]);
    const offset = (page - 1) * limit;
    const read = (filter: Prisma.QuestionWhereInput, skip: number, take: number) =>
      this.prisma.question.findMany({ where: filter, select: listFields, orderBy, skip, take });
    const items: Prisma.QuestionGetPayload<{ select: typeof listFields }>[] = [];
    if (offset < total) {
      if (potdRow) {
        const restWhere: Prisma.QuestionWhereInput = {
          AND: [where, { id: { not: potdRow.id } }],
        };
        if (page === 1) {
          items.push(potdRow);
          if (limit > 1) {
            items.push(...(await read(restWhere, 0, limit - 1)));
          }
        } else {
          items.push(...(await read(restWhere, offset - 1, limit)));
        }
      } else {
        items.push(...(await read(where, offset, limit)));
      }
    }
    return {
      data: items.map(row => this.mapQuestionItem(row, bookmarkedSet, statusByQuestion, dailyContext)),
      meta: {
        page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)),
        summary: { totalQuestions, solvedQuestions: solved.length, availableQuestions: total },
      },
    };
  }

  async getProgress(learnerKey: string): Promise<PracticeProgressSummary> {
    const dailyContext = await this.resolveDailyContext(learnerKey);
    const [{ bookmarkedSet, statusByQuestion, attempts }, groups, daily] = await Promise.all([
      this.getLearnerState(learnerKey, true),
      this.prisma.question.groupBy({
        by: ['difficulty'],
        where: { verificationStatus: 'VERIFIED' },
        _count: { _all: true },
      }),
      dailyContext?.potdQuestionId
        ? this.prisma.question.findFirst({
            where: { id: dailyContext.potdQuestionId, verificationStatus: 'VERIFIED' },
            select: listFields,
          })
        : this.prisma.question.findFirst({
            where: { verificationStatus: 'VERIFIED' },
            select: listFields,
            orderBy: [{ isDailyChallenge: 'desc' }, { solveCount: 'desc' }, { id: 'asc' }],
          }),
    ]);
    const solvedIds = [...statusByQuestion].filter(([, s]) => s === 'SOLVED').map(([id]) => id);
    const solved = solvedIds.length ? await this.prisma.question.findMany({
      where: { id: { in: solvedIds }, verificationStatus: 'VERIFIED' },
      select: { difficulty: true, topicId: true },
    }) : [];
    const solvedCount = solved.length;
    const attemptedCount = statusByQuestion.size - solvedIds.length;

    const graded = attempts.filter(a => a.graded);
    const totalAttempts = graded.length;
    const correctAttempts = graded.filter((a) => a.isCorrect).length;
    const overallAccuracy = totalAttempts
      ? Math.round((correctAttempts / totalAttempts) * 100)
      : null;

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
    for (let i = 0; i <= solvedDayKeys.size; i++) {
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

    const breakdown = (difficulty: DifficultyLevel) => ({
      solved: solved.filter(q => q.difficulty === difficulty).length,
      total: groups.find(g => g.difficulty === difficulty)?._count._all ?? 0,
    });
    const byDifficulty = {
      beginner: breakdown(DifficultyLevel.BEGINNER),
      intermediate: breakdown(DifficultyLevel.INTERMEDIATE),
      advanced: breakdown(DifficultyLevel.ADVANCED),
    };
    const dailyChallenge = daily
      ? this.mapQuestionItem(daily, bookmarkedSet, statusByQuestion, dailyContext)
      : null;

    // Only fetch the few recommendations shown in the sidebar.
    const solvedTopics = [...new Set(solved.map(q => q.topicId))];
    const suggest = (topicId: Prisma.UuidFilter<'Question'>, take: number) => this.prisma.question.findMany({
      where: { verificationStatus: 'VERIFIED', id: { notIn: solvedIds }, topicId },
      select: listFields,
      orderBy: [{ acceptanceRate: { sort: 'desc', nulls: 'last' } }, { solveCount: 'desc' }, { id: 'asc' }],
      take,
    });
    const suggestions = await suggest({ notIn: solvedTopics }, 3);
    if (solvedTopics.length && suggestions.length < 3) {
      suggestions.push(...await suggest({ in: solvedTopics }, 3 - suggestions.length));
    }
    const recommended = suggestions.map(row =>
      this.mapQuestionItem(row, bookmarkedSet, statusByQuestion, dailyContext),
    );

    return {
      dailyStreak: dailyContext ? dailyContext.currentStreak : dailyStreak,
      solvedDays: [...solvedDayKeys].sort(),
      potdSolvedDays: dailyContext ? dailyContext.potdSolvedDays : [],
      dailyChallengeCompletedToday: dailyContext
        ? dailyContext.solvedToday
        : dailyChallenge?.userStatus === 'SOLVED',
      solvedCount,
      attemptedCount,
      totalQuestions: groups.reduce((total, g) => total + g._count._all, 0),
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
    const [{ bookmarkedSet, statusByQuestion }, row, dailyContext] = await Promise.all([
      this.getLearnerState(learnerKey),
      this.prisma.question.findFirst({
        where: { slug, verificationStatus: 'VERIFIED' },
        include: {
          topic: true,
          attempts: { where: { learnerKey }, orderBy: { createdAt: 'desc' }, take: 1 },
          topics: { select: { topic: { select: { name: true, slug: true } } } },
          companies: { select: { company: { select: { name: true, slug: true, logoUrl: true } } } },
        },
      }),
      this.resolveDailyContext(learnerKey),
    ]);

    if (!row) {
      throw new NotFoundException(`Question "${slug}" not found`);
    }

    const item = this.mapQuestionItem(row, bookmarkedSet, statusByQuestion, dailyContext);
    const lastAttempt = row.attempts?.[0];

    return {
      ...item,
      sourceName: row.sourceName,
      attributionText: row.attributionText,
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
        activeSeconds: input.activeSeconds,
        graded: isChoiceQuestion || question.format === QuestionFormat.MSQ ||
          question.format === QuestionFormat.FILL_BLANK,
        selectedAnswer: input.selectedAnswer ?? undefined,
        submittedCode: input.submittedCode ?? undefined,
        language: input.language ?? undefined,
        isCorrect,
        status,
      },
    });

    const assignedDaily = this.dailyChallengeService
      ? await this.dailyChallengeService.getOrAssignDailyChallenge()
      : null;
    const isDailyChallenge = assignedDaily
      ? assignedDaily.questionId === question.id
      : question.isDailyChallenge;

    if (authenticatedUserId && this.xpLedger) {
      await this.xpLedger.recordAttemptOutcome({
        userId: authenticatedUserId,
        questionId: question.id,
        difficulty: question.difficulty as DifficultyLevel,
        isCorrect,
        isCoding:
          question.format === QuestionFormat.CODING ||
          question.format === QuestionFormat.SQL_QUERY,
        isDailyChallenge,
        companySlugs: question.companySlugs,
      });
    }

    let dailyChallengeCompleted: DailyChallengeCompletionPayload | undefined;
    if (isCorrect && isDailyChallenge && this.dailyChallengeService) {
      const potdOutcome = await this.dailyChallengeService.recordCompletion({
        learnerKey,
        userId: authenticatedUserId,
        questionId: question.id,
      });
      if (potdOutcome.newlyCompleted) {
        dailyChallengeCompleted = {
          dateKey: potdOutcome.dateKey,
          streakCount: potdOutcome.streakCount,
          coinsAwarded: potdOutcome.coinsAwarded,
          questionTitle: question.title,
        };
      }
    }

    return {
      isCorrect,
      status,
      explanation: question.explanation,
      correctAnswer: isChoiceQuestion ? String(question.correctAnswer ?? '') : null,
      feedback,
      ...(dailyChallengeCompleted ? { dailyChallengeCompleted } : {}),
    };
  }
}
