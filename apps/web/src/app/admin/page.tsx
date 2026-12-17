'use client';

import Link from 'next/link';
import { CloudOff, LockKeyhole, RefreshCw, Upload } from 'lucide-react';
import { AdminShell } from '@/components/admin/admin-shell';
import { useAdminDashboard } from '@/components/admin/use-admin-dashboard';
import { DashboardMetrics, DifficultyChart, DistributionChart, TopCompanies } from '@/components/admin/dashboard-charts';
import { RecentQuestions } from '@/components/admin/recent-questions';
import { Skeleton } from '@/components/ui/skeleton';
import './dashboard.css';

export default function AdminDashboardPage() {
  const query = useAdminDashboard(true);
  const data = query.data?.data;
  const code = query.error && 'status' in query.error ? query.error.status : null;
  const restricted = code === 401 || code === 403;
  const retry = () => void query.refetch();
  const lastUpdate = query.dataUpdatedAt ? new Date(query.dataUpdatedAt).toLocaleTimeString('en-IN', {
    hour: 'numeric', minute: '2-digit',
  }) : '';

  return (
    <AdminShell
      title="Admin Dashboard"
      subtitle="Overview of your question bank and publishing activity"
      actions={<>
        <button aria-label="Refresh dashboard" className="pf-action pf-refresh" disabled={query.isFetching}
          title={lastUpdate ? 'Last updated at ' + lastUpdate : 'Refresh dashboard'} onClick={retry}>
          <RefreshCw className={query.isFetching ? 'animate-spin' : ''} size={17} />
        </button>
        <Link href="/admin/import" className="pf-action"><Upload size={17} />Import Questions</Link>
      </>}
    >
      {query.isPending ? (
        <div className="pf-dashboard" aria-label="Loading dashboard" role="status">
          <div className="pf-metrics">
            {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
          </div>
          <Skeleton className="h-72 rounded-2xl" /><Skeleton className="h-72 rounded-2xl" />
        </div>
      ) : !data || restricted ? (
        <section className="pf-dashboard-error pf-box" role="alert">
          {restricted ? <LockKeyhole /> : <CloudOff />}
          <h2>{restricted ? 'Admin access required' : 'Dashboard data is unavailable'}</h2>
          <p>{restricted ? 'Sign in with an account that has admin access.' :
            'PrepForge could not load your statistics. Check the API connection and try again.'}</p>
          {restricted ? <Link className="pf-action pf-primary" href="/login?next=%2Fadmin">Sign in</Link> :
            <button className="pf-action pf-primary" onClick={retry} disabled={query.isFetching}>Try again</button>}
        </section>
      ) : (
        <div className="pf-dashboard">
          {query.isError && <div className="pf-sync-error" role="alert">
            Couldn’t refresh. Showing data from {lastUpdate}. <button onClick={retry}>Try again</button>
          </div>}
          <DashboardMetrics stats={data.stats} />
          <DistributionChart charts={data.charts} today={data.stats.questionsAddedToday} />
          <DifficultyChart rows={data.charts.byDifficulty} />
          <RecentQuestions rows={data.recentQuestions} />
          <TopCompanies rows={data.charts.byCompany} />
        </div>
      )}
    </AdminShell>
  );
}
