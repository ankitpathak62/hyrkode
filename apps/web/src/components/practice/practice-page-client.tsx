'use client';

import type {
  PracticeCategoryCount,
  PracticeProgressSummary,
  PracticeQuestionItem,
  PracticeSort,
} from '@hyrkode/shared';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { Skeleton } from '@/components/ui/skeleton';
import { apiFetch } from '@/lib/api-client';
import { cn } from '@/lib/utils';
import {
  CATEGORY_ICONS,
  EMPTY_FILTERS,
  type PracticeFilterState,
} from './practice-constants';
import { PracticeFiltersPanel } from './practice-filters';
import { PracticeProgressSidebar } from './progress-sidebar';
import { PracticeQuestionCard } from './question-card';

interface PracticeQuestionsApiResponse {
  data: PracticeQuestionItem[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    summary: {
      totalQuestions: number;
      solvedQuestions: number;
      availableQuestions: number;
    };
  };
}

export function PracticePageClient() {
  const queryClient = useQueryClient();
  const [category, setCategory] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sort, setSort] = useState<PracticeSort>('recommended');
  const [draftFilters, setDraftFilters] = useState<PracticeFilterState>(EMPTY_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState<PracticeFilterState>(EMPTY_FILTERS);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const read = (key: string) => (params.get(key) ?? '').split(',').filter(Boolean);
    const selected = { ...EMPTY_FILTERS, topics: read('topics'), companies: read('companies') };
    setAppliedFilters(selected);
    setDraftFilters(selected);
  }, []);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [tabletFiltersExpanded, setTabletFiltersExpanded] = useState(false);
  const [mobileProgressOpen, setMobileProgressOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());

    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const categoriesQuery = useQuery({
    queryKey: ['practice-categories'],
    queryFn: () => apiFetch<{ data: PracticeCategoryCount[] }>('/practice/categories'),
  });

  const progressQuery = useQuery({
    queryKey: ['practice-progress'],
    queryFn: () => apiFetch<{ data: PracticeProgressSummary }>('/practice/progress'),
  });

  const queryParams = new URLSearchParams();
  queryParams.set('category', category);
  if (debouncedSearch) queryParams.set('q', debouncedSearch);
  if (appliedFilters.difficulty.length) {
    queryParams.set('difficulty', appliedFilters.difficulty.join(','));
  }
  if (appliedFilters.topics.length) {
    queryParams.set('topics', appliedFilters.topics.join(','));
  }
  if (appliedFilters.types.length) {
    queryParams.set('types', appliedFilters.types.join(','));
  }
  if (appliedFilters.companies.length) {
    queryParams.set('companies', appliedFilters.companies.join(','));
  }
  if (appliedFilters.status.length) {
    queryParams.set('status', appliedFilters.status.join(','));
  }
  queryParams.set('sort', sort);
  queryParams.set('limit', '8');

  const questionsQuery = useInfiniteQuery({
    queryKey: ['practice-questions', queryParams.toString()],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => apiFetch<PracticeQuestionsApiResponse>(
      `/practice/questions?${queryParams.toString()}&page=${pageParam}`,
    ),
    getNextPageParam: ({ meta }) => meta.page < meta.totalPages ? meta.page + 1 : undefined,
  });

  const bookmarkMutation = useMutation({
    mutationFn: (slug: string) =>
      apiFetch<{ data: { isBookmarked: boolean } }>(
        `/practice/questions/${slug}/bookmark`,
        { method: 'POST' },
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['practice-questions'] });
      void queryClient.invalidateQueries({ queryKey: ['practice-progress'] });
    },
  });

  const updateUrl = (filters: PracticeFilterState) => {
    const url = new URL(window.location.href);
    for (const key of ['topics', 'companies'] as const) {
      if (filters[key].length) url.searchParams.set(key, filters[key].join(','));
      else url.searchParams.delete(key);
    }
    window.history.replaceState(null, '', url.pathname + url.search);
  };
  const handleApplyFilters = () => {
    updateUrl(draftFilters);
    setAppliedFilters(draftFilters);

    setMobileFilterOpen(false);
  };

  const handleClearFilters = () => {
    updateUrl(EMPTY_FILTERS);
    setDraftFilters(EMPTY_FILTERS);
    setAppliedFilters(EMPTY_FILTERS);
    setSearchInput('');
    setDebouncedSearch('');
    setCategory('all');

    setMobileFilterOpen(false);
  };

  const categories = categoriesQuery.data?.data ?? [];
  const questions = questionsQuery.data?.pages.flatMap(p => p.data) ?? [];
  const meta = questionsQuery.data?.pages[0]?.meta;

  const activeFilterCount =
    appliedFilters.difficulty.length +
    appliedFilters.topics.length +
    appliedFilters.types.length +
    appliedFilters.companies.length +
    appliedFilters.status.length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <section className="flex flex-col gap-4 border-b border-[var(--border)] pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Practice Questions
          </h2>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            Improve your skills with curated placement preparation questions.
          </p>
        </div>

        <div className="flex w-full items-center gap-2 lg:max-w-md">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]"
              aria-hidden="true"
            />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search questions, topics or companies..."
              aria-label="Search questions, topics or companies"
              className="pl-9"
            />
          </div>
          <Button
            variant="outline"
            onClick={() => setMobileFilterOpen(true)}
            className="shrink-0 lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            <span>Filters{activeFilterCount ? ` (${activeFilterCount})` : ''}</span>
          </Button>
        </div>
      </section>

      {/* Horizontal Category Tabs */}
      <section aria-label="Practice Categories">
        <div
          role="tablist"
          aria-label="Question categories"
          className="flex gap-2 overflow-x-auto pb-2"
        >
          {categoriesQuery.isLoading
            ? Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-32 shrink-0 rounded-xl" />
              ))
            : categories.map((cat) => {
                const Icon = CATEGORY_ICONS[cat.slug] ?? CATEGORY_ICONS['all']!;
                const active = category === cat.slug;
                return (
                  <button
                    key={cat.slug}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setCategory(cat.slug);
                    }}
                    className={cn(
                      'inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition cursor-pointer',
                      active
                        ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm'
                        : 'border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:bg-[var(--muted)]',
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{cat.label}</span>
                    <span
                      className={cn(
                        'rounded-full px-1.5 py-0.5 text-[10px]',
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-[var(--muted)] text-[var(--muted-foreground)]',
                      )}
                    >
                      {cat.count}
                    </span>
                  </button>
                );
              })}
        </div>
      </section>

      {/* Mobile Collapsible Learning Progress */}
      <section className="xl:hidden">
        <Card className="p-3.5">
          <button
            type="button"
            onClick={() => setMobileProgressOpen(!mobileProgressOpen)}
            className="flex w-full items-center justify-between text-sm font-semibold cursor-pointer"
          >
            <span>
              Learning Progress ·{' '}
              {progressQuery.data?.data
                ? `${progressQuery.data.data.solvedCount}/${progressQuery.data.data.totalQuestions} Solved`
                : 'Loading…'}
            </span>
            {mobileProgressOpen ? (
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
          {mobileProgressOpen ? (
            <div className="mt-4">
              <PracticeProgressSidebar
                progress={progressQuery.data?.data}
                isLoading={progressQuery.isLoading}
              />
            </div>
          ) : null}
        </Card>
      </section>

      {/* Tablet Collapsible Filter Toggle */}
      <div className="hidden md:block lg:hidden">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setTabletFiltersExpanded(!tabletFiltersExpanded)}
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          <span>{tabletFiltersExpanded ? 'Hide Filters' : 'Show Filters'}</span>
        </Button>
        {tabletFiltersExpanded ? (
          <div className="mt-3">
            <PracticeFiltersPanel
              draft={draftFilters}
              onChangeDraft={setDraftFilters}
              onApply={handleApplyFilters}
              onClear={handleClearFilters}
            />
          </div>
        ) : null}
      </div>

      {/* Main 3-Part Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Sidebar: Desktop Filters */}
        <aside className="hidden lg:col-span-3 lg:block">
          <PracticeFiltersPanel
            draft={draftFilters}
            onChangeDraft={setDraftFilters}
            onApply={handleApplyFilters}
            onClear={handleClearFilters}
          />
        </aside>

        {/* Center Section: Question Listing */}
        <section aria-label="Question Listing" className="space-y-4 lg:col-span-9 xl:col-span-6">
          {/* Summary Stats + Sort Bar */}
          <Card className="p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-4 text-xs">
                <div>
                  <span className="text-[var(--muted-foreground)]">Total: </span>
                  <span className="font-bold">
                    {meta?.summary.totalQuestions ?? '—'}
                  </span>
                </div>
                <div>
                  <span className="text-[var(--muted-foreground)]">Solved: </span>
                  <span className="font-bold text-[var(--success)]">
                    {meta?.summary.solvedQuestions ?? '—'}
                  </span>
                </div>
                <div>
                  <span className="text-[var(--muted-foreground)]">Available: </span>
                  <span className="font-bold text-[var(--primary)]">
                    {meta?.summary.availableQuestions ?? '—'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="practice-sort"
                  className="text-xs font-medium text-[var(--muted-foreground)]"
                >
                  Sort by:
                </label>
                <select
                  id="practice-sort"
                  value={sort}
                  onChange={(e) => setSort(e.target.value as PracticeSort)}
                  className="h-9 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 text-xs font-medium text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-[var(--ring)]"
                >
                  <option value="recommended">Recommended</option>
                  <option value="most_solved">Most Solved</option>
                  <option value="newest">Newest</option>
                  <option value="difficulty">Difficulty</option>
                </select>
              </div>
            </div>
          </Card>

          {/* States: Loading / Error / Empty / Question List */}
          {questionsQuery.isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-32 w-full rounded-xl" />
              ))}
            </div>
          ) : questionsQuery.isError ? (
            <Card className="p-6 text-center">
              <AlertCircle
                className="mx-auto h-8 w-8 text-[var(--danger)]"
                aria-hidden="true"
              />
              <p className="mt-2 text-sm font-semibold">
                Could not load practice questions
              </p>
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                Ensure the NestJS API server is running on port 4000.
              </p>
              <Button
                size="sm"
                variant="outline"
                onClick={() => void questionsQuery.refetch()}
                className="mt-4"
              >
                Retry
              </Button>
            </Card>
          ) : questions.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-sm font-semibold">No questions match your current filters</p>
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                Try clearing some difficulty, topic, or company filters.
              </p>
              <Button
                size="sm"
                variant="outline"
                onClick={handleClearFilters}
                className="mt-4"
              >
                Clear All Filters
              </Button>
            </Card>
          ) : (
            <div className="space-y-3">
              {questions.map((question) => (
                <PracticeQuestionCard
                  key={question.id}
                  question={question}
                  bookmarkPending={bookmarkMutation.isPending}
                  onToggleBookmark={(slug) => bookmarkMutation.mutate(slug)}
                />
              ))}

              {meta && questions.length < meta.total ? (
                <div className="flex flex-col items-center gap-2 pt-2">
                  <Button
                    variant="outline"
                    disabled={questionsQuery.isFetchingNextPage}
                    onClick={() => void questionsQuery.fetchNextPage()}
                    className="w-full sm:w-auto"
                  >
                    Load More ({meta.total - questions.length} remaining)
                  </Button>
                  <p className="text-[11px] text-[var(--muted-foreground)]">
                    Showing {questions.length} of {meta.total} questions
                  </p>
                </div>
              ) : null}
            </div>
          )}
        </section>

        {/* Right Sidebar: Desktop Learning Progress */}
        <aside className="hidden xl:col-span-3 xl:block">
          <PracticeProgressSidebar
            progress={progressQuery.data?.data}
            isLoading={progressQuery.isLoading}
          />
        </aside>
      </div>

      {/* Mobile Bottom Sheet / Drawer Filter Modal */}
      <Modal
        open={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        title="Filter Practice Questions"
      >
        <PracticeFiltersPanel
          draft={draftFilters}
          onChangeDraft={setDraftFilters}
          onApply={handleApplyFilters}
          onClear={handleClearFilters}
          inDrawer
        />
      </Modal>
    </div>
  );
}
