import { z } from 'zod';
import type { DailyChallengeCompletionPayload } from './practice';

export const SUPPORTED_CODE_LANGUAGE_ORDER = [
  'c',
  'cpp',
  'java',
  'python',
  'javascript',
  'typescript',
  'csharp',
  'go',
  'php',
  'rust',
] as const;

export const CodeLanguageKeySchema = z.enum(SUPPORTED_CODE_LANGUAGE_ORDER);
export type CodeLanguageKey = z.infer<typeof CodeLanguageKeySchema>;

export const CodeExecutionStatusSchema = z.enum([
  'PROCESSING',
  'ACCEPTED',
  'WRONG_ANSWER',
  'COMPILATION_ERROR',
  'RUNTIME_ERROR',
  'TIME_LIMIT_EXCEEDED',
  'MEMORY_LIMIT_EXCEEDED',
  'INTERNAL_ERROR',
]);
export type CodeExecutionStatus = z.infer<typeof CodeExecutionStatusSchema>;

export const ProblemExecutionModeSchema = z.enum([
  'STDIN_STDOUT',
  'FUNCTION_HARNESS',
]);
export type ProblemExecutionMode = z.infer<typeof ProblemExecutionModeSchema>;

export const RunCodeSchema = z.object({
  questionSlug: z.string().min(1).max(140).optional(),
  language: CodeLanguageKeySchema,
  sourceCode: z
    .string()
    .min(1, 'Source code cannot be empty')
    .max(65536, 'Source code exceeds 64 KB limit'),
  customInput: z
    .string()
    .max(32768, 'Custom input exceeds 32 KB limit')
    .optional(),
  useSampleCase: z.boolean().optional(),
});
export type RunCodeInput = z.infer<typeof RunCodeSchema>;

export const SubmitCodeSchema = z.object({
  activeSeconds: z.number().int().min(1).max(21600).optional(),
  questionSlug: z.string().min(1, 'questionSlug is required').max(140),
  language: CodeLanguageKeySchema,
  sourceCode: z
    .string()
    .min(1, 'Source code cannot be empty')
    .max(65536, 'Source code exceeds 64 KB limit'),
});
export type SubmitCodeInput = z.infer<typeof SubmitCodeSchema>;

export interface CodeLanguageConfigDto {
  key: CodeLanguageKey;
  displayName: string;
  displayOrder: number;
  compilerVersion: string;
  monacoLanguage: string;
  fileExtension: string;
  defaultStarterCode: string;
  isEnabled: boolean;
  availabilityMessage: string | null;
  limits: {
    cpuTimeLimitSec: number;
    wallTimeLimitSec: number;
    memoryLimitKb: number;
    maxSourceBytes: number;
    maxStdinBytes: number;
  };
}

export interface CodeTestCaseResultDto {
  index: number;
  isSample: boolean;
  isHidden: boolean;
  passed: boolean;
  status: CodeExecutionStatus;
  executionTimeSec: number | null;
  memoryKb: number | null;
  input?: string;
  expectedOutput?: string;
  actualOutput?: string;
  stderr?: string | null;
}

export interface CodeSubmissionDto {
  id: string;
  questionSlug: string | null;
  questionTitle: string | null;
  language: CodeLanguageKey;
  languageName: string;
  compilerVersion: string;
  executionType: 'RUN' | 'SUBMIT';
  status: CodeExecutionStatus;
  stdout: string | null;
  stderr: string | null;
  compileOutput: string | null;
  executionTimeSec: number | null;
  memoryKb: number | null;
  passedCount: number;
  totalCount: number;
  testResults: CodeTestCaseResultDto[];
  createdAt: string;
  completedAt: string | null;
  explanation?: string | null;
  xpAwarded?: number;
  walletPointsAwarded?: number;
  dailyChallengeCompleted?: DailyChallengeCompletionPayload;
}

export interface CodeSubmissionHistoryItem {
  id: string;
  questionSlug: string | null;
  questionTitle: string | null;
  language: CodeLanguageKey;
  languageName: string;
  executionType: 'RUN' | 'SUBMIT';
  status: CodeExecutionStatus;
  executionTimeSec: number | null;
  memoryKb: number | null;
  passedCount: number;
  totalCount: number;
  createdAt: string;
}
