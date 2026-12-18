import { z } from 'zod';
import { ContentType, DifficultyLevel, QuestionFormat, VerificationStatus } from './enums';

export const CompanySummarySchema = z.object({
  id: z.string().uuid(),
  slug: z.string(),
  name: z.string(),
  category: z.string(),
  tagline: z.string().nullable(),
  brandColor: z.string().nullable(),
  logoUrl: z.string().nullable().optional(),
  websiteUrl: z.string().nullable().optional(),
  logoVerified: z.boolean().optional(),
  overview: z.string(),
  sourceUrl: z.string().nullable(),
  contentType: z.nativeEnum(ContentType),
  verificationStatus: z.nativeEnum(VerificationStatus),
  lastVerifiedAt: z.string().nullable(),
});

export type CompanySummary = z.infer<typeof CompanySummarySchema>;

export const JobRoleSummarySchema = z.object({
  id: z.string().uuid(),
  slug: z.string(),
  title: z.string(),
  track: z.string(),
  overview: z.string(),
  skillTags: z.array(z.string()),
  iconName: z.string().nullable(),
  accentColor: z.string().nullable(),
});

export type JobRoleSummary = z.infer<typeof JobRoleSummarySchema>;

export const QuestionPreviewSchema = z.object({
  id: z.string().uuid(),
  slug: z.string(),
  title: z.string(),
  shortPreview: z.string().nullable(),
  format: z.nativeEnum(QuestionFormat),
  difficulty: z.nativeEnum(DifficultyLevel),
  topicSlug: z.string(),
  topicName: z.string(),
  tags: z.array(z.string()),
  isDailyChallenge: z.boolean(),
});

export type QuestionPreview = z.infer<typeof QuestionPreviewSchema>;

export const MockTestSummarySchema = z.object({
  id: z.string().uuid(),
  slug: z.string(),
  title: z.string(),
  description: z.string(),
  companyName: z.string().nullable(),
  companySlug: z.string().nullable(),
  companyLogoUrl: z.string().nullable().optional(),
  durationMinutes: z.number().int(),
  totalQuestions: z.number().int(),
  totalMarks: z.number().int(),
  difficulty: z.nativeEnum(DifficultyLevel),
});

export type MockTestSummary = z.infer<typeof MockTestSummarySchema>;

export const DashboardOverviewSchema = z.object({
  counts: z.object({
    companiesCount: z.number().int(),
    rolesCount: z.number().int(),
    questionsCount: z.number().int(),
    mockTestsCount: z.number().int(),
  }),
  companies: z.array(CompanySummarySchema),
  roles: z.array(JobRoleSummarySchema),
  questionsByTopic: z.record(z.array(QuestionPreviewSchema)),
  dailyChallenge: QuestionPreviewSchema.nullable(),
  mockTests: z.array(MockTestSummarySchema),
});

export type DashboardOverview = z.infer<typeof DashboardOverviewSchema>;
