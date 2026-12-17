import { z } from 'zod';

const question = z.string().trim().min(5).max(600);
export const interviewSchema = z.object({
  role: z.string().trim().min(2).max(100),
  company: z.string().trim().max(100),
  level: z.enum(['Entry level', 'Mid level', 'Senior']),
  language: z.enum(['en-IN', 'hi-IN']),
  count: z.union([z.literal(3), z.literal(5), z.literal(7)]),
  resume: z.string().max(6000),
  history: z.array(z.object({ question, answer: z.string().trim().min(1).max(2000) })).max(7),
}).strict().refine(input => input.history.length <= input.count);

const notes = z.array(z.string().trim().min(2).max(500)).min(1).max(4);
export const reviewSchema = z.object({ observations: notes, nextSteps: notes });
export const questionSchema = z.object({ question });
export type InterviewInput = z.infer<typeof interviewSchema>;
export type InterviewReport = z.infer<typeof reviewSchema>;
export type InterviewTurn = InterviewReport | z.infer<typeof questionSchema>;
export type InterviewStatus = { configured: boolean; provider: string; model: string };

// Best effort only. The user can inspect and edit the text before sharing.
export function redactContacts(text: string) {
  return text.replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, '[email]')
    .replace(/(?:\+?\d[\s().-]*){9,15}\d/g, '[phone]')
    .replace(/https?:\/\/\S+/gi, '[link]');
}
