import { z } from 'zod';
import { ContentType, DifficultyLevel, VerificationStatus } from './enums';
import type { PracticeQuestionItem } from './practice';

export const COMPANY_CATEGORY_DEFINITIONS = [
  { slug: 'all', label: 'All Companies' },
  { slug: 'Product-Based Companies', label: 'Product-Based Companies' },
  { slug: 'Service-Based Companies', label: 'Service-Based Companies' },
  { slug: 'Consulting', label: 'Consulting' },
  { slug: 'Trading & Quantitative Finance', label: 'Trading & Quant' },
  { slug: 'Banking & Financial Services', label: 'Banking & FinTech' },
  { slug: 'Core Engineering', label: 'Core Engineering' },
  { slug: 'Startups', label: 'Startups' },
] as const;

export const COMPANY_TYPE_OPTIONS = [
  'MNC',
  'Indian Companies',
  'International Companies',
  'Startup',
  'Established Enterprises',
] as const;

export const BUSINESS_MODEL_OPTIONS = [
  'Product-Based',
  'Service-Based',
  'Product & Service-Based',
  'Consulting',
  'IT Services',
  'SaaS Companies',
  'Platform-Based Companies',
] as const;

export const INDUSTRY_OPTIONS = [
  'IT & Software',
  'Artificial Intelligence & Machine Learning',
  'FinTech',
  'Banking & Financial Services',
  'Investment Banking',
  'Trading & Quantitative Finance',
  'E-commerce & Retail',
  'Cloud Computing',
  'Cybersecurity',
  'Semiconductor & Hardware',
  'Telecommunications',
  'Automotive & Mobility',
  'Gaming & Entertainment',
  'Media & Social Networks',
  'Healthcare & HealthTech',
  'Travel & Hospitality',
  'Logistics & Transportation',
  'EdTech',
  'Enterprise Software',
  'Data & Analytics',
  'Internet & Digital Services',
] as const;

export const HIRING_TYPE_OPTIONS = [
  'Fresher Hiring',
  'Experienced Hiring',
  'Internship Opportunities',
  'Graduate Hiring',
  'Coding-Focused Companies',
  'Aptitude-Focused Companies',
  'Technical Interview-Focused Companies',
] as const;

export const CompanySortSchema = z.enum([
  'popular',
  'az',
  'za',
  'most_questions',
  'recent',
]);
export type CompanySort = z.infer<typeof CompanySortSchema>;

export interface FilterFacetCount {
  value: string;
  label: string;
  count: number;
}

export interface CompanyFilterMetadataResponse {
  totalCompanies: number;
  categoriesCount: number;
  categories: FilterFacetCount[];
  companyTypes: FilterFacetCount[];
  businessModels: FilterFacetCount[];
  industries: FilterFacetCount[];
  hiringTypes: FilterFacetCount[];
}

export interface CompanySearchSuggestion {
  id: string;
  slug: string;
  name: string;
  category: string;
  industry: string;
  companyType: string;
  logoUrl: string | null;
  brandColor: string | null;
  aliases: string[];
  questionsCount: number;
}

export const InfoConfidenceLabelSchema = z.enum(['OFFICIAL', 'REPORTED', 'ESTIMATED']);
export type InfoConfidenceLabel = z.infer<typeof InfoConfidenceLabelSchema>;

export interface SelectionProcessStep {
  step: number;
  title: string;
  description: string;
  label: InfoConfidenceLabel;
  driveName?: string;
}

export interface ExamPatternSection {
  sectionName: string;
  numQuestions: number;
  durationMinutes: number;
  questionType: string;
  marks: number;
  negativeMarking: number;
}

export interface CompanyExamPattern {
  driveName: string;
  sourceUrl: string;
  lastVerifiedAt: string;
  label: InfoConfidenceLabel;
  verificationNote: string;
  sections: ExamPatternSection[];
}

export interface RoadmapStep {
  phase: string;
  title: string;
  focus: string;
}

export const LOGO_URL_OR_PATH_REGEX = /^(https:\/\/.+|\/logos\/companies\/[a-z0-9._-]+)$/i;

export interface CompanyLogoMetadata {
  websiteDomain?: string | null;
  logoSource?: string | null;
  logoFormat?: string | null;
  logoVerified?: boolean;
  logoFetchError?: string | null;
}

export interface CompanyCardItem {
  id: string;
  slug: string;
  name: string;
  aliases?: string[];
  category: string;
  industry: string;
  companyType?: string;
  companyTypes?: string[];
  businessModels?: string[];
  industries?: string[];
  hiringTypes?: string[];
  tagline: string | null;
  brandColor: string | null;
  logoUrl: string | null;
  websiteUrl: string | null;
  websiteDomain?: string | null;
  logoSource?: string | null;
  logoFormat?: string | null;
  logoVerified?: boolean;
  logoFetchError?: string | null;
  isPublished?: boolean;
  difficulty: DifficultyLevel;
  questionsCount: number;
  mockTestsCount: number;
  experiencesCount: number;
  progressPercent: number;
  contentType: ContentType;
  verificationStatus: VerificationStatus;
  lastVerifiedAt: string | null;
  updatedAt: string;
}

export interface CompanyModuleProgress {
  key: string;
  title: string;
  topics: string[];
  practiceCategorySlug: string;
  availableQuestions: number;
  solvedQuestions: number;
  completionPercent: number;
}

export interface CompanyMockTestItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  instructions: string | null;
  durationMinutes: number;
  totalQuestions: number;
  totalMarks: number;
  negativeMarking: number;
  difficulty: DifficultyLevel;
  sections: Array<{ name: string; questions: number }>;
  previousScore: number | null;
  previousMaxScore: number | null;
}

export interface InterviewExperienceItem {
  id: string;
  jobRole: string;
  hiringYear: number;
  rounds: string[];
  summary: string;
  difficultyRating: string;
  candidateLabel: string;
  isCandidateSubmitted: boolean;
  createdAt: string;
}

export interface CompanyDetailDto extends CompanyCardItem {
  overview: string;
  hiringRoles: string[];
  sourceUrl: string | null;
  selectionProcess: SelectionProcessStep[];
  examPatterns: CompanyExamPattern | null;
  modules: CompanyModuleProgress[];
  questions: PracticeQuestionItem[];
  mockTests: CompanyMockTestItem[];
  interviewExperiences: InterviewExperienceItem[];
  preparationProgress: {
    overallPercent: number;
    aptitudePercent: number;
    reasoningPercent: number;
    verbalPercent: number;
    codingPercent: number;
    technicalPercent: number;
    mockTestsCompleted: number;
    questionsSolved: number;
    nextRecommendedSlug: string | null;
  };
  roadmapTemplates: Record<DifficultyLevel, RoadmapStep[]>;
}

export interface TestAttemptQuestion {
  id: string;
  slug: string;
  title: string;
  statement: string;
  format: string;
  options: Array<{ id: string; text: string }> | null;
  marks: number;
}

export interface CompanyTestAttemptDto {
  attemptId: string;
  mockTestId: string;
  mockTestSlug: string;
  mockTestTitle: string;
  companySlug: string | null;
  companyName: string | null;
  instructions: string | null;
  status: 'IN_PROGRESS' | 'SUBMITTED' | 'EXPIRED';
  startedAt: string;
  expiresAt: string;
  remainingSeconds: number;
  answers: Record<string, string>;
  questions: TestAttemptQuestion[];
  score: number | null;
  maxScore: number | null;
}

export const UpsertCompanySchema = z.object({
  slug: z.string().min(1).max(100),
  name: z.string().min(1).max(150),
  aliases: z.array(z.string().min(1).max(100)).default([]),
  category: z.string().min(2).max(64),
  industry: z.string().min(2).max(80).default('IT & Software'),
  companyType: z.string().min(2).max(64).default('MNC'),
  companyTypes: z.array(z.string().min(2).max(64)).default([]),
  businessModels: z.array(z.string().min(2).max(64)).default([]),
  industries: z.array(z.string().min(2).max(80)).default([]),
  hiringTypes: z.array(z.string().min(2).max(80)).default([]),
  tagline: z.string().max(200).optional(),
  brandColor: z.string().max(32).optional(),
  logoUrl: z
    .string()
    .max(500)
    .regex(LOGO_URL_OR_PATH_REGEX, 'logoUrl must be an HTTPS URL or local /logos/companies/ path')
    .nullable()
    .optional(),
  websiteUrl: z.string().url().max(500).nullable().optional(),
  websiteDomain: z.string().max(255).nullable().optional(),
  logoSource: z.string().max(200).nullable().optional(),
  logoFormat: z.string().max(16).nullable().optional(),
  logoVerified: z.boolean().optional(),
  hiringRoles: z.array(z.string()).default([]),
  difficulty: z.nativeEnum(DifficultyLevel).default(DifficultyLevel.INTERMEDIATE),
  overview: z.string().min(10),
  sourceUrl: z.string().url().max(500).optional(),
  contentType: z.nativeEnum(ContentType).default(ContentType.PRACTICE_ORIGINAL),
  verificationStatus: z.nativeEnum(VerificationStatus).default(VerificationStatus.DRAFT),
  isPublished: z.boolean().default(true),
  selectionProcess: z.unknown().optional(),
  examPatterns: z.unknown().optional(),
  roadmapTemplates: z.unknown().optional(),
});

export type UpsertCompanyInput = z.infer<typeof UpsertCompanySchema>;

export const FetchCompanyLogoSchema = z.object({
  domain: z.string().min(3).max(255).optional(),
  imageUrl: z.string().url().max(500).optional(),
  logoSource: z.string().max(200).optional(),
  verify: z.boolean().default(true),
});
export type FetchCompanyLogoInput = z.infer<typeof FetchCompanyLogoSchema>;

export const UploadCompanyLogoSchema = z.object({
  filename: z.string().min(1).max(120),
  mimeType: z.enum(['image/svg+xml', 'image/png', 'image/webp']),
  base64Data: z.string().min(8).max(4_000_000),
  logoSource: z.string().min(2).max(200).default('Manual Admin Upload'),
  websiteDomain: z.string().max(255).optional(),
  verify: z.boolean().default(true),
});
export type UploadCompanyLogoInput = z.infer<typeof UploadCompanyLogoSchema>;

export const VerifyCompanyLogoSchema = z.object({
  logoVerified: z.boolean(),
  logoSource: z.string().max(200).optional(),
  websiteDomain: z.string().max(255).optional(),
});
export type VerifyCompanyLogoInput = z.infer<typeof VerifyCompanyLogoSchema>;

export interface AdminCompanyLogoItem {
  id: string;
  slug: string;
  name: string;
  aliases?: string[];
  category: string;
  industry: string;
  companyType?: string;
  companyTypes?: string[];
  businessModels?: string[];
  industries?: string[];
  hiringTypes?: string[];
  tagline?: string | null;
  overview?: string;
  hiringRoles?: string[];
  difficulty?: DifficultyLevel;
  isPublished?: boolean;
  brandColor: string | null;
  logoUrl: string | null;
  websiteUrl: string | null;
  websiteDomain: string | null;
  logoSource: string | null;
  logoFormat: string | null;
  logoVerified: boolean;
  logoFetchError: string | null;
  lastVerifiedAt: string | null;
  updatedAt: string;
}
