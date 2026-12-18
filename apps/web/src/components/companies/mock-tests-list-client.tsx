'use client';

import { CompanyBadge } from './company-badge';

import type { DifficultyLevel } from '@hyrkode/shared';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Award, ClipboardCheck, Clock } from 'lucide-react';
import { DIFFICULTY_LABELS } from '@/components/practice/practice-constants';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { apiFetch } from '@/lib/api-client';

interface MockTestListItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  companySlug: string | null;
  companyName: string | null;
  companyLogoUrl: string | null;
  durationMinutes: number;
  totalQuestions: number;
  totalMarks: number;
  difficulty: DifficultyLevel;
  sections: Array<{ name: string; questions: number }>;
}

export function MockTestsListClient() {
  const query = useQuery({
    queryKey: ['mock-tests-list'],
    queryFn: () =>
      apiFetch<{ data: MockTestListItem[] }>('/companies/mock-tests'),
  });

  const tests = query.data?.data ?? [];

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-2 border-b border-[var(--border)] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <ClipboardCheck className="h-6 w-6 text-[var(--primary)]" aria-hidden="true" />
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Mock Tests
            </h1>
          </div>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            100% Free server-timed placement mock tests with autosave and instant scoring.
          </p>
        </div>
        <Badge variant="success">{tests.length} Free Mock Tests</Badge>
      </div>

      {query.isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-52 w-full rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {tests.map((test) => (
            <Card key={test.id} className="flex flex-col justify-between">
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex min-w-0 items-center gap-2 text-xs font-semibold">
                  {test.companyName && <CompanyBadge name={test.companyName} logoUrl={test.companyLogoUrl} size="sm" />}
                  {test.companyName ?? 'General'}
                </span>
                  <Badge variant="outline">{DIFFICULTY_LABELS[test.difficulty]}</Badge>
                </div>
                <CardTitle className="mt-2 text-base">{test.title}</CardTitle>
                <p className="text-xs text-[var(--muted-foreground)]">
                  {test.description}
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-3 text-xs text-[var(--muted-foreground)]">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {test.durationMinutes} mins
                  </span>
                  <span>{test.totalQuestions} Qs</span>
                  <span className="inline-flex items-center gap-1">
                    <Award className="h-3.5 w-3.5" aria-hidden="true" />
                    {test.totalMarks} marks
                  </span>
                </div>

                <Link href={`/mock-tests/${test.slug}`} className="block">
                  <Button className="w-full">Start Test →</Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
