import type { Metadata } from 'next';
import { Suspense } from 'react';
import { SiteHeader } from '@/components/layout/site-header';
import { JobsPortal } from '@/components/jobs/jobs-portal';
import '@/components/jobs/job-ui.css';
import './jobs.css';

export const metadata: Metadata = {
  title: 'Jobs & Internships',
  description: 'Explore tech jobs, compare required skills and prepare for interviews with PrepForge.',
};

export default function JobsPage() {
  return <>
    <SiteHeader />
    <Suspense><JobsPortal /></Suspense>
  </>;
}
