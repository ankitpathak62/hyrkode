'use client';

import { AdminOverview, AdminFilter, AdminMessage } from '@/components/admin/admin-overview';

import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import Link from 'next/link';
import { Clock, FileCheck2 } from 'lucide-react';
import { AdminShell } from '@/components/admin/admin-shell';
import { CompanyBadge } from '@/components/companies/company-badge';
import { DIFFICULTY_LABELS } from '@/components/practice/practice-constants';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { apiFetch } from '@/lib/api-client';

interface AdminAssessmentItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  durationMinutes: number;
  totalQuestions: number;
  totalMarks: number;
  difficulty: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  isPublished: boolean;
  sections: Array<{ name: string; questions: number }> | null;
  company: { slug: string; name: string; logoUrl: string | null } | null;
  _count: { attempts: number };
}

export default function AdminAssessmentsPage() {
  const assessmentsQuery = useQuery({
    queryKey: ['admin-assessments'],
    queryFn: () => apiFetch<{ data: AdminAssessmentItem[] }>('/admin/assessments'),
  });

  const [search, setSearch] = useState('');
  const rows = assessmentsQuery.data?.data ?? [];
  const matches = rows.filter(t => [t.company?.name, t.title, DIFFICULTY_LABELS[t.difficulty],
    ...t.sections?.map(section => section.name) ?? []].join(' ').toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <AdminShell
      title="Mock Tests & Sections"
      subtitle="Review test sections, time limits and student attempts."
    >
      <div className="space-y-6">
      <AdminOverview ready={!!assessmentsQuery.data} items={[
        ['Mock tests', rows.length, 'ListChecks'],
        ['Published', rows.filter(t => t.isPublished).length, 'CircleCheck'],
        ['Questions in tests', rows.reduce((n,t) => n + t.totalQuestions, 0), 'BookOpen'],
        ['Student attempts', rows.reduce((n,t) => n + t._count.attempts, 0), 'Users'],
      ]} />
      <AdminFilter label="Mock tests" value={search} change={setSearch} count={matches.length} />
      {assessmentsQuery.isLoading ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : assessmentsQuery.isError || !matches.length ?
        <AdminMessage error={assessmentsQuery.isError} loading={false} retry={assessmentsQuery.refetch} empty={search ? undefined : 'No mock tests yet.'} /> : (
        <div className="pf-assessments">
          {matches.map((mt) => (
            <Card key={mt.id} className="space-y-3 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  {mt.company ? (
                    <CompanyBadge name={mt.company.name} logoUrl={mt.company.logoUrl} size="sm" />
                  ) : (
                    <FileCheck2 className="h-5 w-5 text-[var(--primary)]" aria-hidden="true" />
                  )}
                  <div>
                    <h3 className="text-sm font-bold">{mt.title}</h3>
                    <p className="text-xs text-[var(--muted-foreground)]">
                      {mt.company?.name ?? 'General'} · {mt._count.attempts} attempts
                    </p>
                  </div>
                </div>
                <Badge variant={mt.isPublished ? 'success' : 'warning'}>
                  {mt.isPublished ? 'Published' : 'Draft'}
                </Badge>
              </div>

              <p className="text-xs text-[var(--muted-foreground)]">{mt.description}</p>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Badge variant="outline">{DIFFICULTY_LABELS[mt.difficulty]}</Badge>
                <span className="inline-flex items-center gap-1 text-[var(--muted-foreground)]">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {mt.durationMinutes} min · {mt.totalQuestions} Qs · {mt.totalMarks} marks
                </span>
              </div>

              {mt.sections?.length ? (
                <div className="flex flex-wrap gap-1.5">
                  {mt.sections.map((s) => (
                    <Badge key={s.name} variant="default" className="text-[10px]">
                      {s.name} ({s.questions})
                    </Badge>
                  ))}
                </div>
              ) : null}

              <div className="pt-1">
                <Link className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--pf-accent)]" href={`/mock-tests/${mt.slug}`}>Preview mock test →</Link>
              </div>
            </Card>
          ))}
        </div>
      )}
      </div>
    </AdminShell>
  );
}
