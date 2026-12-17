'use client';

import type { AdminDashboardDto } from '@prepforge/shared';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import {
  Building2,
  ClipboardList,
  Code2,
  FileCheck2,
  FileEdit,
  FilePlus2,
  FileUp,
  FolderTree,
  HelpCircle,
  Sparkles,
} from 'lucide-react';
import { AdminShell } from '@/components/admin/admin-shell';
import { CompanyBadge } from '@/components/companies/company-badge';
import { DIFFICULTY_LABELS, FORMAT_LABELS } from '@/components/practice/practice-constants';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { apiFetch } from '@/lib/api-client';

function BarRow({
  label,
  count,
  max,
  colorClass = 'bg-[var(--primary)]',
  prefix,
}: {
  label: string;
  count: number;
  max: number;
  colorClass?: string;
  prefix?: React.ReactNode;
}) {
  const pct = max > 0 ? Math.max(4, Math.round((count / max) * 100)) : 0;
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="flex min-w-0 items-center gap-2 font-medium">
          {prefix}
          <span className="truncate">{label}</span>
        </span>
        <span className="shrink-0 font-bold">{count}</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--muted)]">
        <div
          className={`h-full rounded-full ${colorClass} transition-all`}
          style={{ width: `${count > 0 ? pct : 0}%` }}
        />
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const dashQuery = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => apiFetch<{ data: AdminDashboardDto }>('/admin/dashboard'),
  });

  const data = dashQuery.data?.data;
  const stats = data?.stats;

  const statCards = [
    { label: 'Total Questions', value: stats?.totalQuestions, icon: ClipboardList, href: '/admin/questions' },
    { label: 'Published Questions', value: stats?.publishedQuestions, icon: FileCheck2, href: '/admin/questions?status=VERIFIED' },
    { label: 'Draft Questions', value: stats?.draftQuestions, icon: FileEdit, href: '/admin/questions?status=DRAFT' },
    { label: 'Pending Review', value: stats?.pendingReview, icon: HelpCircle, href: '/admin/questions?status=PENDING_REVIEW' },
    { label: 'Total Companies', value: stats?.totalCompanies, icon: Building2, href: '/admin/companies' },
    { label: 'Total Topics', value: stats?.totalTopics, icon: FolderTree, href: '/admin/topics' },
    { label: 'MCQ Questions', value: stats?.mcqQuestions, icon: HelpCircle, href: '/admin/questions?format=MCQ' },
    { label: 'Coding Questions', value: stats?.codingQuestions, icon: Code2, href: '/admin/questions?format=CODING' },
    { label: 'Added Today', value: stats?.questionsAddedToday, icon: Sparkles, href: '/admin/questions' },
  ];

  const maxDiff = Math.max(1, ...(data?.charts.byDifficulty.map((d) => d.count) ?? [1]));
  const maxType = Math.max(1, ...(data?.charts.byType.map((d) => d.count) ?? [1]));
  const maxCompany = Math.max(1, ...(data?.charts.byCompany.map((d) => d.count) ?? [1]));
  const maxTime = Math.max(1, ...(data?.charts.overTime.map((d) => d.count) ?? [1]));

  return (
    <AdminShell
      title="Admin Dashboard"
      subtitle="Overview of live PrepForge questions, companies, topics, and publishing activity"
    >
      <div className="space-y-6">
        {/* Quick Action Buttons */}
        <section aria-label="Quick Admin Actions" className="flex flex-wrap gap-2.5">
          <Link href="/admin/questions/new">
            <Button size="sm">
              <FilePlus2 className="h-4 w-4" aria-hidden="true" />
              <span>Add New Question</span>
            </Button>
          </Link>
          <Link href="/admin/questions">
            <Button size="sm" variant="outline">
              <ClipboardList className="h-4 w-4" aria-hidden="true" />
              <span>Manage Questions</span>
            </Button>
          </Link>
          <Link href="/admin/companies">
            <Button size="sm" variant="outline">
              <Building2 className="h-4 w-4" aria-hidden="true" />
              <span>Manage Companies</span>
            </Button>
          </Link>
          <Link href="/admin/topics">
            <Button size="sm" variant="outline">
              <FolderTree className="h-4 w-4" aria-hidden="true" />
              <span>Manage Topics</span>
            </Button>
          </Link>
          <Link href="/admin/import">
            <Button size="sm" variant="outline">
              <FileUp className="h-4 w-4" aria-hidden="true" />
              <span>Import Questions</span>
            </Button>
          </Link>
        </section>

        {/* Live KPI Statistics */}
        {dashQuery.isLoading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 9 }).map((_, idx) => (
              <Skeleton key={idx} className="h-24 w-full rounded-xl" />
            ))}
          </div>
        ) : (
          <section aria-label="Platform Statistics" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {statCards.map((card) => {
              const Icon = card.icon;
              return (
                <Link key={card.label} href={card.href} className="block">
                  <Card className="h-full p-4 transition hover:border-[var(--primary)]">
                    <div className="flex items-center justify-between gap-2 text-xs text-[var(--muted-foreground)]">
                      <span className="truncate font-medium">{card.label}</span>
                      <Icon className="h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
                    </div>
                    <p className="mt-2 text-2xl font-bold">{card.value ?? 0}</p>
                  </Card>
                </Link>
              );
            })}
          </section>
        )}

        {/* 4 Dashboard Charts */}
        {data ? (
          <section aria-label="Analytics Charts" className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Questions by Difficulty</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {data.charts.byDifficulty.map((row) => (
                  <BarRow
                    key={row.key}
                    label={row.name}
                    count={row.count}
                    max={maxDiff}
                    colorClass={
                      row.key === 'BEGINNER'
                        ? 'bg-emerald-500'
                        : row.key === 'INTERMEDIATE'
                          ? 'bg-amber-500'
                          : 'bg-rose-500'
                    }
                  />
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Questions by Type</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {data.charts.byType.slice(0, 7).map((row) => (
                  <BarRow
                    key={row.key}
                    label={FORMAT_LABELS[row.key as keyof typeof FORMAT_LABELS] ?? row.name}
                    count={row.count}
                    max={maxType}
                  />
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Top Companies by Question Count</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {data.charts.byCompany.length === 0 ? (
                  <p className="text-xs text-[var(--muted-foreground)]">No company-tagged questions yet.</p>
                ) : (
                  data.charts.byCompany.slice(0, 8).map((row) => (
                    <BarRow
                      key={row.slug}
                      label={row.name}
                      count={row.count}
                      max={maxCompany}
                      prefix={<CompanyBadge name={row.name} logoUrl={row.logoUrl} size="xs" />}
                    />
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Questions Added Over Time (Last 14 Days)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex h-44 items-end gap-1.5 pt-4">
                  {data.charts.overTime.map((pt) => {
                    const heightPct = pt.count > 0 ? Math.max(10, Math.round((pt.count / maxTime) * 100)) : 4;
                    return (
                      <div key={pt.date} className="flex flex-1 flex-col items-center gap-1" title={`${pt.date}: ${pt.count}`}>
                        <span className="text-[10px] font-semibold text-[var(--muted-foreground)]">
                          {pt.count > 0 ? pt.count : ''}
                        </span>
                        <div className="flex h-28 w-full items-end">
                          <div
                            className={`w-full rounded-t ${pt.count > 0 ? 'bg-[var(--primary)]' : 'bg-[var(--muted)]'}`}
                            style={{ height: `${heightPct}%` }}
                          />
                        </div>
                        <span className="text-[9px] text-[var(--muted-foreground)]">
                          {pt.date.slice(5)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </section>
        ) : null}

        {/* Recent Questions */}
        {data ? (
          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-base">Recently Added Questions</CardTitle>
              <Link href="/admin/questions" className="text-xs font-semibold text-[var(--primary)] hover:underline">
                View All →
              </Link>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {data.recentQuestions.map((q) => (
                <div
                  key={q.id}
                  className="flex flex-col justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)]/50 p-3 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 space-y-1">
                    <Link
                      href={`/admin/questions/${q.id}/edit`}
                      className="block truncate text-sm font-semibold hover:text-[var(--primary)]"
                    >
                      {q.title}
                    </Link>
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <Badge variant="outline">{FORMAT_LABELS[q.format] ?? q.format}</Badge>
                      <Badge variant="outline">{DIFFICULTY_LABELS[q.difficulty]}</Badge>
                      <Badge variant={q.verificationStatus === 'VERIFIED' ? 'success' : 'warning'}>
                        {q.verificationStatus === 'VERIFIED' ? 'Published' : q.verificationStatus}
                      </Badge>
                      {q.companies.slice(0, 3).map((c) => (
                        <span key={c.slug} className="inline-flex items-center gap-1 rounded bg-[var(--muted)] px-1.5 py-0.5 text-[10px]">
                          {c.name}
                        </span>
                      ))}
                    </div>
                  </div>

                  <Link href={`/admin/questions/${q.id}/edit`} className="shrink-0">
                    <Button size="sm" variant="outline">
                      Edit
                    </Button>
                  </Link>
                </div>
              ))}
            </CardContent>
          </Card>
        ) : null}
      </div>
    </AdminShell>
  );
}
