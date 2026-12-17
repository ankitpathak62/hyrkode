'use client';

import type { CodeLanguageConfigDto, PracticeQuestionItem } from '@hyrkode/shared';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Code2, Cpu, Play } from 'lucide-react';
import Link from 'next/link';
import { PracticeQuestionCard } from '@/components/practice/question-card';
import { AutoPage } from '@/components/practice/auto-page';
import { LanguageLogo } from './language-logo';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/hooks/use-auth';
import { apiFetch } from '@/lib/api-client';

export function CodingArenaClient() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const query = useInfiniteQuery({
    queryKey: ['coding-arena-questions', user?.id],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => apiFetch<{
      data: PracticeQuestionItem[]; meta: { page: number; totalPages: number; total: number };
    }>('/practice/questions?types=CODING,SQL_QUERY&limit=24&page=' + pageParam),
    getNextPageParam: ({ meta }) => meta.page < meta.totalPages ? meta.page + 1 : undefined,
  });

  const languagesQuery = useQuery({
    queryKey: ['code-languages'],
    queryFn: () =>
      apiFetch<{ data: CodeLanguageConfigDto[] }>('/code/languages'),
    staleTime: 60_000,
  });

  const bookmarkMutation = useMutation({
    mutationFn: (slug: string) =>
      apiFetch<{ data: { isBookmarked: boolean } }>(
        `/practice/questions/${slug}/bookmark`,
        { method: 'POST' },
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['coding-arena-questions'] });
      void queryClient.invalidateQueries({ queryKey: ['practice-questions'] });
    },
  });

  const problems = query.data?.pages.flatMap(p => p.data) ?? [];
  const languages = languagesQuery.data?.data ?? [];

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 border-b border-[var(--border)] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Code2 className="h-6 w-6 text-[var(--primary)]" aria-hidden="true" />
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Coding Arena
            </h1>
          </div>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            100% Free coding and SQL challenges with 10 real sandboxed compilers and runtimes.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="success">{query.data?.pages[0]?.meta.total ?? '—'} Free Challenges</Badge>
          <Link href="/coding/playground">
            <Button size="sm">
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Open 10-Language Playground</span>
            </Button>
          </Link>
        </div>
      </div>

      {languages.length > 0 ? (
        <Card className="p-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
            <Cpu className="h-3.5 w-3.5 text-[var(--primary)]" aria-hidden="true" />
            <span>Supported Compilers &amp; Runtimes ({languages.filter((l) => l.isEnabled).length} Active)</span>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {languages.map((lang) => (
              <Badge
                key={lang.key}
                variant={lang.isEnabled ? 'outline' : 'warning'}
                className="gap-1.5 py-1 font-mono text-[11px]"
              >
                <LanguageLogo language={lang.key} size="xs" />
                <span>{lang.displayName} · {lang.compilerVersion}</span>
              </Badge>
            ))}
          </div>
        </Card>
      ) : null}

      {query.isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
          ))}
        </div>
      ) : problems.length === 0 ? (
        <Card className="p-8 text-center text-sm text-[var(--muted-foreground)]">
          No coding challenges found.
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {problems.map((q) => (
            <PracticeQuestionCard
              key={q.id}
              question={q}
              bookmarkPending={bookmarkMutation.isPending}
              onToggleBookmark={(slug) => bookmarkMutation.mutate(slug)}
            />
          ))}
        </div>
      )}
      <AutoPage query={query} />
    </div>
  );
}
