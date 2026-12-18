import { accountKey } from '../practice/learner-key';
import {
  BadRequestException,
  ForbiddenException,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  NotFoundException,
  Optional,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type {
  CodeExecutionStatus,
  CodeLanguageKey,
  CodeSubmissionDto,
  CodeSubmissionHistoryItem,
  CodeTestCaseResultDto,
  DailyChallengeCompletionPayload,
  DifficultyLevel,
  RunCodeInput,
  SubmitCodeInput,
} from '@hyrkode/shared';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { RedisService } from '../../infrastructure/redis/redis.service';
import { XpLedgerService } from '../leaderboard/xp-ledger.service';
import { DailyChallengeService } from '../practice/daily-challenge.service';
import { WalletService } from '../wallet/wallet.service';
import { CodeHarnessService } from './code-harness.service';
import {
  CodeLanguagesService,
  type ResolvedLanguageRuntime,
} from './code-languages.service';
import {
  Judge0ClientService,
  type Judge0DecodedResult,
  type Judge0SubmissionPayload,
} from './judge0-client.service';

interface ExecutionCaseSpec {
  index: number;
  isSample: boolean;
  isHidden: boolean;
  stdin: string;
  expectedOutput: string | null;
  comparisonMode: string;
}

function normalizeOutput(raw: string | null | undefined): string {
  return (raw ?? '').replace(/\r\n/g, '\n').trim();
}

function outputsMatch(
  actualRaw: string | null | undefined,
  expectedRaw: string,
  comparisonMode: string,
): boolean {
  if (comparisonMode === 'EXACT') {
    return (actualRaw ?? '') === expectedRaw;
  }
  const actual = normalizeOutput(actualRaw);
  const expected = normalizeOutput(expectedRaw);
  if (actual === expected) return true;

  // Normalize compact JSON arrays/booleans e.g. "[0, 1]" vs "[0,1]"
  try {
    const aJson = JSON.parse(actual);
    const eJson = JSON.parse(expected);
    return JSON.stringify(aJson) === JSON.stringify(eJson);
  } catch {
    return false;
  }
}

@Injectable()
export class CodeExecutionService {
  private readonly logger = new Logger(CodeExecutionService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly config: ConfigService,
    private readonly languagesService: CodeLanguagesService,
    private readonly harnessService: CodeHarnessService,
    private readonly judge0: Judge0ClientService,
    private readonly xpLedger: XpLedgerService,
    @Optional() private readonly walletService?: WalletService,
    @Optional() private readonly dailyChallengeService?: DailyChallengeService,
  ) {}

  private async enforceRateLimit(userId: string, ipAddress?: string): Promise<void> {
    const maxPerMin =
      this.config.get<number>('CODE_EXEC_RATE_LIMIT_PER_MIN') ?? 20;
    const keys = [`ratelimit:code:user:${userId}`];
    if (ipAddress) {
      keys.push(`ratelimit:code:ip:${ipAddress}`);
    }

    for (const key of keys) {
      try {
        const client = this.redis.getClient();
        if (client.status === 'wait') await client.connect();
        const count = await client.incr(key);
        if (count === 1) {
          await client.expire(key, 60);
        }
        if (count > maxPerMin) {
          throw new HttpException(
            {
              success: false,
              code: 'RATE_LIMIT_EXCEEDED',
              message:
                'Too many code execution requests. Please wait a minute before trying again.',
            },
            HttpStatus.TOO_MANY_REQUESTS,
          );
        }
      } catch (error) {
        if (error instanceof HttpException) throw error;
      }
    }
  }

  private validatePayloadLimits(
    lang: ResolvedLanguageRuntime,
    sourceCode: string,
    customInput?: string,
  ): void {
    if (!lang.isEnabled) {
      throw new ServiceUnavailableException(
        lang.availabilityMessage ?? `${lang.displayName} is currently unavailable.`,
      );
    }
    if (Buffer.byteLength(sourceCode, 'utf8') > lang.limits.maxSourceBytes) {
      throw new BadRequestException(
        `Source code exceeds maximum size of ${Math.round(lang.limits.maxSourceBytes / 1024)} KB.`,
      );
    }
    if (
      customInput !== undefined &&
      Buffer.byteLength(customInput, 'utf8') > lang.limits.maxStdinBytes
    ) {
      throw new BadRequestException(
        `Input exceeds maximum size of ${Math.round(lang.limits.maxStdinBytes / 1024)} KB.`,
      );
    }
  }

  async runCode(
    userId: string,
    input: RunCodeInput,
    ipAddress?: string,
    wait = false,
  ): Promise<CodeSubmissionDto> {
    await this.enforceRateLimit(userId, ipAddress);
    const lang = await this.languagesService.resolveLanguageOrThrow(input.language);
    this.validatePayloadLimits(lang, input.sourceCode, input.customInput);

    let question: {
      id: string;
      slug: string;
      title: string;
      difficulty: DifficultyLevel;
      companySlugs: string[];
      isDailyChallenge: boolean;
      executionMode: string;
      harnessConfig: unknown;
      explanation: string | null;
    } | null = null;
    let cases: ExecutionCaseSpec[] = [];
    let compiledSource = input.sourceCode;

    if (input.questionSlug) {
      const foundQuestion = await this.prisma.question.findFirst({
        where: { slug: input.questionSlug, verificationStatus: 'VERIFIED' },
        select: {
          id: true,
          slug: true,
          title: true,
          difficulty: true,
          companySlugs: true,
          isDailyChallenge: true,
          executionMode: true,
          harnessConfig: true,
          explanation: true,
        },
      });
      if (!foundQuestion) {
        throw new NotFoundException(`Question "${input.questionSlug}" not found`);
      }
      question = {
        ...foundQuestion,
        difficulty: foundQuestion.difficulty as DifficultyLevel,
      };

      const problemKey = (
        question.harnessConfig as { problemKey?: string } | null
      )?.problemKey;
      const shouldWrapHarness =
        question.executionMode === 'FUNCTION_HARNESS' &&
        Boolean(problemKey) &&
        !this.harnessService.hasStandaloneEntrypoint(
          lang.key,
          input.sourceCode,
        );

      if (shouldWrapHarness && problemKey) {
        compiledSource = this.harnessService.wrapForProblem(
          problemKey,
          lang.key,
          input.sourceCode,
        );
      }

      const hasCustomInput =
        input.customInput !== undefined && input.customInput.trim().length > 0;
      if (hasCustomInput && !input.useSampleCase) {
        cases = [
          {
            index: 1,
            isSample: false,
            isHidden: false,
            stdin: input.customInput ?? '',
            expectedOutput: null,
            comparisonMode: 'TRIM',
          },
        ];
      } else {
        const sampleCases = await this.prisma.codeTestCase.findMany({
          where: { questionId: question.id, isSample: true },
          orderBy: { orderIndex: 'asc' },
        });
        if (sampleCases.length > 0 && shouldWrapHarness) {
          cases = sampleCases.map((sc, idx) => ({
            index: idx + 1,
            isSample: true,
            isHidden: false,
            stdin: sc.input,
            expectedOutput: sc.expectedOutput,
            comparisonMode: sc.comparisonMode,
          }));
        } else {
          cases = [
            {
              index: 1,
              isSample: false,
              isHidden: false,
              stdin: input.customInput ?? sampleCases[0]?.input ?? '',
              expectedOutput: null,
              comparisonMode: 'TRIM',
            },
          ];
        }
      }
    } else {
      cases = [
        {
          index: 1,
          isSample: false,
          isHidden: false,
          stdin: input.customInput ?? '',
          expectedOutput: null,
          comparisonMode: 'TRIM',
        },
      ];
    }

    return this.dispatchExecution({
      userId,
      lang,
      executionType: 'RUN',
      rawSourceCode: input.sourceCode,
      compiledSourceCode: compiledSource,
      customInput: input.customInput ?? null,
      question,
      cases,
      wait,
    });
  }

  async submitCode(
    userId: string,
    input: SubmitCodeInput,
    ipAddress?: string,
    wait = false,
  ): Promise<CodeSubmissionDto> {
    await this.enforceRateLimit(userId, ipAddress);
    const lang = await this.languagesService.resolveLanguageOrThrow(input.language);
    this.validatePayloadLimits(lang, input.sourceCode);

    const question = await this.prisma.question.findFirst({
      where: { slug: input.questionSlug, verificationStatus: 'VERIFIED' },
      select: {
        id: true,
        slug: true,
        title: true,
        difficulty: true,
        companySlugs: true,
        isDailyChallenge: true,
        executionMode: true,
        harnessConfig: true,
        explanation: true,
        starterCode: true,
      },
    });
    if (!question) {
      throw new NotFoundException(`Question "${input.questionSlug}" not found`);
    }

    const starterMap = question.starterCode as Record<string, string> | null;
    const starter = starterMap?.[lang.key]?.trim() ?? '';
    if (starter && input.sourceCode.trim() === starter) {
      throw new BadRequestException(
        'Please write your solution inside the starter template before submitting.',
      );
    }

    const dbCases = await this.prisma.codeTestCase.findMany({
      where: { questionId: question.id },
      orderBy: { orderIndex: 'asc' },
    });
    if (dbCases.length === 0) {
      throw new BadRequestException(
        'No automated test suite is configured for this problem yet.',
      );
    }

    const problemKey = (question.harnessConfig as { problemKey?: string } | null)
      ?.problemKey;
    const compiledSource =
      question.executionMode === 'FUNCTION_HARNESS' && problemKey
        ? this.harnessService.wrapForProblem(
            problemKey,
            lang.key,
            input.sourceCode,
          )
        : input.sourceCode;

    const cases: ExecutionCaseSpec[] = dbCases.map((tc, idx) => ({
      index: idx + 1,
      isSample: tc.isSample,
      isHidden: tc.isHidden,
      stdin: tc.input,
      expectedOutput: tc.expectedOutput,
      comparisonMode: tc.comparisonMode,
    }));

    const assignedDaily = this.dailyChallengeService
      ? await this.dailyChallengeService.getOrAssignDailyChallenge()
      : null;

    return this.dispatchExecution({
      userId,
      lang,
      executionType: 'SUBMIT',
      activeSeconds: input.activeSeconds,
      rawSourceCode: input.sourceCode,
      compiledSourceCode: compiledSource,
      customInput: null,
      question: {
        ...question,
        isDailyChallenge: assignedDaily
          ? assignedDaily.questionId === question.id
          : question.isDailyChallenge,
        difficulty: question.difficulty as DifficultyLevel,
      },
      cases,
      wait,
    });
  }

  private async dispatchExecution(params: {
    userId: string;
    lang: ResolvedLanguageRuntime;
    executionType: 'RUN' | 'SUBMIT';
    activeSeconds?: number;
    rawSourceCode: string;
    compiledSourceCode: string;
    customInput: string | null;
    question: {
      id: string;
      slug: string;
      title: string;
      difficulty: DifficultyLevel;
      companySlugs: string[];
      isDailyChallenge: boolean;
      explanation: string | null;
    } | null;
    cases: ExecutionCaseSpec[];
    wait: boolean;
  }): Promise<CodeSubmissionDto> {
    const submission = await this.prisma.codeSubmission.create({
      data: {
        userId: params.userId,
        questionId: params.question?.id ?? null,
        languageKey: params.lang.key,
        judge0LanguageId: params.lang.judge0LanguageId,
        executionType: params.executionType,
        sourceCode: params.rawSourceCode,
        customInput: params.customInput,
        status: 'PROCESSING',
        totalCount: params.cases.length,
        passedCount: 0,
      },
    });

    const payloads: Judge0SubmissionPayload[] = params.cases.map((c) => ({
      languageId: params.lang.judge0LanguageId,
      sourceCode: params.compiledSourceCode,
      stdin: c.stdin,
      cpuTimeLimitSec: params.lang.limits.cpuTimeLimitSec,
      wallTimeLimitSec: params.lang.limits.wallTimeLimitSec,
      memoryLimitKb: params.lang.limits.memoryLimitKb,
    }));

    let tokens: string[];
    try {
      tokens = await this.judge0.createBatchSubmissions(payloads);
      await this.prisma.codeSubmission.update({
        where: { id: submission.id },
        data: { judge0Tokens: tokens },
      });
    } catch (error) {
      const reason =
        error instanceof Error ? error.message : 'Execution engine unreachable';
      this.logger.error(
        JSON.stringify({
          event: 'judge0_dispatch_failed',
          submissionId: submission.id,
          language: params.lang.key,
          reason,
        }),
      );
      await this.prisma.codeSubmission.update({
        where: { id: submission.id },
        data: {
          status: 'INTERNAL_ERROR',
          stderr:
            'Code execution service could not queue the job right now. Please try again.',
          completedAt: new Date(),
        },
      });
      throw new ServiceUnavailableException(
        'Code execution engine is temporarily unavailable.',
      );
    }

    const finalizePromise = this.pollAndFinalize({
      submissionId: submission.id,
      userId: params.userId,
      lang: params.lang,
      executionType: params.executionType,
      activeSeconds: params.activeSeconds,
      rawSourceCode: params.rawSourceCode,
      tokens,
      cases: params.cases,
      question: params.question,
    });

    if (params.wait) {
      return finalizePromise;
    }

    // Background execution: returns immediately while polling continues asynchronously
    void finalizePromise.catch((err) => {
      this.logger.error(
        JSON.stringify({
          event: 'submission_poll_unhandled',
          submissionId: submission.id,
          error: err instanceof Error ? err.message : String(err),
        }),
      );
    });

    return {
      id: submission.id,
      questionSlug: params.question?.slug ?? null,
      questionTitle: params.question?.title ?? null,
      language: params.lang.key,
      languageName: params.lang.displayName,
      compilerVersion: params.lang.compilerVersion,
      executionType: params.executionType,
      status: 'PROCESSING',
      stdout: null,
      stderr: null,
      compileOutput: null,
      executionTimeSec: null,
      memoryKb: null,
      passedCount: 0,
      totalCount: params.cases.length,
      testResults: [],
      createdAt: submission.createdAt.toISOString(),
      completedAt: null,
    };
  }

  private async pollAndFinalize(params: {
    submissionId: string;
    userId: string;
    lang: ResolvedLanguageRuntime;
    executionType: 'RUN' | 'SUBMIT';
    activeSeconds?: number;
    rawSourceCode: string;
    tokens: string[];
    cases: ExecutionCaseSpec[];
    question: {
      id: string;
      slug: string;
      title: string;
      difficulty: DifficultyLevel;
      companySlugs: string[];
      isDailyChallenge: boolean;
      explanation: string | null;
    } | null;
  }): Promise<CodeSubmissionDto> {
    let judgeResults: Judge0DecodedResult[];
    try {
      judgeResults = await this.judge0.pollBatchUntilComplete(
        params.tokens,
        params.lang.limits.memoryLimitKb,
      );
    } catch (error) {
      const updated = await this.prisma.codeSubmission.update({
        where: { id: params.submissionId },
        data: {
          status: 'INTERNAL_ERROR',
          stderr:
            error instanceof Error
              ? error.message
              : 'Execution status polling failed.',
          completedAt: new Date(),
        },
      });
      return this.toDto(
        updated,
        params.lang,
        params.question,
        [],
      );
    }

    const testResults: CodeTestCaseResultDto[] = [];
    let passedCount = 0;
    let maxTimeSec: number | null = null;
    let maxMemoryKb: number | null = null;
    let firstCompileOutput: string | null = null;
    let firstStderr: string | null = null;
    let firstStdout: string | null = null;
    let overallStatus: CodeExecutionStatus = 'ACCEPTED';

    const statusPriority: CodeExecutionStatus[] = [
      'COMPILATION_ERROR',
      'MEMORY_LIMIT_EXCEEDED',
      'TIME_LIMIT_EXCEEDED',
      'RUNTIME_ERROR',
      'INTERNAL_ERROR',
      'WRONG_ANSWER',
      'PROCESSING',
      'ACCEPTED',
    ];

    for (let i = 0; i < params.cases.length; i++) {
      const spec = params.cases[i]!;
      const res = judgeResults[i];
      let caseStatus: CodeExecutionStatus = res?.mappedStatus ?? 'INTERNAL_ERROR';
      let passed = false;

      if (caseStatus === 'ACCEPTED') {
        if (spec.expectedOutput !== null) {
          passed = outputsMatch(
            res?.stdout,
            spec.expectedOutput,
            spec.comparisonMode,
          );
          if (!passed) {
            caseStatus = 'WRONG_ANSWER';
          }
        } else {
          passed = true;
        }
      }

      if (passed) passedCount++;
      if (res?.timeSec !== null && res?.timeSec !== undefined) {
        maxTimeSec =
          maxTimeSec === null ? res.timeSec : Math.max(maxTimeSec, res.timeSec);
      }
      if (res?.memoryKb !== null && res?.memoryKb !== undefined) {
        maxMemoryKb =
          maxMemoryKb === null ? res.memoryKb : Math.max(maxMemoryKb, res.memoryKb);
      }
      if (!firstCompileOutput && res?.compileOutput) {
        firstCompileOutput = res.compileOutput;
      }
      if (!firstStderr && (res?.stderr || res?.message)) {
        firstStderr = [res.stderr, res.message].filter(Boolean).join('\n');
      }
      if (firstStdout === null && !spec.isHidden && res?.stdout !== null && res?.stdout !== undefined) {
        firstStdout = res.stdout;
      }

      if (
        statusPriority.indexOf(caseStatus) < statusPriority.indexOf(overallStatus)
      ) {
        overallStatus = caseStatus;
      }

      // Redact input / expected / actual outputs for hidden test cases
      testResults.push({
        index: spec.index,
        isSample: spec.isSample,
        isHidden: spec.isHidden,
        passed,
        status: caseStatus,
        executionTimeSec: res?.timeSec ?? null,
        memoryKb: res?.memoryKb ?? null,
        ...(spec.isHidden
          ? {}
          : {
              input: spec.stdin,
              ...(spec.expectedOutput !== null
                ? { expectedOutput: spec.expectedOutput }
                : {}),
              actualOutput: res?.stdout ?? '',
              stderr: res?.stderr ?? null,
            }),
      });
    }

    const completedAt = new Date();
    const updated = await this.prisma.codeSubmission.update({
      where: { id: params.submissionId },
      data: {
        status: overallStatus,
        stdout: firstStdout,
        stderr: firstStderr,
        compileOutput: firstCompileOutput,
        executionTimeSec: maxTimeSec,
        memoryKb: maxMemoryKb,
        passedCount,
        totalCount: params.cases.length,
        testResults: testResults as unknown as object,
        completedAt,
      },
    });

    let xpAwarded = 0;
    let walletPointsAwarded = 0;
    let dailyChallengeCompleted: DailyChallengeCompletionPayload | undefined;
    if (params.executionType === 'SUBMIT' && params.question &&
        overallStatus !== 'INTERNAL_ERROR' && overallStatus !== 'PROCESSING') {
      const isAccepted = overallStatus === 'ACCEPTED';
      await this.prisma.practiceAttempt.create({
        data: {
          learnerKey: accountKey(params.userId),
          activeSeconds: params.activeSeconds,
          questionId: params.question.id,
          submittedCode: params.rawSourceCode,
          language: params.lang.key,
          isCorrect: isAccepted,
          status: isAccepted ? 'SOLVED' : 'ATTEMPTED',
        },
      });
      if (isAccepted) {
        if (this.walletService) {
          const walletRes = await this.walletService.awardFirstSolveReward({
            userId: params.userId,
            questionId: params.question.id,
            submissionId: updated.id,
          });
          walletPointsAwarded = walletRes.pointsAwarded;
        }
        if (this.dailyChallengeService) {
          const potdOutcome = await this.dailyChallengeService.recordCompletion({
            learnerKey: accountKey(params.userId),
            userId: params.userId,
            questionId: params.question.id,
            submissionId: updated.id,
          });
          if (potdOutcome.newlyCompleted) {
            dailyChallengeCompleted = {
              dateKey: potdOutcome.dateKey,
              streakCount: potdOutcome.streakCount,
              coinsAwarded: potdOutcome.coinsAwarded,
              questionTitle: params.question.title,
            };
          }
        }
      }
      const xpRes = await this.xpLedger.recordAttemptOutcome({
        userId: params.userId,
        questionId: params.question.id,
        difficulty: params.question.difficulty,
        isCorrect: isAccepted,
        isCoding: true,
        isDailyChallenge: params.question.isDailyChallenge,
        companySlugs: params.question.companySlugs,
      });
      xpAwarded = xpRes.xpAwarded;
    }

    return this.toDto(
      updated,
      params.lang,
      params.question,
      testResults,
      xpAwarded,
      walletPointsAwarded,
      dailyChallengeCompleted,
    );
  }

  private redactStoredTestResults(
    raw: unknown,
  ): CodeTestCaseResultDto[] {
    if (!Array.isArray(raw)) return [];
    return raw.map((item) => {
      const r = item as CodeTestCaseResultDto;
      if (r.isHidden) {
        return {
          index: r.index,
          isSample: r.isSample,
          isHidden: true,
          passed: r.passed,
          status: r.status,
          executionTimeSec: r.executionTimeSec ?? null,
          memoryKb: r.memoryKb ?? null,
        };
      }
      return r;
    });
  }

  private toDto(
    row: {
      id: string;
      languageKey: string;
      executionType: string;
      status: string;
      stdout: string | null;
      stderr: string | null;
      compileOutput: string | null;
      executionTimeSec: number | null;
      memoryKb: number | null;
      passedCount: number;
      totalCount: number;
      createdAt: Date;
      completedAt: Date | null;
    },
    lang: Pick<ResolvedLanguageRuntime, 'key' | 'displayName' | 'compilerVersion'>,
    question: { slug: string; title: string; explanation: string | null } | null,
    testResults: CodeTestCaseResultDto[],
    xpAwarded = 0,
    walletPointsAwarded = 0,
    dailyChallengeCompleted?: DailyChallengeCompletionPayload,
  ): CodeSubmissionDto {
    return {
      id: row.id,
      questionSlug: question?.slug ?? null,
      questionTitle: question?.title ?? null,
      language: lang.key,
      languageName: lang.displayName,
      compilerVersion: lang.compilerVersion,
      executionType: row.executionType as 'RUN' | 'SUBMIT',
      status: row.status as CodeExecutionStatus,
      stdout: row.stdout,
      stderr: row.stderr,
      compileOutput: row.compileOutput,
      executionTimeSec: row.executionTimeSec,
      memoryKb: row.memoryKb,
      passedCount: row.passedCount,
      totalCount: row.totalCount,
      testResults,
      createdAt: row.createdAt.toISOString(),
      completedAt: row.completedAt ? row.completedAt.toISOString() : null,
      ...(row.status === 'ACCEPTED' && row.executionType === 'SUBMIT' && question?.explanation
        ? { explanation: question.explanation }
        : {}),
      ...(xpAwarded > 0 ? { xpAwarded } : {}),
      ...(walletPointsAwarded > 0 ? { walletPointsAwarded } : {}),
      ...(dailyChallengeCompleted ? { dailyChallengeCompleted } : {}),
    };
  }

  async getSubmission(
    userId: string,
    submissionId: string,
  ): Promise<CodeSubmissionDto> {
    const row = await this.prisma.codeSubmission.findUnique({
      where: { id: submissionId },
      include: {
        question: { select: { slug: true, title: true, explanation: true } },
      },
    });
    if (!row) {
      throw new NotFoundException('Submission not found');
    }
    if (row.userId !== userId) {
      throw new ForbiddenException('You do not have access to this submission');
    }
    const langCfg = await this.prisma.codeLanguageConfig.findUnique({
      where: { key: row.languageKey },
    });

    let walletPointsAwarded = 0;
    let dailyChallengeCompleted: DailyChallengeCompletionPayload | undefined;
    if (row.status === 'ACCEPTED' && row.executionType === 'SUBMIT') {
      const [rewardRow, completionRow] = await Promise.all([
        this.prisma.userQuestionReward?.findFirst
          ? this.prisma.userQuestionReward.findFirst({
              where: { submissionId: row.id },
              select: { pointsAwarded: true },
            })
          : Promise.resolve(null),
        this.prisma.dailyChallengeCompletion?.findUnique
          ? this.prisma.dailyChallengeCompletion.findUnique({
              where: { submissionId: row.id },
              select: { dateKey: true, streakCount: true, coinsAwarded: true },
            })
          : Promise.resolve(null),
      ]);
      walletPointsAwarded = rewardRow?.pointsAwarded ?? 0;
      if (completionRow) {
        dailyChallengeCompleted = {
          dateKey: completionRow.dateKey,
          streakCount: completionRow.streakCount,
          coinsAwarded: completionRow.coinsAwarded,
          questionTitle: row.question?.title ?? '',
        };
      }
    }

    return this.toDto(
      row,
      {
        key: row.languageKey as CodeLanguageKey,
        displayName: langCfg?.displayName ?? row.languageKey,
        compilerVersion: langCfg?.compilerVersion ?? '',
      },
      row.question,
      this.redactStoredTestResults(row.testResults),
      0,
      walletPointsAwarded,
      dailyChallengeCompleted,
    );
  }

  async getSubmissionHistory(
    userId: string,
    questionSlug?: string,
  ): Promise<CodeSubmissionHistoryItem[]> {
    const [rows, langs] = await Promise.all([
      this.prisma.codeSubmission.findMany({
        where: {
          userId,
          ...(questionSlug ? { question: { slug: questionSlug } } : {}),
        },
        orderBy: { createdAt: 'desc' },
        take: 25,
        include: {
          question: { select: { slug: true, title: true } },
        },
      }),
      this.prisma.codeLanguageConfig.findMany({
        select: { key: true, displayName: true },
      }),
    ]);

    const nameMap = new Map(langs.map((l) => [l.key, l.displayName]));

    return rows.map((row) => ({
      id: row.id,
      questionSlug: row.question?.slug ?? null,
      questionTitle: row.question?.title ?? null,
      language: row.languageKey as CodeLanguageKey,
      languageName: nameMap.get(row.languageKey) ?? row.languageKey,
      executionType: row.executionType as 'RUN' | 'SUBMIT',
      status: row.status as CodeExecutionStatus,
      executionTimeSec: row.executionTimeSec,
      memoryKb: row.memoryKb,
      passedCount: row.passedCount,
      totalCount: row.totalCount,
      createdAt: row.createdAt.toISOString(),
    }));
  }
}
