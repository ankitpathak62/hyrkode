import { DifficultyLevel, QuestionFormat } from '@hyrkode/shared';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import type { DailyChallengeService } from './daily-challenge.service';
import { PracticeService } from './practice.service';

describe('PracticeService', () => {
  const sampleRow = {
    id: '00000000-0000-0000-0000-000000000101',
    slug: 'time-and-work-efficiency',
    title: 'Time and Work',
    statement: 'Sample statement',
    shortPreview: 'Sample preview',
    format: QuestionFormat.MCQ,
    difficulty: DifficultyLevel.INTERMEDIATE,
    categorySlug: 'aptitude',
    topicId: '00000000-0000-0000-0000-000000000201',
    tags: ['Aptitude'],
    companySlugs: ['tcs'],
    acceptanceRate: 74,
    solveCount: 6400,
    averageSolveSec: null,
    isDailyChallenge: false,
    options: [
      { id: 'A', text: '6 days' },
      { id: 'B', text: '8 days' },
    ],
    correctAnswer: 'B',
    explanation: 'B alone takes 8 days.',
    starterCode: null,
    sampleCases: null,
    topic: { slug: 'aptitude', name: 'Quantitative Ability' },
  };

  it('redacts explanation before attempt and reveals + grades on MCQ submit', async () => {
    const mockPrisma = {
      questionBookmark: {
        findMany: jest.fn().mockResolvedValue([]),
      },
      practiceAttempt: {
        findMany: jest.fn().mockResolvedValue([]),
        create: jest.fn().mockResolvedValue({ id: 'attempt-1' }),
      },
      question: {
        findFirst: jest.fn().mockResolvedValue(sampleRow),
        update: jest.fn().mockResolvedValue(sampleRow),
      },
    } as unknown as PrismaService;

    const service = new PracticeService(mockPrisma);

    const detail = await service.getQuestionDetail('guest-1', 'time-and-work-efficiency');
    expect(detail.explanation).toBeNull();
    expect(detail.sourceName).toBeNull();
    expect(detail.attributionText).toBeNull();
    expect((detail as unknown as Record<string, unknown>).correctAnswer).toBeUndefined();

    const result = await service.submitAttempt('guest-1', 'time-and-work-efficiency', {
      selectedAnswer: 'B',
      activeSeconds: 37,
    });
    expect(result.isCorrect).toBe(true);
    expect(result.status).toBe('SOLVED');
    expect(mockPrisma.practiceAttempt.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ graded: true, activeSeconds: 37, isCorrect: true }),
    });
    expect(mockPrisma.question.update).not.toHaveBeenCalled();
    expect(result.explanation).toBe('B alone takes 8 days.');
  });

  it('filters by status BOOKMARKED and paginates questions', async () => {
    const mockPrisma = {
      questionBookmark: {
        findMany: jest.fn().mockResolvedValue([{ questionId: sampleRow.id }]),
      },
      practiceAttempt: {
        findMany: jest.fn().mockResolvedValue([]),
      },
      question: {
        findMany: jest.fn().mockResolvedValue([sampleRow]),
        count: jest.fn().mockResolvedValue(19),
      },
    } as unknown as PrismaService;

    const service = new PracticeService(mockPrisma);
    const res = await service.listQuestions('guest-1', {
      status: 'BOOKMARKED',
      page: 1,
      limit: 8,
    });

    expect(res.data).toHaveLength(1);
    expect(res.data[0]?.isBookmarked).toBe(true);
    expect(res.meta.summary.totalQuestions).toBe(19);
  });

  it('pages the filtered results in the database with a stable tie breaker and no answer payload', async () => {
    const findMany = jest.fn().mockResolvedValue([]);
    const service = new PracticeService({
      questionBookmark: { findMany: jest.fn().mockResolvedValue([]) },
      practiceAttempt: { findMany: jest.fn().mockResolvedValue([]) },
      question: { findMany, count: jest.fn().mockResolvedValue(97) },
    } as unknown as PrismaService);
    const { meta } = await service.listQuestions('guest-1', { page: 3, limit: 20, sort: 'most_solved' });
    expect(meta.totalPages).toBe(5);
    expect(findMany.mock.calls[0][0]).toMatchObject({
      skip: 40, take: 20, orderBy: [{ solveCount: 'desc' }, { createdAt: 'desc' }, { id: 'asc' }],
    });
    expect(findMany.mock.calls[0][0].select.correctAnswer).toBeUndefined();
    expect(findMany.mock.calls[0][0].select.statement).toBeUndefined();
    await expect(service.listQuestions('guest-1', { page: NaN })).rejects.toThrow('Invalid page');
  });

  it('includes secondary topics when combining a topic and company filter', async () => {
    const findMany = jest.fn().mockResolvedValue([]);
    const service = new PracticeService({
      questionBookmark: { findMany: jest.fn().mockResolvedValue([]) },
      practiceAttempt: { findMany: jest.fn().mockResolvedValue([]) },
      question: { findMany, count: jest.fn().mockResolvedValue(1) },
    } as unknown as PrismaService);
    await service.listQuestions('guest-1', { topics: 'recursion', companies: 'infosys' });
    expect(findMany.mock.calls[0][0].where).toMatchObject({
      verificationStatus: 'VERIFIED',
      companySlugs: { hasSome: ['infosys'] },
      OR: [
        { topic: { slug: { in: ['recursion'] } } },
        { topics: { some: { topic: { slug: { in: ['recursion'] } } } } },
      ],
    });
  });

  it('rejects submitting unmodified starterCode for coding questions', async () => {
    const codingRow = {
      ...sampleRow,
      slug: 'two-sum-indices',
      format: QuestionFormat.CODING,
      starterCode: {
        javascript: 'function twoSum(nums, target) {\n  // Write your code here\n  \n}',
      },
    };
    const mockPrisma = {
      question: {
        findFirst: jest.fn().mockResolvedValue(codingRow),
      },
    } as unknown as PrismaService;

    const service = new PracticeService(mockPrisma);

    await expect(
      service.submitAttempt('guest-1', 'two-sum-indices', {
        language: 'javascript',
        submittedCode: 'function twoSum(nums, target) {\n  // Write your code here\n  \n}',
      }),
    ).rejects.toThrow('Please write your solution inside the starter template before submitting.');
  });

  it('pins today POTD at the top on recommended sort and keeps solved questions in place', async () => {
    const potdRow = {
      ...sampleRow,
      id: '00000000-0000-0000-0000-000000000999',
      serialNumber: 42,
      slug: 'coin-change-potd',
      title: 'Coin Change',
      format: QuestionFormat.CODING,
      isDailyChallenge: true,
    };
    const regularSolved = {
      ...sampleRow,
      id: '00000000-0000-0000-0000-000000000101',
      serialNumber: 1,
      title: 'Two Sum',
    };
    const findFirst = jest.fn().mockResolvedValue(potdRow);
    const findMany = jest.fn().mockResolvedValue([regularSolved]);
    const prisma = {
      questionBookmark: { findMany: jest.fn().mockResolvedValue([]) },
      practiceAttempt: {
        findMany: jest.fn().mockResolvedValue([
          { questionId: regularSolved.id, isCorrect: true, status: 'SOLVED', createdAt: new Date(), graded: true },
        ]),
      },
      question: {
        count: jest.fn().mockResolvedValue(2),
        findFirst,
        findMany,
      },
    } as unknown as PrismaService;

    const dailyChallengeService = {
      getOrAssignDailyChallenge: jest.fn().mockResolvedValue({
        id: 'dc-1',
        dateKey: '2026-12-18',
        questionId: potdRow.id,
        cycle: 1,
      }),
      getCompletionState: jest.fn().mockResolvedValue({
        solvedToday: false,
        potdSolvedDays: [],
        currentStreak: 0,
      }),
    } as unknown as DailyChallengeService;

    const service = new PracticeService(prisma, undefined, dailyChallengeService);
    const res = await service.listQuestions('account:u-1', { page: 1, limit: 20 });

    expect(res.data).toHaveLength(2);
    expect(res.data[0]?.id).toBe(potdRow.id);
    expect(res.data[0]?.isDailyChallenge).toBe(true);
    expect(res.data[0]?.dailyChallengeCompleted).toBe(false);
    // Solved question remains in list with SOLVED status (not pushed to end)
    expect(res.data[1]?.id).toBe(regularSolved.id);
    expect(res.data[1]?.userStatus).toBe('SOLVED');
    expect(findMany.mock.calls[0][0]).toMatchObject({
      where: { AND: [expect.any(Object), { id: { not: potdRow.id } }] },
      skip: 0,
      take: 19,
    });
  });
});
