import { ContentType, DifficultyLevel, QuestionFormat, VerificationStatus } from '@prepforge/shared';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { CareerService } from '../career/career.service';
import { QuestionsService } from '../questions/questions.service';
import { DashboardService } from './dashboard.service';

describe('DashboardService', () => {
  it('aggregates counts, companies, roles, grouped questions, and daily challenge', async () => {
    const mockPrisma = {
      company: {
        count: jest.fn().mockResolvedValue(23),
        findMany: jest.fn().mockResolvedValue([
          {
            id: '00000000-0000-0000-0000-000000000001',
            slug: 'tcs',
            name: 'TCS',
            category: 'Service-Based Companies',
            tagline: 'NQT Prep',
            brandColor: '#2563EB',
            overview: 'TCS prep',
            sourceUrl: 'https://www.tcs.com/careers',
            contentType: ContentType.OFFICIAL,
            verificationStatus: VerificationStatus.VERIFIED,
            lastVerifiedAt: null,
          },
        ]),
      },
      jobRole: { count: jest.fn().mockResolvedValue(10) },
      question: { count: jest.fn().mockResolvedValue(24) },
      mockTest: {
        count: jest.fn().mockResolvedValue(5),
        findMany: jest.fn().mockResolvedValue([
          {
            id: '00000000-0000-0000-0000-000000000010',
            slug: 'tcs-nqt-mock-test',
            title: 'TCS NQT Mock Test',
            description: 'Simulated mock test',
            durationMinutes: 30,
            totalQuestions: 5,
            totalMarks: 25,
            difficulty: DifficultyLevel.INTERMEDIATE,
            company: { name: 'TCS', slug: 'tcs' },
          },
        ]),
      },
    } as unknown as PrismaService;

    const mockCareer = {
      findAll: jest.fn().mockResolvedValue([]),
    } as unknown as CareerService;

    const mockQuestions = {
      listVerified: jest.fn().mockResolvedValue([
        {
          id: '00000000-0000-0000-0000-000000000002',
          slug: 'two-sum-indices',
          title: 'Two Sum',
          shortPreview: 'Find pair indices',
          format: QuestionFormat.CODING,
          difficulty: DifficultyLevel.BEGINNER,
          topicSlug: 'arrays',
          topicName: 'Arrays',
          tags: ['Array'],
          isDailyChallenge: true,
        },
      ]),
    } as unknown as QuestionsService;

    const service = new DashboardService(
      mockPrisma,
      mockCareer,
      mockQuestions,
    );

    const overview = await service.getOverview();
    expect(overview.counts.companiesCount).toBe(23);
    expect(overview.dailyChallenge?.slug).toBe('two-sum-indices');
    expect(overview.questionsByTopic['arrays']).toHaveLength(1);
    expect(overview.mockTests[0]?.companyName).toBe('TCS');
  });
});
