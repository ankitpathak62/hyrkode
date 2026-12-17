import {
  BadRequestException,
  ForbiddenException,
  UnauthorizedException,
  type ExecutionContext,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  SUPPORTED_CODE_LANGUAGE_ORDER,
  type CodeLanguageKey,
} from '@hyrkode/shared';
import type { PrismaService } from '../../infrastructure/prisma/prisma.service';
import type { RedisService } from '../../infrastructure/redis/redis.service';
import type { AuthService } from '../auth/auth.service';
import { CodeExecutionAuthGuard } from '../auth/code-execution-auth.guard';
import type { XpLedgerService } from '../leaderboard/xp-ledger.service';
import { CodeExecutionService } from './code-execution.service';
import { CodeHarnessService } from './code-harness.service';
import type { CodeLanguagesService } from './code-languages.service';
import type { Judge0ClientService } from './judge0-client.service';

function makeExecutionContext(
  cookies: Record<string, string> = {},
  headers: Record<string, string> = {},
): ExecutionContext {
  const req = { cookies, headers, user: undefined };
  return {
    switchToHttp: () => ({
      getRequest: () => req,
    }),
  } as unknown as ExecutionContext;
}

describe('CodeExecutionAuthGuard & CodeExecutionService', () => {
  it('rejects unauthenticated, expired, and inactive accounts with AUTHENTICATION_REQUIRED', async () => {
    const authService = {
      verifyAccessToken: jest.fn((token: string) => {
        if (token === 'expired') throw new Error('jwt expired');
        if (token === 'revoked-sid') {
          return { sub: 'user-1', role: 'STUDENT', sid: 'sess-revoked' };
        }
        return { sub: 'user-1', role: 'STUDENT', sid: 'sess-active' };
      }),
    } as unknown as AuthService;

    const prisma = {
      user: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'user-1',
          isActive: true,
          deletedAt: null,
        }),
      },
      userSession: {
        findUnique: jest.fn().mockImplementation(({ where }: { where: { id: string } }) =>
          where.id === 'sess-revoked'
            ? Promise.resolve({ revokedAt: new Date(), expiresAt: new Date(Date.now() + 60000) })
            : Promise.resolve({ revokedAt: null, expiresAt: new Date(Date.now() + 60000) }),
        ),
      },
    } as unknown as PrismaService;

    const guard = new CodeExecutionAuthGuard(authService, prisma);

    // 1. Missing token
    await expect(guard.canActivate(makeExecutionContext())).rejects.toThrow(
      UnauthorizedException,
    );

    // 2. Expired token
    await expect(
      guard.canActivate(makeExecutionContext({ pf_access_token: 'expired' })),
    ).rejects.toMatchObject({
      response: {
        success: false,
        code: 'AUTHENTICATION_REQUIRED',
      },
    });

    // 3. Revoked / logged-out session sid
    await expect(
      guard.canActivate(makeExecutionContext({ pf_access_token: 'revoked-sid' })),
    ).rejects.toThrow(UnauthorizedException);

    // 4. Inactive / deleted account
    (prisma.user.findUnique as jest.Mock).mockResolvedValueOnce({
      id: 'user-1',
      isActive: false,
      deletedAt: null,
    });
    await expect(
      guard.canActivate(makeExecutionContext({ pf_access_token: 'valid' })),
    ).rejects.toThrow(UnauthorizedException);

    // 5. Valid active account + non-revoked session
    await expect(
      guard.canActivate(makeExecutionContext({ pf_access_token: 'valid' })),
    ).resolves.toBe(true);
  });

  it('builds Two Sum harnesses for all 10 supported languages', () => {
    const harness = new CodeHarnessService();
    for (const lang of SUPPORTED_CODE_LANGUAGE_ORDER) {
      const wrapped = harness.wrapForProblem('two_sum', lang, '// user-fn');
      expect(wrapped).toContain('// user-fn');
      expect(wrapped.length).toBeGreaterThan(40);
    }
  });

  it('redacts hidden test case inputs and expected outputs, and enforces IDOR ownership', async () => {
    const mockRedisClient = {
      incr: jest.fn().mockResolvedValue(1),
      expire: jest.fn().mockResolvedValue(1),
    };
    const redis = { getClient: () => mockRedisClient } as unknown as RedisService;
    const config = {
      get: jest.fn().mockReturnValue(20),
    } as unknown as ConfigService;

    const languagesService = {
      resolveLanguageOrThrow: jest.fn().mockResolvedValue({
        key: 'python' as CodeLanguageKey,
        displayName: 'Python',
        displayOrder: 4,
        judge0LanguageId: 113,
        compilerVersion: '3.14.0',
        monacoLanguage: 'python',
        fileExtension: 'py',
        defaultStarterCode: '',
        isEnabled: true,
        availabilityMessage: null,
        limits: {
          cpuTimeLimitSec: 3,
          wallTimeLimitSec: 8,
          memoryLimitKb: 262144,
          maxSourceBytes: 65536,
          maxStdinBytes: 32768,
        },
      }),
    } as unknown as CodeLanguagesService;

    const prisma = {
      question: {
        findFirst: jest.fn().mockResolvedValue({
          id: 'q-1',
          slug: 'two-sum-indices',
          title: 'Two Sum',
          difficulty: 'BEGINNER',
          companySlugs: ['google'],
          isDailyChallenge: true,
          executionMode: 'FUNCTION_HARNESS',
          harnessConfig: { problemKey: 'two_sum' },
          explanation: 'Hash map',
          starterCode: { python: 'starter' },
        }),
        update: jest.fn().mockResolvedValue({}),
      },
      codeTestCase: {
        findMany: jest.fn().mockResolvedValue([
          {
            orderIndex: 1,
            input: '4\n2 7 11 15\n9',
            expectedOutput: '[0,1]',
            isSample: true,
            isHidden: false,
            comparisonMode: 'TRIM',
          },
          {
            orderIndex: 2,
            input: 'secret-input',
            expectedOutput: '[2,4]',
            isSample: false,
            isHidden: true,
            comparisonMode: 'TRIM',
          },
        ]),
      },
      codeSubmission: {
        create: jest.fn().mockResolvedValue({
          id: 'sub-1',
          createdAt: new Date('2026-12-01T00:00:00.000Z'),
        }),
        update: jest.fn().mockImplementation(async ({ data }) => ({
          id: 'sub-1',
          languageKey: 'python',
          executionType: 'SUBMIT',
          createdAt: new Date('2026-12-01T00:00:00.000Z'),
          ...data,
        })),
        findUnique: jest.fn().mockResolvedValue({
          id: 'sub-1',
          userId: 'user-1',
          languageKey: 'python',
          executionType: 'SUBMIT',
          status: 'ACCEPTED',
          stdout: '[0,1]',
          stderr: null,
          compileOutput: null,
          executionTimeSec: 0.05,
          memoryKb: 12000,
          passedCount: 2,
          totalCount: 2,
          testResults: [
            {
              index: 2,
              isSample: false,
              isHidden: true,
              passed: true,
              status: 'ACCEPTED',
              executionTimeSec: 0.05,
              memoryKb: 12000,
              input: 'should-be-stripped',
              expectedOutput: 'should-be-stripped',
              actualOutput: 'should-be-stripped',
            },
          ],
          createdAt: new Date(),
          completedAt: new Date(),
          question: { slug: 'two-sum-indices', title: 'Two Sum', explanation: 'Hash' },
        }),
      },
      codeLanguageConfig: {
        findUnique: jest.fn().mockResolvedValue({
          key: 'python',
          displayName: 'Python',
          compilerVersion: '3.14.0',
        }),
      },
      practiceAttempt: {
        create: jest.fn().mockResolvedValue({ id: 'att-1' }),
      },
    } as unknown as PrismaService;

    const judge0 = {
      createBatchSubmissions: jest.fn().mockResolvedValue(['tok-1', 'tok-2']),
      pollBatchUntilComplete: jest.fn().mockResolvedValue([
        {
          token: 'tok-1',
          statusId: 3,
          statusDescription: 'Accepted',
          mappedStatus: 'ACCEPTED',
          stdout: '[0,1]\n',
          stderr: null,
          compileOutput: null,
          message: null,
          timeSec: 0.03,
          memoryKb: 10000,
        },
        {
          token: 'tok-2',
          statusId: 3,
          statusDescription: 'Accepted',
          mappedStatus: 'ACCEPTED',
          stdout: '[2,4]\n',
          stderr: null,
          compileOutput: null,
          message: null,
          timeSec: 0.04,
          memoryKb: 11000,
        },
      ]),
    } as unknown as Judge0ClientService;

    const xpLedger = {
      recordAttemptOutcome: jest.fn().mockResolvedValue({ xpAwarded: 20 }),
    } as unknown as XpLedgerService;

    const service = new CodeExecutionService(
      prisma,
      redis,
      config,
      languagesService,
      new CodeHarnessService(),
      judge0,
      xpLedger,
    );

    const result = await service.submitCode(
      'user-1',
      {
        questionSlug: 'two-sum-indices',
        activeSeconds: 112,
        language: 'python',
        sourceCode: 'class Solution:\n  def twoSum(self, nums, target): return [0,1]',
      },
      '127.0.0.1',
      true,
    );

    expect(result.status).toBe('ACCEPTED');
    expect(prisma.practiceAttempt.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        learnerKey: 'account:user-1', isCorrect: true, activeSeconds: 112,
      }),
    });
    expect(result.passedCount).toBe(2);
    expect(result.totalCount).toBe(2);
    expect(result.testResults[0]?.input).toContain('2 7 11 15');
    expect(result.testResults[1]?.isHidden).toBe(true);
    expect(result.testResults[1]?.input).toBeUndefined();
    expect(result.testResults[1]?.expectedOutput).toBeUndefined();
    expect(result.testResults[1]?.actualOutput).toBeUndefined();

    // IDOR enforcement
    await expect(service.getSubmission('other-user', 'sub-1')).rejects.toThrow(
      ForbiddenException,
    );

    // Oversized source rejection
    await expect(
      service.runCode('user-1', {
        language: 'python',
        sourceCode: 'x'.repeat(70000),
      }),
    ).rejects.toThrow(BadRequestException);
  });
});
