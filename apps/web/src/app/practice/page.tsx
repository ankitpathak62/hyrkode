import type { Metadata } from 'next';
import { AppShell } from '@/components/layout/app-shell';
import { PracticePageClient } from '@/components/practice/practice-page-client';

export const metadata: Metadata = {
  title: 'Practice Questions',
  description:
    'Curated MNC placement practice questions across Aptitude, Reasoning, Verbal, DSA, SQL, CS Fundamentals, and System Design.',
};

export default function PracticePage() {
  return (
    <AppShell
      title="Practice"
      subtitle="Curated placement preparation bank"
    >
      <PracticePageClient />
    </AppShell>
  );
}
