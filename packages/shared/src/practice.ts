import { z } from 'zod';
import type { ProblemExecutionMode } from './code-execution';
import { DifficultyLevel, QuestionFormat } from './enums';

export const PRACTICE_CATEGORY_DEFINITIONS = [
  { slug: 'all', label: 'All Questions' },
  { slug: 'aptitude', label: 'Aptitude' },
  { slug: 'logical-reasoning', label: 'Logical Reasoning' },
  { slug: 'verbal-ability', label: 'Verbal Ability' },
  { slug: 'programming', label: 'Programming' },
  { slug: 'dsa', label: 'Data Structures & Algorithms' },
  { slug: 'database-sql', label: 'Database & SQL' },
  { slug: 'cs-fundamentals', label: 'Computer Science Fundamentals' },
  { slug: 'technical-interview', label: 'Technical Interview' },
  { slug: 'system-design', label: 'System Design' },
] as const;

export const PracticeStatusSchema = z.enum(['UNSOLVED', 'ATTEMPTED', 'SOLVED']);
export type PracticeStatus = z.infer<typeof PracticeStatusSchema>;

export const PracticeSortSchema = z.enum([
  'recommended',
  'most_solved',
  'newest',
  'difficulty',
]);
export type PracticeSort = z.infer<typeof PracticeSortSchema>;

export interface PracticeCategoryCount {
  slug: string;
  label: string;
  count: number;
}

export interface PracticeQuestionItem {
  id: string;
  serialNumber?: number;
  slug: string;
  title: string;
  shortPreview: string | null;
  format: QuestionFormat;
  difficulty: DifficultyLevel;
  categorySlug: string;
  topicSlug: string;
  topicName: string;
  topics?: { name: string; slug: string }[];
  tags: string[];
  companySlugs: string[];
  acceptanceRate: number | null;
  solveCount: number;
  averageSolveSec: number | null;
  isDailyChallenge: boolean;
  dailyChallengeCompleted?: boolean;
  userStatus: PracticeStatus;
  isBookmarked: boolean;
}

export interface PracticeQuestionDetail extends PracticeQuestionItem {
  companies?: { name: string; slug: string; logoUrl?: string | null }[];
  sourceName?: string | null;
  attributionText?: string | null;
  statement: string;
  options: Array<{ id: string; text: string }> | null;
  starterCode: Record<string, string> | null;
  sampleCases: Array<{ input: string; output: string; explanation?: string }> | null;
  executionMode?: ProblemExecutionMode;
  codeSnippet?: string | null;
  inputFormat?: string | null;
  outputFormat?: string | null;
  constraintsText?: string | null;
  sqlDialect?: string | null;
  sqlSchema?: string | null;
  imageUrl?: string | null;
  lastAttempt: {
    isCorrect: boolean;
    status: string;
    selectedAnswer: unknown;
    submittedCode: string | null;
    language: string | null;
    createdAt: string;
  } | null;
  explanation: string | null;
}

export interface PracticeProgressSummary {
  dailyStreak: number;
  solvedCount: number;
  attemptedCount: number;
  totalQuestions: number;
  weeklyGoalTarget: number;
  weeklySolvedCount: number;
  overallAccuracy: number | null;
  solvedDays: string[];
  potdSolvedDays?: string[];
  dailyChallengeCompletedToday?: boolean;
  byDifficulty: {
    beginner: { solved: number; total: number };
    intermediate: { solved: number; total: number };
    advanced: { solved: number; total: number };
  };
  dailyChallenge: PracticeQuestionItem | null;
  recommended: PracticeQuestionItem[];
}

export const SubmitPracticeAttemptSchema = z.object({
  selectedAnswer: z.string().optional(),
  submittedCode: z.string().max(65536).optional(),
  language: z.string().max(32).optional(),
  activeSeconds: z.number().int().min(1).max(21600).optional(),
  markSolved: z.boolean().optional(),
});

export type SubmitPracticeAttemptInput = z.infer<typeof SubmitPracticeAttemptSchema>;

export interface DailyChallengeCompletionPayload {
  dateKey: string;
  streakCount: number;
  coinsAwarded: number;
  questionTitle?: string;
}

export interface SubmitPracticeAttemptResult {
  isCorrect: boolean;
  status: PracticeStatus;
  explanation: string | null;
  correctAnswer: string | null;
  feedback: string;
  dailyChallengeCompleted?: DailyChallengeCompletionPayload;
}
