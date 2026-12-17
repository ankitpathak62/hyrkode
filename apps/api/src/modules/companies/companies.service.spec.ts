import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { DifficultyLevel } from '@prepforge/shared';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { AdminRoleGuard } from '../../common/guards/admin-role.guard';
import { CANONICAL_160_COMPANIES } from '../../../prisma/data/companies-160';
import { CompaniesService } from './companies.service';
import { CompanyLogoService } from './company-logo.service';
import { CompanyTestsService } from './company-tests.service';

describe('Companies & Mock Tests Services', () => {
  it('computes company categories and sorts A-Z', async () => {
    const mockPrisma = {
      company: {
        count: jest.fn().mockResolvedValue(2),
        findMany: jest.fn().mockResolvedValue([
          {
            id: 'c1',
            slug: 'wipro',
            name: 'Wipro',
            category: 'Service-Based Companies',
            industry: 'IT & Software',
            tagline: 'NLTH',
            brandColor: '#7C3AED',
            logoUrl: null,
            websiteUrl: 'https://careers.wipro.com',
            difficulty: DifficultyLevel.BEGINNER,
            contentType: 'OFFICIAL',
            verificationStatus: 'VERIFIED',
            lastVerifiedAt: null,
            updatedAt: new Date('2026-11-01'),
            popularityScore: 80,
          },
          {
            id: 'c2',
            slug: 'amazon',
            name: 'Amazon',
            category: 'Product-Based Companies',
            industry: 'IT & Software',
            tagline: 'SDE OA',
            brandColor: '#D97706',
            logoUrl: null,
            websiteUrl: 'https://www.amazon.jobs',
            difficulty: DifficultyLevel.ADVANCED,
            contentType: 'OFFICIAL',
            verificationStatus: 'VERIFIED',
            lastVerifiedAt: null,
            updatedAt: new Date('2026-11-15'),
            popularityScore: 95,
          },
        ]),
      },
      question: {
        findMany: jest.fn().mockResolvedValue([
          { id: 'q1', companySlugs: ['amazon'] },
        ]),
      },
      mockTest: {
        findMany: jest.fn().mockResolvedValue([]),
      },
      interviewExperience: {
        groupBy: jest.fn().mockResolvedValue([]),
      },
      practiceAttempt: {
        findMany: jest.fn().mockResolvedValue([]),
      },
      questionBookmark: {
        findMany: jest.fn().mockResolvedValue([]),
      },
    } as unknown as PrismaService;

    const service = new CompaniesService(mockPrisma, new CompanyLogoService(mockPrisma));
    const categories = await service.getCategories();
    expect(categories.find((c) => c.slug === 'all')?.count).toBe(2);

    const sorted = await service.findAll('guest-1', { sort: 'az', page: 1, limit: 10 });
    expect(sorted.data.map((c) => c.name)).toEqual(['Amazon', 'Wipro']);
  });

  it('rejects IDOR access to another learner mock test attempt and auto-expires past deadline', async () => {
    const expiredAt = new Date(Date.now() - 60_000);
    const mockPrisma = {
      companyTestAttempt: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'att-1',
          learnerKey: 'learner-a',
          mockTestId: 'mt-1',
          status: 'IN_PROGRESS',
          startedAt: new Date(Date.now() - 1800_000),
          expiresAt: expiredAt,
          answers: { q1: 'B' },
          questionsSnapshot: [
            { id: 'q1', slug: 'time-and-work', title: 'Time and Work', statement: '...', format: 'MCQ', options: [], marks: 5 },
          ],
          score: null,
          maxScore: 5,
          mockTest: {
            slug: 'tcs-nqt',
            title: 'TCS NQT',
            instructions: 'Read carefully',
            negativeMarking: 0,
            company: { slug: 'tcs', name: 'TCS' },
          },
        }),
        update: jest.fn().mockResolvedValue({
          id: 'att-1',
          learnerKey: 'learner-a',
          mockTestId: 'mt-1',
          status: 'EXPIRED',
          startedAt: new Date(Date.now() - 1800_000),
          expiresAt: expiredAt,
          answers: { q1: 'B' },
          questionsSnapshot: [
            { id: 'q1', slug: 'time-and-work', title: 'Time and Work', statement: '...', format: 'MCQ', options: [], marks: 5 },
          ],
          score: 5,
          maxScore: 5,
          mockTest: {
            slug: 'tcs-nqt',
            title: 'TCS NQT',
            instructions: 'Read carefully',
            negativeMarking: 0,
            company: { slug: 'tcs', name: 'TCS' },
          },
        }),
      },
      question: {
        findMany: jest.fn().mockResolvedValue([
          { id: 'q1', correctAnswer: 'B', format: 'MCQ' },
        ]),
      },
    } as unknown as PrismaService;

    const testsService = new CompanyTestsService(mockPrisma);

    await expect(testsService.getAttempt('att-1', 'attacker-b')).rejects.toThrow(
      ForbiddenException,
    );

    const expiredResult = await testsService.getAttempt('att-1', 'learner-a');
    expect(expiredResult.status).toBe('EXPIRED');
    expect(expiredResult.score).toBe(5);
    expect(expiredResult.remainingSeconds).toBe(0);
  });

  it('denies unauthenticated or student access on AdminRoleGuard', () => {
    const guard = new AdminRoleGuard();
    const ctx = {
      switchToHttp: () => ({
        getRequest: () => ({ user: { role: 'STUDENT' } }),
      }),
    } as unknown as ExecutionContext;

    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });

  it('guarantees exact 160 unique canonical companies with single TCS entry', () => {
    expect(CANONICAL_160_COMPANIES).toHaveLength(160);
    const slugs = new Set(CANONICAL_160_COMPANIES.map((c) => c.slug));
    const names = new Set(CANONICAL_160_COMPANIES.map((c) => c.name.toLowerCase()));
    expect(slugs.size).toBe(160);
    expect(names.size).toBe(160);
    expect(
      CANONICAL_160_COMPANIES.filter((c) => c.name.toLowerCase() === 'tcs'),
    ).toHaveLength(1);
    expect(CANONICAL_160_COMPANIES[0]?.name).toBe('Google');
    expect(CANONICAL_160_COMPANIES[159]?.name).toBe('Shopify');
  });

  it('supports multi-filter AND/OR query forwarding, alias search suggestions, and Z-A sort', async () => {
    const rows = [
      {
        id: 'c1',
        slug: 'google',
        name: 'Google',
        aliases: ['Alphabet'],
        category: 'Product-Based Companies',
        industry: 'IT & Software',
        companyType: 'MNC',
        companyTypes: ['MNC', 'International Companies'],
        businessModels: ['Product-Based'],
        industries: ['IT & Software', 'Artificial Intelligence & Machine Learning'],
        hiringTypes: ['Fresher Hiring', 'Coding-Focused Companies'],
        tagline: 'AI & Cloud',
        brandColor: '#2563EB',
        logoUrl: '/logos/companies/google.svg',
        websiteUrl: 'https://google.com',
        difficulty: DifficultyLevel.ADVANCED,
        contentType: 'OFFICIAL',
        verificationStatus: 'VERIFIED',
        lastVerifiedAt: null,
        createdAt: new Date('2026-11-01'),
        updatedAt: new Date('2026-11-01'),
        popularityScore: 99,
      },
      {
        id: 'c2',
        slug: 'hcltech',
        name: 'HCL',
        aliases: ['HCLTech', 'HCL Technologies'],
        category: 'Service-Based Companies',
        industry: 'IT & Software',
        companyType: 'MNC',
        companyTypes: ['MNC', 'Indian Companies'],
        businessModels: ['Service-Based', 'IT Services'],
        industries: ['IT & Software'],
        hiringTypes: ['Fresher Hiring'],
        tagline: 'Enterprise IT',
        brandColor: '#006BB6',
        logoUrl: '/logos/companies/hcltech.svg',
        websiteUrl: 'https://hcltech.com',
        difficulty: DifficultyLevel.BEGINNER,
        contentType: 'OFFICIAL',
        verificationStatus: 'VERIFIED',
        lastVerifiedAt: null,
        createdAt: new Date('2026-11-02'),
        updatedAt: new Date('2026-11-02'),
        popularityScore: 80,
      },
    ];

    const findManyMock = jest.fn().mockResolvedValue(rows);
    const mockPrisma = {
      company: {
        count: jest.fn().mockResolvedValue(2),
        findMany: findManyMock,
      },
      question: {
        findMany: jest.fn().mockResolvedValue([
          { id: 'q1', companySlugs: ['google'] },
          { id: 'q2', companySlugs: ['google'] },
        ]),
      },
      mockTest: { findMany: jest.fn().mockResolvedValue([]) },
      interviewExperience: { groupBy: jest.fn().mockResolvedValue([]) },
      practiceAttempt: { findMany: jest.fn().mockResolvedValue([]) },
      questionBookmark: { findMany: jest.fn().mockResolvedValue([]) },
    } as unknown as PrismaService;

    const service = new CompaniesService(mockPrisma, new CompanyLogoService(mockPrisma));

    const suggestions = await service.searchSuggestions('  HCLTech  ', 5);
    expect(suggestions.map((s) => s.name)).toEqual(['HCL']);

    const sortedZa = await service.findAll('guest-1', {
      companyType: 'MNC,Indian Companies',
      businessModel: 'Product-Based',
      sort: 'za',
      page: 1,
      limit: 10,
    });
    expect(sortedZa.data.map((c) => c.name)).toEqual(['HCL', 'Google']);
    expect(findManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          AND: expect.arrayContaining([
            {
              OR: [
                { companyTypes: { hasSome: ['MNC', 'Indian Companies'] } },
                { companyType: { in: ['MNC', 'Indian Companies'] } },
              ],
            },
            { businessModels: { hasSome: ['Product-Based'] } },
          ]),
        }),
      }),
    );

    const byQuestions = await service.findAll('guest-1', {
      sort: 'most_questions',
      page: 1,
      limit: 10,
    });
    expect(byQuestions.data[0]?.slug).toBe('google');
    expect(byQuestions.meta.totalDirectoryCount).toBe(2);
  });
});
