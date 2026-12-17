import type { Metadata } from 'next';
import { PublicShell } from '@/components/layout/public-shell';
import { MockTestsListClient } from '@/components/companies/mock-tests-list-client';

export const metadata: Metadata = {
  title: 'Mock Tests',
  description: 'Free timed MNC placement mock tests with server timer and autosave.',
};

export default function MockTestsPage() {
  return (
    <PublicShell>
      <MockTestsListClient />
    </PublicShell>
  );
}
