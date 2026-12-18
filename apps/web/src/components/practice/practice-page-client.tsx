'use client';

import type {
  PracticeCategoryCount, PracticeProgressSummary, PracticeQuestionItem, PracticeSort,
} from '@hyrkode/shared';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient, type InfiniteData } from '@tanstack/react-query';
import {
  ArrowUp, ArrowUpDown, Bookmark, CalendarDays, Check, ChevronDown, ChevronLeft,
  ChevronRight, Circle, CircleDot, Search, Shuffle, SlidersHorizontal, X,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/hooks/use-auth';
import { apiFetch } from '@/lib/api-client';
import { AutoPage } from './auto-page';
import {
  CATEGORY_ICONS, DIFFICULTY_LABELS, EMPTY_FILTERS, FORMAT_LABELS, STATUS_FILTER_OPTIONS,
  type PracticeFilterState,
} from './practice-constants';
import { PracticeFiltersPanel, usePracticeFilters, type PracticeFacet } from './practice-filters';
import { PracticeHighlights } from './practice-highlights';
import { PracticeProgressSidebar } from './progress-sidebar';
import { acceptanceLabel, durationLabel } from './question-metrics';
import './practice.css';

interface QuestionsPage {
  data: PracticeQuestionItem[];
  meta: { page: number; total: number; totalPages: number };
}

const SIZE = 20;
const filters = Object.keys(EMPTY_FILTERS) as (keyof PracticeFilterState)[];
const sorts: Record<PracticeSort, string> = {
  recommended: 'Recommended', most_solved: 'Most solved', newest: 'Newest', difficulty: 'Difficulty',
};
const shortNames: Record<string, string> = {
  all: 'All questions', dsa: 'DSA', 'database-sql': 'Database & SQL',
  'cs-fundamentals': 'CS fundamentals', 'technical-interview': 'Interviews',
};

function ranked(values?: PracticeFacet[]) {
  return (values ?? []).filter(x => x.count > 0).sort((a, b) => b.count - a.count);
}

function ProblemRow({ question: q, pending, bookmark }: {
  question: PracticeQuestionItem; pending: boolean; bookmark: () => void;
}) {
  const potdDone = q.isDailyChallenge && (q.dailyChallengeCompleted ?? q.userStatus === 'SOLVED');
  return <div className="pr-row" data-slug={q.slug} data-daily={q.isDailyChallenge ? 'true' : undefined}>
    <Link
      prefetch={false}
      className="pr-problem"
      href={'/practice/' + q.slug}
      title={(q.isDailyChallenge ? 'Problem of the Day · ' : '') + (q.serialNumber != null ? `${q.serialNumber}. ` : '') + q.title}
    >
      {q.isDailyChallenge ? (
        potdDone
          ? <Check aria-label="Solved" className="pr-success" />
          : <CalendarDays className="pr-daily" aria-label="Daily challenge" />
      ) : q.userStatus === 'SOLVED' ? <Check aria-label="Solved" className="pr-success" />
        : q.userStatus === 'ATTEMPTED' ? <CircleDot aria-label="Attempted" className="pr-attempt" />
        : <Circle aria-label="Unsolved" className="pr-open" />}
      <strong>{q.serialNumber != null ? `${q.serialNumber}. ` : ''}{q.title}</strong>
      <span className="pr-topic-name" title={q.topicName}>{q.topicName}</span>
      <span className="pr-rate" title={q.acceptanceRate == null ? 'No graded submissions yet' : 'Accepted submissions / graded submissions'}>
        <span className="sr-only">Acceptance </span>{acceptanceLabel(q.acceptanceRate)}
      </span>
      <span className="pr-solves" title="Unique learners with a correct submission">
        {q.solveCount.toLocaleString()}<span className="sr-only"> solves</span>
      </span>
      <span className="pr-time" title={q.averageSolveSec == null ? 'No measured solve time yet' : 'Average of each learner’s first timed solve'}>
        <span className="sr-only">Average time </span>{durationLabel(q.averageSolveSec)}
      </span>
      <span data-difficulty={q.difficulty}>{DIFFICULTY_LABELS[q.difficulty]}</span>
      {q.acceptanceRate != null && <span className="pr-mobile-stats">
        {acceptanceLabel(q.acceptanceRate)} accepted · {q.solveCount} {q.solveCount === 1 ? 'solve' : 'solves'}
        {q.averageSolveSec != null && ' · ' + durationLabel(q.averageSolveSec) + ' avg.'}
      </span>}
    </Link>
    <button aria-label={(q.isBookmarked ? 'Remove bookmark for ' : 'Bookmark ') + q.title}
      className="pr-mark" aria-pressed={q.isBookmarked} disabled={pending} onClick={bookmark}>
      <Bookmark fill={q.isBookmarked ? 'currentColor' : 'none'} />
    </button>
  </div>;
}

export function PracticePageClient() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { user } = useAuth();
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [sort, setSort] = useState<PracticeSort>('recommended');
  const [draft, setDraft] = useState<PracticeFilterState>(EMPTY_FILTERS);
  const [applied, setApplied] = useState<PracticeFilterState>(EMPTY_FILTERS);
  const [ready, setReady] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showProgress, setShowProgress] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const tabs = useRef<HTMLDivElement>(null);
  const toolbar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const next = { ...EMPTY_FILTERS };
    for (const key of filters) next[key] = (params.get(key) ?? '').split(',').filter(Boolean);
    setApplied(next);
    setCategory(params.get('category') || 'all');
    setSearch(params.get('q') ?? '');
    setDebounced(params.get('q') ?? '');
    const order = params.get('sort') as PracticeSort;
    if (Object.hasOwn(sorts, order)) setSort(order);
    setReady(true);
    const onScroll = () => setScrolled(window.scrollY > 650);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(search.trim()), 250);
    return () => clearTimeout(timer);
  }, [search]);

  const params = new URLSearchParams();
  if (category !== 'all') params.set('category', category);
  if (debounced) params.set('q', debounced);
  if (sort !== 'recommended') params.set('sort', sort);
  for (const key of filters) if (applied[key].length) params.set(key, applied[key].join(','));
  const query = params.toString();

  useEffect(() => {
    if (ready) window.history.replaceState(null, '', window.location.pathname + (query ? '?' + query : ''));
  }, [ready, query]);

  const categories = useQuery({
    queryKey: ['practice-categories'],
    queryFn: () => apiFetch<{ data: PracticeCategoryCount[] }>('/practice/categories'),
  });
  const progress = useQuery({
    queryKey: ['practice-progress', user?.id],
    queryFn: () => apiFetch<{ data: PracticeProgressSummary }>('/practice/progress'),
  });
  const facets = usePracticeFilters();
  const topics = ranked(facets.data?.data?.topics);
  const companies = ranked(facets.data?.data?.companies);
  const getPage = (page: number, size: number) =>
    apiFetch<QuestionsPage>(`/practice/questions?${query ? query + '&' : ''}limit=${size}&page=${page}`);
  const list = useInfiniteQuery({
    queryKey: ['practice-questions', user?.id ?? 'guest', query],
    enabled: ready,
    initialPageParam: 1,
    queryFn: ({ pageParam }) => getPage(pageParam, SIZE),
    getNextPageParam: ({ meta }) => meta.page < meta.totalPages ? meta.page + 1 : undefined,
  });

  const bookmark = useMutation({
    mutationFn: (slug: string) => apiFetch<{ data: { isBookmarked: boolean } }>(
      '/practice/questions/' + slug + '/bookmark', { method: 'POST' },
    ),
    onSuccess: async ({ data }, slug) => {
      const queryKey = ['practice-questions', user?.id ?? 'guest'];
      // A pending next page holds a snapshot of the previous pages. Discard it
      // before updating the bookmark so a late response cannot undo the change.
      await queryClient.cancelQueries({ queryKey, predicate: q => !!q.state.data });
      queryClient.setQueriesData<InfiniteData<QuestionsPage>>(
        { queryKey },
        old => old && ({ ...old, pages: old.pages.map(page => ({
          ...page, data: page.data.map(q => q.slug === slug ? { ...q, ...data } : q),
        })) }),
      );
      void queryClient.invalidateQueries({
        queryKey, predicate: q => String(q.queryKey[2]).includes('BOOKMARKED'),
      });
      void queryClient.invalidateQueries({ queryKey: ['practice-question', slug] });
      void queryClient.invalidateQueries({ queryKey: ['coding-arena-questions'] });
    },
  });

  const loadedPages = list.data?.pages;
  const pages = loadedPages ?? [];
  const total = pages[0]?.meta.total ?? 0;
  const questions = [...new Map(pages.flatMap(p => p.data).map(item => [item.id, item])).values()];
  const [activePage, setActivePage] = useState(1);
  const manualPageJumpUntilRef = useRef(0);

  useEffect(() => {
    setActivePage(1);
  }, [query]);

  useEffect(() => {
    if (!loadedPages || loadedPages.length < 2 || typeof IntersectionObserver === 'undefined') return;
    const slugToPage = new Map<string, number>();
    for (const p of loadedPages) {
      const firstSlug = p.data[0]?.slug;
      if (firstSlug) slugToPage.set(firstSlug, p.meta.page);
    }
    if (!slugToPage.size) return;

    const visiblePages = new Set<number>();
    const observer = new IntersectionObserver(
      (entries) => {
        if (Date.now() < manualPageJumpUntilRef.current) return;
        for (const entry of entries) {
          const slug = entry.target?.getAttribute?.('data-slug');
          const pageNum = slug ? slugToPage.get(slug) : undefined;
          if (!pageNum) continue;
          if (entry.isIntersecting) visiblePages.add(pageNum);
          else visiblePages.delete(pageNum);
        }
        if (visiblePages.size > 0) {
          setActivePage(Math.min(...visiblePages));
        }
      },
      { rootMargin: '-80px 0px -35% 0px', threshold: 0.01 },
    );

    for (const slug of slugToPage.keys()) {
      const el = document.querySelector(`[data-slug="${CSS.escape(slug)}"]`);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [loadedPages]);
  const shuffle = useMutation({
    mutationFn: async () => {
      const index = Math.floor(Math.random() * total);
      const item = questions[index] ?? (await getPage(index + 1, 1)).data[0];
      if (item) router.push('/practice/' + item.slug);
    },
  });
  const summary = progress.data?.data;
  const saved = applied.status.includes('BOOKMARKED');
  const toggle = (key: keyof PracticeFilterState, value: string) => {
    const current = applied[key];
    setApplied({ ...applied, [key]: current.includes(value)
      ? current.filter(item => item !== value) : [...current, value] });
  };
  const clear = () => {
    setApplied(EMPTY_FILTERS);
    setSearch('');
    setDebounced('');
    setCategory('all');
    setShowFilters(false);
    if (tabs.current) tabs.current.scrollLeft = 0;
  };
  const activeFilters = filters.flatMap(key => applied[key].map(value => ({
    key, value, label: topics.concat(companies).find(item => item.slug === value)?.name
      ?? STATUS_FILTER_OPTIONS.find(s => s.value === value)?.label
      ?? DIFFICULTY_LABELS[value as keyof typeof DIFFICULTY_LABELS]
      ?? FORMAT_LABELS[value as keyof typeof FORMAT_LABELS] ?? value,
  })));
  const goToList = () => toolbar.current?.scrollIntoView({ block: 'start' });
  const sidebar = <PracticeProgressSidebar progress={summary} loading={progress.isLoading}
    companies={companies} active={applied.companies} onToggle={slug => {
      toggle('companies', slug);
      setShowProgress(false);
      goToList();
    }} />;

  return <div className="pr-layout">
    <div className="pr-main">
      <PracticeHighlights
        daily={progress.isError ? null : summary?.dailyChallenge}
        completedToday={summary?.dailyChallengeCompletedToday}
        saved={saved}
        onSaved={() => {
          clear();
          if (!saved) setApplied({ ...EMPTY_FILTERS, status: ['BOOKMARKED'] });
        }}
      />
      {!!topics.length && <section className="pr-topics" aria-label="Topics">
        <div id="pr-topics" data-expanded={expanded}>
          {topics.map(t => <button key={t.slug} aria-pressed={applied.topics.includes(t.slug)}
            onFocus={e => {
              if (e.currentTarget.offsetTop > (e.currentTarget.parentElement?.offsetTop ?? 0)) setExpanded(true);
            }}
            onClick={() => toggle('topics', t.slug)}>{t.name}<span>{t.count}</span></button>)}
        </div>
        <button className="pr-expand" aria-expanded={expanded} aria-controls="pr-topics"
          onClick={() => setExpanded(!expanded)}>{expanded ? 'Collapse' : 'Expand'}<ChevronDown /></button>
      </section>}

      <div className="pr-categories">
        <button className="pr-pan" aria-label="Previous categories"
          onClick={() => tabs.current?.scrollBy({ left: -280 })}><ChevronLeft /></button>
        <div className="no-scrollbar" role="tablist" aria-label="Question categories" ref={tabs}>
          {categories.data?.data.map(cat => {
            const Icon = CATEGORY_ICONS[cat.slug] ?? CATEGORY_ICONS.all!;
            return <button key={cat.slug} role="tab" aria-selected={category === cat.slug}
              title={cat.label} onClick={() => setCategory(cat.slug)}>
              <Icon />{shortNames[cat.slug] ?? cat.label}<small>{cat.count}</small>
            </button>;
          })}
          {categories.isLoading && <Skeleton className="h-9 w-full" />}
        </div>
        <button className="pr-pan" aria-label="Next categories"
          onClick={() => tabs.current?.scrollBy({ left: 280 })}><ChevronRight /></button>
      </div>

      <section className="pr-results" aria-label="Question listing">
        <div className="pr-toolbar" ref={toolbar}>
          <label className="pr-search">
            <Search /><input type="search" aria-label="Search questions, topics or companies"
              placeholder="Search questions" value={search} onChange={e => setSearch(e.target.value)} />
          </label>
          <label className="pr-control pr-sort" title={'Sort by ' + sorts[sort]}>
            <ArrowUpDown /><span>{sorts[sort]}</span>
            <select aria-label="Sort by" value={sort} onChange={e => setSort(e.target.value as PracticeSort)}>
              {Object.entries(sorts).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
            </select>
          </label>
          <button className="pr-control" aria-label="Filters" onClick={() => { setDraft(applied); setShowFilters(true); }}>
            <SlidersHorizontal /><span>Filters</span>{!!activeFilters.length && <b>{activeFilters.length}</b>}
          </button>
          {summary && <button className="pr-completion" onClick={() => setShowProgress(true)} title="View practice activity">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="9" stroke="var(--border-hover)" />
              <circle cx="12" cy="12" r="9" stroke="var(--success)" pathLength={100}
                strokeDasharray={100 * summary.solvedCount / (summary.totalQuestions || 1) + ' 100'}/>
            </svg>
            {summary.solvedCount}/{summary.totalQuestions} solved
          </button>}
          <button className="pr-shuffle" aria-label="Pick a random problem" title="Pick a random problem"
            disabled={!total || shuffle.isPending} onClick={() => shuffle.mutate()}><Shuffle /></button>
        </div>
        {!!activeFilters.length && <div className="pr-filters">
          {activeFilters.map(({ key, value, label }) => <button key={key + value} onClick={() => toggle(key, value)}>
            {label}<X size={12}/></button>)}
          <button onClick={clear}>Clear all</button>
        </div>}
        {(bookmark.isError || shuffle.isError) && <p role="alert" className="pr-note">
          {bookmark.isError ? 'Unable to update your bookmark.' : 'Unable to open a random question.'} Please try again.
        </p>}
        {list.isPending ? <div className="space-y-2" role="status" aria-label="Loading problems">
          {Array.from({ length: 10 }, (_, i) => <Skeleton key={i} className="h-11 w-full" />)}
        </div> : list.isError && !questions.length ?
          <div className="pr-empty"><h2>Could not load questions</h2>
            <Button variant="outline" onClick={() => void list.refetch()}>Retry</Button>
          </div> : !questions.length ?
          <div className="pr-empty"><h2>{saved ? 'No saved questions in this selection' : 'No matching questions'}</h2>
            <Button variant="outline" onClick={clear}>Show all questions</Button>
          </div> : <>
            <div className="pr-row pr-column-head" aria-hidden="true">
              <div className="pr-problem">
                <span /><span>Problem · {total}</span><span className="pr-topic-name">Topic</span>
                <span className="pr-rate">Acceptance</span><span className="pr-solves">Solves</span>
                <span className="pr-time">Avg. time</span><span>Difficulty</span>
              </div>
            </div>
            <div className="pr-rows">
              {questions.map(q => <ProblemRow key={q.id} question={q} pending={bookmark.isPending}
                bookmark={() => bookmark.mutate(q.slug)} />)}
            </div>
            <AutoPage query={list} />
            <div className="pr-footer">
              <span role="status">
                {questions.length} of {total} questions
                {pages.length > 1 ? ` · Page ${activePage} of ${pages.length}` : ''}
              </span>
              {pages.length > 1 && <nav aria-label="Jump to loaded page">
                {pages.map(({ meta, data }) => {
                  const isCurrent = activePage === meta.page;
                  return (
                    <button
                      key={meta.page}
                      type="button"
                      aria-current={isCurrent ? 'page' : undefined}
                      aria-label={`Page ${meta.page}`}
                      title={`Jump to page ${meta.page}`}
                      onClick={() => {
                        manualPageJumpUntilRef.current = Date.now() + 900;
                        setActivePage(meta.page);
                        const firstSlug = data[0]?.slug;
                        if (firstSlug) {
                          document
                            .querySelector(`[data-slug="${CSS.escape(firstSlug)}"]`)
                            ?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
                        }
                      }}
                    >
                      {meta.page}
                    </button>
                  );
                })}
              </nav>}
            </div>
          </>}
      </section>
    </div>
    <aside className="pr-rail">{sidebar}</aside>
    {scrolled && <button className="pr-up" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0 })}><ArrowUp /></button>}
    <Modal open={showFilters} onClose={() => setShowFilters(false)} title="Filter questions">
      <PracticeFiltersPanel draft={draft} onChangeDraft={setDraft} onClear={clear} inDrawer
        onApply={() => { setApplied(draft); setShowFilters(false); }} />
    </Modal>
    <Modal open={showProgress} onClose={() => setShowProgress(false)} title="Practice activity">
      <div className="max-h-[70dvh] overflow-y-auto">{sidebar}</div>
    </Modal>
  </div>;
}
