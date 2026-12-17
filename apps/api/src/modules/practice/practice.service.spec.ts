import { DifficultyLevel, QuestionFormat } from '@hyrkode/shared';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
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
    timeEstimateSec: 150,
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
    expect((detail as unknown as Record<string, unknown>).correctAnswer).toBeUndefined();

    const result = await service.submitAttempt('guest-1', 'time-and-work-efficiency', {
      selectedAnswer: 'B',
    });
    expect(result.isCorrect).toBe(true);
    expect(result.status).toBe('SOLVED');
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

  it('includes secondary topics when combining a topic and company filter', async () => {
    const findMany = jest.fn().mockResolvedValue([]);
    const service = new PracticeService({
      questionBookmark: { findMany: jest.fn().mockResolvedValue([]) },
      practiceAttempt: { findMany: jest.fn().mockResolvedValue([]) },
      question: { findMany, count: jest.fn().mockResolvedValue(0) },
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
});
