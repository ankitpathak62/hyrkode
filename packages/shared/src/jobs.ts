import { z } from 'zod';

export const JOB_TYPES = ['Full-time', 'Internship', 'Part-time', 'Contract', 'Freelance'] as const;
export const WORK_MODES = ['On-site', 'Hybrid', 'Remote'] as const;
export const JOB_STATUSES = ['ACTIVE', 'PENDING', 'EXPIRED', 'REJECTED'] as const;
export type ListingStatus = typeof JOB_STATUSES[number];

const years = z.number().int().min(0).max(60);
const salary = z.number().positive().max(10000).nullable();

export const ListingInputSchema = z.object({
  companyId: z.string().uuid(),
  title: z.string().trim().min(2).max(120),
  location: z.string().trim().min(2).max(100),
  type: z.enum(JOB_TYPES),
  mode: z.enum(WORK_MODES),
  status: z.enum(JOB_STATUSES),
  minYears: years,
  maxYears: years,
  minLpa: salary,
  maxLpa: salary,
  skills: z.array(z.string().trim().min(1).max(60)).min(1).max(25),
  description: z.string().trim().min(10).max(8000),
  responsibilities: z.array(z.string().trim().min(1).max(500)).max(20),
}).strict().refine(row => row.minYears <= row.maxYears, 'Check the experience range.')
  .refine(row => (row.minLpa === null && row.maxLpa === null) ||
    (row.minLpa !== null && row.maxLpa !== null && row.minLpa <= row.maxLpa),
  'Enter both salary amounts in increasing order or leave both empty.');

export type ListingInput = z.infer<typeof ListingInputSchema>;
export interface ListingCompany {
  id: string;
  slug: string;
  name: string;
  logoUrl: string | null;
}

export interface JobSummary extends Omit<ListingInput, 'description' | 'responsibilities'> {
  id: string;
  number: number;
  company: ListingCompany;
  sample: boolean;
  createdAt: string;
}

export interface JobDetails extends JobSummary {
  description: string;
  responsibilities: string[];
  company: ListingCompany & { overview: string };
}

export interface AdminJob extends JobSummary {
  applications: number;
  reports: number;
}

export interface JobActivity {
  saved: string[];
  applied: string[];
  reported: string[];
}

export interface JobReview {
  reports: { reason: string; createdAt: string }[];
  applications: { username: string; email: string; createdAt: string }[];
}
