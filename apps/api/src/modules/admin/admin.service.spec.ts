import { BadRequestException, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { DifficultyLevel, QuestionFormat, UserRole, VerificationStatus } from '@hyrkode/shared';
import { AdminAccessGuard } from '../../common/guards/admin-access.guard';
import { AdminRoleGuard } from '../../common/guards/admin-role.guard';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { JwtAuthGuard } from '../auth/auth.guard';
import { AdminService } from './admin.service';

describe('AdminService & AdminAccessGuard', () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('enforces AdminAccessGuard in production even if ADMIN_AUTH_ENABLED=false, and opens direct dev access in development', () => {
    const jwtGuard = { canActivate: jest.fn().mockReturnValue(true) } as unknown as JwtAuthGuard;
    const roleGuard = new AdminRoleGuard();
    const guard = new AdminAccessGuard(jwtGuard, roleGuard);

    const makeCtx = () => {
      const req: Record<string, unknown> = {};
      return {
        req,
        ctx: {
          switchToHttp: () => ({ getRequest: () => req }),
        } as unknown as ExecutionContext,
      };
    };

    // Production with ADMIN_AUTH_ENABLED=false -> strict block
    process.env.NODE_ENV = 'production';
    process.env.ADMIN_AUTH_ENABLED = 'false';
    const prodCase = makeCtx();
    expect(() => guard.canActivate(prodCase.ctx)).toThrow(ForbiddenException);

    // Development with ADMIN_AUTH_ENABLED=false -> password-free dev bypass
    process.env.NODE_ENV = 'development';
    process.env.ADMIN_AUTH_ENABLED = 'false';
    const devCase = makeCtx();
    expect(guard.canActivate(devCase.ctx)).toBe(true);
    expect((devCase.req.user as { role: string; isDevBypass: boolean }).role).toBe(UserRole.ADMIN);
    expect((devCase.req.user as { isDevBypass: boolean }).isDevBypass).toBe(true);
  });

  it('creates a single question linked to multiple companies and topics without duplicating the question row', async () => {
    const createMock = jest.fn().mockResolvedValue({ id: 'q-uuid-1' });
    const qcCreateMany = jest.fn().mockResolvedValue({ count: 4 });
    const qtCreateMany = jest.fn().mockResolvedValue({ count: 2 });
    const tcCreateMany = jest.fn().mockResolvedValue({ count: 2 });

    const mockPrisma = {
      company: {
        findMany: jest.fn().mockResolvedValue([
          { id: 'c1', slug: 'google', name: 'Google', logoUrl: '/logos/companies/google.svg' },
          { id: 'c2', slug: 'amazon', name: 'Amazon', logoUrl: '/logos/companies/amazon.svg' },
          { id: 'c3', slug: 'microsoft', name: 'Microsoft', logoUrl: '/logos/companies/microsoft.svg' },
          { id: 'c4', slug: 'adobe', name: 'Adobe', logoUrl: '/logos/companies/adobe.svg' },
        ]),
      },
      topic: {
        findMany: jest.fn().mockResolvedValue([{ id: 't1' }, { id: 't2' }]),
      },
      question: {
        findUnique: jest.fn().mockImplementation(async ({ where }: { where: { id?: string; slug?: string } }) => {
          if (where.slug) return null;
          return {
            id: 'q-uuid-1',
            slug: 'two-sum-test',
            title: 'Two Sum Test',
            shortPreview: 'Find two numbers adding up to target',
            statement: 'Given nums and target, return indices.',
            format: QuestionFormat.CODING,
            difficulty: DifficultyLevel.BEGINNER,
            categorySlug: 'dsa',
            questionLanguage: 'Multi-Language',
            timeEstimateSec: 900,
            verificationStatus: VerificationStatus.VERIFIED,
            reviewState: 'VERIFIED',
            sourceType: 'ADMIN_CREATED',
            sourceName: 'Editorial',
            sourceUrl: null,
            contentType: 'PRACTICE_ORIGINAL',
            attributionText: null,
            adminNotes: null,
            solveCount: 0,
            companySlugs: ['google', 'amazon', 'microsoft', 'adobe'],
            tags: ['Frequently Asked'],
            roleTags: [],
            options: null,
            correctAnswer: null,
            explanation: 'Use a hash map.',
            imageUrl: null,
            codeSnippet: null,
            inputFormat: 'array + int',
            outputFormat: 'indices',
            constraintsText: 'n <= 10^4',
            starterCode: { python: 'def twoSum(): pass' },
            sampleCases: [{ input: '[2,7,11,15],9', output: '[0,1]' }],
            functionSignature: 'twoSum',
            timeLimitMs: 2000,
            memoryLimitMb: 256,
            executionMode: 'STDIN_STDOUT',
            sqlDialect: null,
            sqlSchema: null,
            sqlSampleTables: null,
            isDailyChallenge: false,
            createdAt: new Date(),
            updatedAt: new Date(),
            publishedAt: new Date(),
            topic: { id: 't1', slug: 'arrays', name: 'Arrays' },
            companies: [
              { company: { id: 'c1', slug: 'google', name: 'Google', logoUrl: '/logos/companies/google.svg' } },
              { company: { id: 'c2', slug: 'amazon', name: 'Amazon', logoUrl: '/logos/companies/amazon.svg' } },
              { company: { id: 'c3', slug: 'microsoft', name: 'Microsoft', logoUrl: '/logos/companies/microsoft.svg' } },
              { company: { id: 'c4', slug: 'adobe', name: 'Adobe', logoUrl: '/logos/companies/adobe.svg' } },
            ],
            topics: [
              { topic: { id: 't1', slug: 'arrays', name: 'Arrays' } },
              { topic: { id: 't2', slug: 'hashing', name: 'Hashing' } },
            ],
            codeTestCases: [
              {
                id: 'tc1',
                input: '[2,7,11,15],9',
                expectedOutput: '[0,1]',
                isSample: true,
                isHidden: false,
                weight: 1,
                comparisonMode: 'TRIM',
                explanation: null,
              },
              {
                id: 'tc2',
                input: '[3,2,4],6',
                expectedOutput: '[1,2]',
                isSample: false,
                isHidden: true,
                weight: 2,
                comparisonMode: 'TRIM',
                explanation: null,
              },
            ],
          };
        }),
      },
      $transaction: jest.fn(async (cb: (tx: unknown) => Promise<unknown>) =>
        cb({
          question: { create: createMock },
          questionCompany: { deleteMany: jest.fn(), createMany: qcCreateMany },
          questionTopic: { deleteMany: jest.fn(), createMany: qtCreateMany },
          codeTestCase: { deleteMany: jest.fn(), createMany: tcCreateMany },
          adminAuditLog: { create: jest.fn() },
        }),
      ),
    } as unknown as PrismaService;

    const service = new AdminService(mockPrisma);
    const saved = await service.upsertQuestion(
      null,
      {
        title: 'Two Sum Test',
        statement: 'Given nums and target, return indices.',
        format: QuestionFormat.CODING,
        difficulty: DifficultyLevel.BEGINNER,
        categorySlug: 'dsa',
        questionLanguage: 'Multi-Language',
        timeEstimateSec: 900,
        verificationStatus: VerificationStatus.VERIFIED,
        reviewState: 'VERIFIED',
        companySlugs: ['google', 'amazon', 'microsoft', 'adobe', 'google'],
        topicIds: ['t1', 't2', 't1'],
        tags: ['Frequently Asked'],
        roleTags: [],
        timeLimitMs: 2000,
        memoryLimitMb: 256,
        executionMode: 'STDIN_STDOUT',
        sourceType: 'ADMIN_CREATED',
        contentType: 'PRACTICE_ORIGINAL' as never,
        isDailyChallenge: false,
        testCases: [
          {
            input: '[2,7,11,15],9',
            expectedOutput: '[0,1]',
            isSample: true,
            isHidden: false,
            weight: 1,
            comparisonMode: 'TRIM',
          },
          {
            input: '[3,2,4],6',
            expectedOutput: '[1,2]',
            isSample: false,
            isHidden: true,
            weight: 2,
            comparisonMode: 'TRIM',
          },
        ],
      },
      { isDevBypass: true },
    );

    expect(createMock).toHaveBeenCalledTimes(1);
    expect(qcCreateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.arrayContaining([
          { questionId: 'q-uuid-1', companyId: 'c1' },
          { questionId: 'q-uuid-1', companyId: 'c4' },
        ]),
      }),
    );
    expect(qtCreateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: [
          { questionId: 'q-uuid-1', topicId: 't1' },
          { questionId: 'q-uuid-1', topicId: 't2' },
        ],
      }),
    );
    // Ensure hidden test case is NOT leaked into sampleCases
    expect(saved.sampleCases).toEqual([{ input: '[2,7,11,15],9', output: '[0,1]' }]);
    expect(saved.testCases).toHaveLength(2);
  });

  it('prevents deleting a used topic without replacement reassignment', async () => {
    const mockPrisma = {
      topic: { findUnique: jest.fn().mockResolvedValue({ id: 't1', name: 'Arrays' }) },
      question: { count: jest.fn().mockResolvedValue(4) },
      questionTopic: { count: jest.fn().mockResolvedValue(4) },
    } as unknown as PrismaService;

    const service = new AdminService(mockPrisma);
    await expect(
      service.deleteTopic('t1', undefined, { isDevBypass: true }),
    ).rejects.toThrow(BadRequestException);
  });

  it('validates bulk CSV import rows, rejects unknown companies and duplicates without failing valid preview', async () => {
    const mockPrisma = {
      company: { findMany: jest.fn().mockResolvedValue([{ slug: 'google', name: 'Google', aliases: [] }]) },
      topic: { findMany: jest.fn().mockResolvedValue([{ id: '11111111-1111-4111-8111-111111111111', slug: 'arrays', name: 'Arrays' }]) },
      question: { findMany: jest.fn().mockResolvedValue([]) },
    } as unknown as PrismaService;

    const service = new AdminService(mockPrisma);
    const csv = `title,statement,format,difficulty,categorySlug,companies,topics,options,correctAnswer,explanation,status
"Valid Array Problem","Find max element in array.","MCQ","BEGINNER","dsa","Google","Arrays","A:O(1)|B:O(n)","B","Linear scan","DRAFT"
"Invalid Co Problem","Some problem statement here.","MCQ","BEGINNER","dsa","NonExistentCorp","Arrays","A:1|B:2","A","Exp","DRAFT"`;

    const preview = await service.importQuestions(
      { format: 'csv', data: csv, dryRun: true },
      { isDevBypass: true },
    );

    expect(preview.totalRows).toBe(2);
    expect(preview.validCount).toBe(1);
    expect(preview.invalidCount).toBe(1);
    expect(preview.rows[1]?.errors.join(' ')).toContain('Unknown company');
    const row = { title: 'Garden area', statement: 'Determine the area of a rectangular garden.',
      format: 'CODING', companies: [' Google '], topics: [' Arrays '], attributionText: 'Example credit' };
    const result = await service.importQuestions(
      { format: 'json', data: [row, row], dryRun: true }, { isDevBypass: true },
    );
    expect(result.rows[0]?.normalizedPayload?.attributionText).toBe('Example credit');
    expect(result.duplicateCount).toBe(1);
    expect(result.importedCount).toBe(0);
  });

  it('rejects invalid input before fetching or writing questions', async () => {
    const service = new AdminService({} as PrismaService);
    for (const data of ['{', '[null]', '[]', '[true]']) {
      await expect(service.importQuestions({ format: 'json', data }, { isDevBypass: true }))
        .rejects.toThrow(BadRequestException);
    }
    await expect(service.importQuestions({ format: 'csv', data: 'title,topics\n"unfinished' }, { isDevBypass: true }))
      .rejects.toThrow(BadRequestException);
  });
});
