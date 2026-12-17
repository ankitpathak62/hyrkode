'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Clock, FileCheck2 } from 'lucide-react';
import { AdminShell } from '@/components/admin/admin-shell';
import { CompanyBadge } from '@/components/companies/company-badge';
import { DIFFICULTY_LABELS } from '@/components/practice/practice-constants';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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

  const rows = assessmentsQuery.data?.data ?? [];

  return (
    <AdminShell
      title="Assessment Management"
      subtitle="Review company mock tests, timed sections, question allocations, and learner attempt volume"
    >
      {assessmentsQuery.isLoading ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {rows.map((mt) => (
            <Card key={mt.id} className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-3">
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
                <Link href={`/mock-tests/${mt.slug}`}>
                  <Button size="sm" variant="outline">
                    Open Mock Test Preview →
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
