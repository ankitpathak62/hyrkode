import type { Metadata } from 'next';
import { Suspense } from 'react';
import { JobsAdmin } from '@/components/jobs/admin/jobs-admin';
import '@/components/jobs/job-ui.css';
import './management.css';

export const metadata: Metadata = { title: 'Jobs Management' };

export default function AdminJobsPage() {
  return <Suspense><JobsAdmin /></Suspense>;
}
