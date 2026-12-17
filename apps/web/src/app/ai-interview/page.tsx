import { InterviewStudio } from '@/components/interview/interview-studio';
import { AppShell } from '@/components/layout/app-shell';
import './interview.css';

export const metadata = { title: 'Mock Interview Studio' };

export default async function AiInterviewPage({ searchParams }: {
  searchParams: Promise<{ role?: string; company?: string }>;
}) {
  const params = await searchParams;
  const role = typeof params.role === 'string' ? params.role.slice(0, 100) : '';
  const company = typeof params.company === 'string' ? params.company.slice(0, 100) : '';
  return <AppShell title="AI Interview" subtitle="Voice and text practice">
    <InterviewStudio key={role + ':' + company} role={role} company={company} />
  </AppShell>;
}
