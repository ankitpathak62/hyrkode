import { z } from 'zod';
import { ContentType, DifficultyLevel, QuestionFormat, VerificationStatus } from './enums';

export const ADMIN_QUESTION_TYPES = [
  { value: QuestionFormat.MCQ, label: 'Multiple Choice Question (MCQ)', defaultCategory: 'cs-fundamentals' },
  { value: QuestionFormat.MSQ, label: 'Multiple Select Question', defaultCategory: 'cs-fundamentals' },
  { value: QuestionFormat.TRUE_FALSE, label: 'True / False', defaultCategory: 'cs-fundamentals' },
  { value: QuestionFormat.FILL_BLANK, label: 'Fill in the Blanks', defaultCategory: 'programming' },
  { value: QuestionFormat.OUTPUT_PREDICTION, label: 'Output-Based Question', defaultCategory: 'programming' },
  { value: QuestionFormat.CODING, label: 'Coding Question', defaultCategory: 'dsa' },
  { value: QuestionFormat.SQL_QUERY, label: 'SQL Question', defaultCategory: 'database-sql' },
  { value: QuestionFormat.DEBUGGING, label: 'Debugging Question', defaultCategory: 'programming' },
  { value: QuestionFormat.SCENARIO_BASED, label: 'Scenario-Based Question', defaultCategory: 'technical-interview' },
  { value: QuestionFormat.SYSTEM_DESIGN, label: 'System Design Question', defaultCategory: 'system-design' },
  { value: QuestionFormat.TECHNICAL_CONCEPT, label: 'Technical Interview Question', defaultCategory: 'technical-interview' },
  { value: QuestionFormat.APTITUDE, label: 'Aptitude Question', defaultCategory: 'aptitude' },
  { value: QuestionFormat.LOGICAL_REASONING, label: 'Logical Reasoning Question', defaultCategory: 'logical-reasoning' },
  { value: QuestionFormat.VERBAL_ABILITY, label: 'Verbal Ability Question', defaultCategory: 'verbal-ability' },
] as const;

export const QUESTION_ADDITIONAL_TAGS = [
  'Frequently Asked',
  'Interview Favorite',
  'Important for Freshers',
  'Product-Based Companies',
  'Service-Based Companies',
  'Placement Preparation',
  'Beginner Friendly',
  'Advanced',
] as const;

export const QuestionSourceTypeSchema = z.enum([
  'OFFICIAL_COMPANY',
  'OPEN_EDUCATIONAL',
  'LICENSED_BANK',
  'ADMIN_CREATED',
  'AI_GENERATED',
  'CANDIDATE_REPORTED',
  'OTHER',
]);
export type QuestionSourceType = z.infer<typeof QuestionSourceTypeSchema>;

export const QUESTION_SOURCE_TYPE_LABELS: Record<QuestionSourceType, string> = {
  OFFICIAL_COMPANY: 'Official Company Resource',
  OPEN_EDUCATIONAL: 'Open Educational Resource',
  LICENSED_BANK: 'Licensed Question Bank',
  ADMIN_CREATED: 'Admin Created',
  AI_GENERATED: 'AI Generated',
  CANDIDATE_REPORTED: 'Candidate Reported',
  OTHER: 'Other',
};

export const QuestionReviewStateSchema = z.enum([
  'VERIFIED',
  'PENDING_VERIFICATION',
  'NEEDS_CORRECTION',
]);
export type QuestionReviewState = z.infer<typeof QuestionReviewStateSchema>;

export const QuestionOptionSchema = z.object({
  id: z.string().min(1).max(16),
  text: z.string().min(1).max(1000),
});

export const AdminCodeTestCaseSchema = z.object({
  id: z.string().uuid().optional(),
  input: z.string().max(32768),
  expectedOutput: z.string().max(32768),
  isSample: z.boolean().default(false),
  isHidden: z.boolean().default(true),
  weight: z.number().int().min(1).max(100).default(1),
  comparisonMode: z.enum(['TRIM', 'EXACT']).default('TRIM'),
  explanation: z.string().max(300).optional(),
});
export type AdminCodeTestCaseInput = z.infer<typeof AdminCodeTestCaseSchema>;

export const AdminUpsertQuestionSchema = z.object({
  title: z.string().min(3).max(250),
  slug: z
    .string()
    .min(2)
    .max(140)
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens')
    .optional(),
  statement: z.string().min(5).max(30000),
  shortPreview: z.string().max(300).optional(),
  format: z.nativeEnum(QuestionFormat),
  difficulty: z.nativeEnum(DifficultyLevel).default(DifficultyLevel.INTERMEDIATE),
  categorySlug: z.string().min(2).max(80).default('dsa'),
  questionLanguage: z.string().max(48).default('Multi-Language'),
  timeEstimateSec: z.number().int().min(30).max(10800).default(300),
  verificationStatus: z.nativeEnum(VerificationStatus).default(VerificationStatus.DRAFT),
  reviewState: QuestionReviewStateSchema.default('PENDING_VERIFICATION'),
  companySlugs: z.array(z.string().min(1).max(100)).default([]),
  topicIds: z.array(z.string().uuid()).min(1, 'At least one topic is required'),
  primaryTopicId: z.string().uuid().optional(),
  tags: z.array(z.string().min(1).max(64)).default([]),
  roleTags: z.array(z.string().min(1).max(80)).default([]),
  options: z.array(QuestionOptionSchema).nullable().optional(),
  correctAnswer: z.unknown().nullable().optional(),
  explanation: z.string().max(20000).nullable().optional(),
  imageUrl: z.string().url().max(500).nullable().optional().or(z.literal('')),
  codeSnippet: z.string().max(20000).nullable().optional(),
  inputFormat: z.string().max(5000).nullable().optional(),
  outputFormat: z.string().max(5000).nullable().optional(),
  constraintsText: z.string().max(5000).nullable().optional(),
  starterCode: z.record(z.string()).nullable().optional(),
  sampleCases: z
    .array(
      z.object({
        input: z.string(),
        output: z.string(),
        explanation: z.string().optional(),
      }),
    )
    .nullable()
    .optional(),
  functionSignature: z.string().max(200).nullable().optional(),
  timeLimitMs: z.number().int().min(500).max(15000).default(2000),
  memoryLimitMb: z.number().int().min(64).max(1024).default(256),
  executionMode: z.enum(['STDIN_STDOUT', 'FUNCTION_HARNESS']).default('STDIN_STDOUT'),
  sqlDialect: z.string().max(32).nullable().optional(),
  sqlSchema: z.string().max(15000).nullable().optional(),
  sqlSampleTables: z.unknown().nullable().optional(),
  testCases: z.array(AdminCodeTestCaseSchema).optional(),
  sourceName: z.string().max(150).nullable().optional(),
  sourceUrl: z.string().url().max(500).nullable().optional().or(z.literal('')),
  sourceType: QuestionSourceTypeSchema.default('ADMIN_CREATED'),
  contentType: z.nativeEnum(ContentType).default(ContentType.PRACTICE_ORIGINAL),
  attributionText: z.string().max(2000).nullable().optional(),
  adminNotes: z.string().max(4000).nullable().optional(),
  isDailyChallenge: z.boolean().default(false),
});
export type AdminUpsertQuestionInput = z.infer<typeof AdminUpsertQuestionSchema>;

export const AdminUpsertTopicSchema = z.object({
  name: z.string().min(1).max(120),
  slug: z
    .string()
    .min(1)
    .max(100)
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens')
    .optional(),
  category: z.string().min(2).max(80).default('Data Structures'),
  description: z.string().max(1000).nullable().optional(),
  parentId: z.string().uuid().nullable().optional(),
  icon: z.string().max(64).nullable().optional(),
  isActive: z.boolean().default(true),
  displayOrder: z.number().int().min(0).max(9999).default(100),
});
export type AdminUpsertTopicInput = z.infer<typeof AdminUpsertTopicSchema>;

export interface AdminTopicItemDto {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string | null;
  parentId: string | null;
  parentName: string | null;
  icon: string | null;
  isActive: boolean;
  displayOrder: number;
  questionsCount: number;
  childrenCount: number;
}

export interface AdminQuestionListItemDto {
  id: string;
  slug: string;
  title: string;
  shortPreview: string | null;
  format: QuestionFormat;
  difficulty: DifficultyLevel;
  categorySlug: string;
  verificationStatus: VerificationStatus;
  reviewState: string;
  sourceType: string;
  solveCount: number;
  companies: Array<{ id: string; slug: string; name: string; logoUrl: string | null }>;
  topics: Array<{ id: string; slug: string; name: string }>;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

export interface AdminQuestionDetailDto extends AdminQuestionListItemDto {
  statement: string;
  questionLanguage: string | null;
  timeEstimateSec: number;
  roleTags: string[];
  options: Array<{ id: string; text: string }> | null;
  correctAnswer: unknown;
  explanation: string | null;
  imageUrl: string | null;
  codeSnippet: string | null;
  inputFormat: string | null;
  outputFormat: string | null;
  constraintsText: string | null;
  starterCode: Record<string, string> | null;
  sampleCases: Array<{ input: string; output: string; explanation?: string }> | null;
  functionSignature: string | null;
  timeLimitMs: number | null;
  memoryLimitMb: number | null;
  executionMode: string;
  sqlDialect: string | null;
  sqlSchema: string | null;
  sqlSampleTables: unknown;
  testCases: AdminCodeTestCaseInput[];
  sourceName: string | null;
  sourceUrl: string | null;
  contentType: ContentType;
  attributionText: string | null;
  adminNotes: string | null;
  isDailyChallenge: boolean;
}

export interface AdminDashboardDto {
  config: {
    environment: string;
    adminAuthEnabled: boolean;
    devBypassActive: boolean;
  };
  stats: {
    totalQuestions: number;
    publishedQuestions: number;
    draftQuestions: number;
    pendingReview: number;
    totalCompanies: number;
    totalTopics: number;
    mcqQuestions: number;
    codingQuestions: number;
    questionsAddedToday: number;
  };
  charts: {
    byDifficulty: Array<{ name: string; key: string; count: number }>;
    byType: Array<{ name: string; key: string; count: number }>;
    byCompany: Array<{ slug: string; name: string; logoUrl: string | null; count: number }>;
    overTime: Array<{ date: string; count: number }>;
  };
  recentQuestions: AdminQuestionListItemDto[];
}

export interface BulkImportValidationRow {
  rowNumber: number;
  title: string;
  valid: boolean;
  duplicate: boolean;
  errors: string[];
  normalizedPayload: AdminUpsertQuestionInput | null;
}

export interface BulkImportResponseDto {
  dryRun: boolean;
  totalRows: number;
  validCount: number;
  invalidCount: number;
  duplicateCount: number;
  importedCount: number;
  rows: BulkImportValidationRow[];
}
