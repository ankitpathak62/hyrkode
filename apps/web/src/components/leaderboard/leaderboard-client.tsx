'use client';

import type {
  CompanyCardItem,
  LeaderboardMyRankingDto,
  LeaderboardResponseDto,
  LeaderboardScope,
  RankTierDto,
  XpRewardRulesDto,
} from '@hyrkode/shared';
import { useQuery } from '@tanstack/react-query';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  Flame,
  Info,
  Minus,
  Search,
  SlidersHorizontal,
  Trophy,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { CompanyBadge } from '@/components/companies/company-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/hooks/use-auth';
import { apiFetch } from '@/lib/api-client';
import { cn } from '@/lib/utils';

const RankHistoryChart = dynamic(
  () => import('./rank-history-chart').then((m) => m.RankHistoryChart),
  {
    ssr: false,
    loading: () => <Skeleton className="h-64 w-full rounded-xl" />,
  },
);

const LEADERBOARD_TABS: Array<{ key: LeaderboardScope; label: string }> = [
  { key: 'global', label: 'Global' },
  { key: 'weekly', label: 'Weekly' },
  { key: 'monthly', label: 'Monthly' },
  { key: 'coding', label: 'Coding' },
  { key: 'company', label: 'Company-wise' },
];

const FALLBACK_COMPANY_OPTIONS = [
  { slug: 'tcs', name: 'TCS', logoUrl: '/logos/companies/tcs.svg', brandColor: '#2563EB' },
  { slug: 'infosys', name: 'Infosys', logoUrl: '/logos/companies/infosys.svg', brandColor: '#007CC3' },
  { slug: 'wipro', name: 'Wipro', logoUrl: '/logos/companies/wipro.svg', brandColor: '#7C3AED' },
  { slug: 'google', name: 'Google', logoUrl: '/logos/companies/google.svg', brandColor: '#2563EB' },
  { slug: 'microsoft', name: 'Microsoft', logoUrl: '/logos/companies/microsoft.svg', brandColor: '#0284C7' },
  { slug: 'amazon', name: 'Amazon', logoUrl: '/logos/companies/amazon.svg', brandColor: '#D97706' },
];

function RankMovement({ change }: { change: number }) {
  if (change > 0) {
    return (
      <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-emerald-600">
        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        {change}
      </span>
    );
  }
  if (change < 0) {
    return (
      <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-rose-600">
        <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
        {Math.abs(change)}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center text-xs text-[var(--muted-foreground)]" title="Unchanged">
      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
    </span>
  );
}

export function LeaderboardClient() {
  const { isAuthenticated } = useAuth();
  const [scope, setScope] = useState<LeaderboardScope>('global');
  const [companySlug, setCompanySlug] = useState('tcs');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [sort, setSort] = useState<'xp' | 'solved' | 'accuracy' | 'streak'>('xp');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [tierFilter, setTierFilter] = useState('');
  const [countryFilter, setCountryFilter] = useState('');
  const [collegeFilter, setCollegeFilter] = useState('');
  const [activityFilter, setActivityFilter] = useState('');
  const [pageSize, setPageSize] = useState(20);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQ(searchInput.trim());
      setPageSize(20);
    }, 250);
    return () => clearTimeout(t);
  }, [searchInput]);

  const ranksQuery = useQuery({
    queryKey: ['leaderboard-ranks'],
    queryFn: () =>
      apiFetch<{
        data: { tiers: RankTierDto[]; rewardRules: XpRewardRulesDto };
      }>('/leaderboard/ranks'),
  });

  const companiesQuery = useQuery({
    queryKey: ['leaderboard-companies'],
    queryFn: () =>
      apiFetch<{ data: CompanyCardItem[] }>('/companies?limit=50&sort=popular'),
  });

  const rawCompanies = companiesQuery.data?.data;
  const companyOptions =
    Array.isArray(rawCompanies) && rawCompanies.length > 0
      ? rawCompanies.map((c) => ({
          slug: c.slug,
          name: c.name,
          logoUrl: c.logoUrl,
          brandColor: c.brandColor,
        }))
      : FALLBACK_COMPANY_OPTIONS;

  const activeCompanyOption =
    companyOptions.find((c) => c.slug === companySlug) ?? companyOptions[0];

  const myRankingQuery = useQuery({
    queryKey: ['leaderboard-me'],
    queryFn: () =>
      apiFetch<{ data: LeaderboardMyRankingDto }>('/leaderboard/me'),
    enabled: isAuthenticated,
    retry: false,
  });

  const endpointBase =
    scope === 'company' ? `/leaderboard/company/${companySlug}` : `/leaderboard/${scope}`;
  const qs = new URLSearchParams();
  if (debouncedQ) qs.set('q', debouncedQ);
  if (sort !== 'xp') qs.set('sort', sort);
  if (tierFilter) qs.set('tier', tierFilter);
  if (countryFilter.trim()) qs.set('country', countryFilter.trim());
  if (collegeFilter.trim()) qs.set('college', collegeFilter.trim());
  if (activityFilter) qs.set('activity', activityFilter);
  qs.set('page', '1');
  qs.set('limit', String(pageSize));

  const boardQuery = useQuery({
    queryKey: ['leaderboard-board', endpointBase, qs.toString()],
    queryFn: () =>
      apiFetch<{ data: LeaderboardResponseDto }>(`${endpointBase}?${qs.toString()}`),
  });

  const board = boardQuery.data?.data;
  const myRank = myRankingQuery.data?.data ?? null;
  const tiers = ranksQuery.data?.data.tiers ?? [];
  const rewardRules = ranksQuery.data?.data.rewardRules;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* 2. Page Header */}
      <section className="flex flex-col gap-4 border-b border-[var(--border)] pb-5 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Leaderboard
            </h1>
            <Badge variant="success">100% Free &amp; Merit-Based</Badge>
          </div>
          <p className="text-sm text-[var(--muted-foreground)]">
            Track your progress, compete with learners and improve your global ranking.
          </p>
          <p className="inline-flex items-center gap-1.5 text-xs text-[var(--muted-foreground)]">
            <Info className="h-3.5 w-3.5 text-[var(--primary)]" aria-hidden="true" />
            <span>Rankings are based on verified learning activity and performance.</span>
          </p>
        </div>

        {isAuthenticated && myRank ? (
          <Card className="flex items-center gap-3 px-4 py-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--primary)] text-sm font-bold text-white">
              {myRank.displayName.slice(0, 1).toUpperCase()}
            </span>
            <div>
              <p className="text-xs text-[var(--muted-foreground)]">
                @{myRank.username} · {myRank.currentTier.name}
              </p>
              <p className="text-sm font-bold">
                Global Rank: {myRank.globalRank ? `#${myRank.globalRank}` : 'Unranked'} ({myRank.totalXp} XP)
              </p>
            </div>
          </Card>
        ) : null}
      </section>

      {/* 3. Leaderboard Categories */}
      <section aria-label="Leaderboard Categories" className="space-y-3">
        <div
          role="tablist"
          aria-label="Leaderboard scopes"
          className="flex gap-2 overflow-x-auto pb-1"
        >
          {LEADERBOARD_TABS.map((tab) => {
            const active = scope === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setScope(tab.key);
                  setPageSize(20);
                }}
                className={cn(
                  'min-h-[40px] shrink-0 rounded-xl border px-4 py-2 text-xs font-semibold transition cursor-pointer',
                  active
                    ? 'border-[var(--primary)] bg-[var(--primary)] text-white shadow-sm'
                    : 'border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:bg-[var(--muted)]',
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {scope === 'company' ? (
          <Card className="flex flex-col gap-2 bg-blue-50/40 p-3.5 dark:bg-blue-950/20 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2.5">
              <CompanyBadge
                name={board?.companyName ?? activeCompanyOption?.name ?? companySlug}
                brandColor={activeCompanyOption?.brandColor}
                logoUrl={board?.companyLogoUrl ?? activeCompanyOption?.logoUrl}
                size="xs"
              />
              <label
                htmlFor="company-lb-select"
                className="text-xs font-semibold text-[var(--foreground)]"
              >
                Select Company:
              </label>
              <select
                id="company-lb-select"
                value={companySlug}
                onChange={(e) => setCompanySlug(e.target.value)}
                className="h-9 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 text-xs font-semibold"
              >
                {companyOptions.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <p className="text-[11px] text-[var(--muted-foreground)]">
              Based on Hyrkode company-tagged practice activity — not official company rankings.
            </p>
          </Card>
        ) : null}
      </section>

      {/* Main Layout: Board + Your Ranking / Rank Tiers */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          {/* 4. Top Three Podium Section */}
          {board && board.topThree.length > 0 ? (
            <section aria-label="Top Three Ranks" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {board.topThree.map((entry) => (
                <Card
                  key={entry.userId}
                  className={cn(
                    'p-4',
                    entry.rank === 1 && 'border-blue-300 bg-blue-50/40 dark:border-blue-900 dark:bg-blue-950/20',
                    entry.isCurrentUser && 'ring-2 ring-[var(--primary)]/40',
                  )}
                >
                  <div className="flex items-center justify-between">
                    <Badge variant={entry.rank === 1 ? 'default' : 'outline'}>
                      Rank #{entry.rank}
                    </Badge>
                    <span
                      className="text-[11px] font-semibold"
                      style={{ color: entry.tierColor }}
                    >
                      {entry.tierName}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center gap-2.5">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--primary)] text-xs font-bold text-white">
                      {entry.displayName.slice(0, 1).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">{entry.displayName}</p>
                      <p className="truncate text-xs text-[var(--muted-foreground)]">
                        @{entry.username}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-[var(--border)] pt-2.5 text-xs">
                    <span className="font-bold text-[var(--primary)]">{entry.xp} XP</span>
                    <span className="text-[var(--muted-foreground)]">
                      {entry.solvedCount} Solved
                    </span>
                  </div>
                </Card>
              ))}
            </section>
          ) : null}

          {/* 9. Search and Filters */}
          <Card className="p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]"
                  aria-hidden="true"
                />
                <Input
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search by username or display name..."
                  aria-label="Search leaderboard users"
                  className="pl-9"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setFiltersOpen(!filtersOpen)}
                >
                  <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                  <span>Filters</span>
                </Button>

                <select
                  aria-label="Sort leaderboard"
                  value={sort}
                  onChange={(e) =>
                    setSort(e.target.value as 'xp' | 'solved' | 'accuracy' | 'streak')
                  }
                  className="h-9 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 text-xs font-medium"
                >
                  <option value="xp">Sort: XP (Default)</option>
                  <option value="solved">Sort: Solved</option>
                  <option value="accuracy">Sort: Accuracy</option>
                  <option value="streak">Sort: Streak</option>
                </select>
              </div>
            </div>

            {filtersOpen ? (
              <div className="mt-3 grid grid-cols-1 gap-2.5 border-t border-[var(--border)] pt-3 sm:grid-cols-4">
                <select
                  aria-label="Filter by rank tier"
                  value={tierFilter}
                  onChange={(e) => setTierFilter(e.target.value)}
                  className="h-9 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 text-xs"
                >
                  <option value="">All Rank Tiers</option>
                  {tiers.map((t) => (
                    <option key={t.level} value={String(t.level)}>
                      L{t.level} · {t.name}
                    </option>
                  ))}
                </select>

                <Input
                  value={countryFilter}
                  onChange={(e) => setCountryFilter(e.target.value)}
                  placeholder="Country (optional)"
                  aria-label="Filter by country"
                  className="h-9 min-h-0 text-xs"
                />

                <Input
                  value={collegeFilter}
                  onChange={(e) => setCollegeFilter(e.target.value)}
                  placeholder="College (optional)"
                  aria-label="Filter by college"
                  className="h-9 min-h-0 text-xs"
                />

                <select
                  aria-label="Filter by activity level"
                  value={activityFilter}
                  onChange={(e) => setActivityFilter(e.target.value)}
                  className="h-9 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 text-xs"
                >
                  <option value="">All Activity</option>
                  <option value="active_7d">Active Last 7 Days</option>
                  <option value="streak_3d">3+ Day Streak</option>
                </select>
              </div>
            ) : null}
          </Card>

          {/* 5. Leaderboard Table (Desktop/Tablet) & Compact Cards (Mobile) */}
          {boardQuery.isLoading ? (
            <div className="space-y-2.5">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full rounded-xl" />
              ))}
            </div>
          ) : boardQuery.isError ? (
            <Card className="p-6 text-center">
              <AlertCircle className="mx-auto h-8 w-8 text-[var(--danger)]" aria-hidden="true" />
              <p className="mt-2 text-sm font-semibold">Failed to load leaderboard</p>
              <Button
                size="sm"
                variant="outline"
                onClick={() => void boardQuery.refetch()}
                className="mt-4"
              >
                Retry
              </Button>
            </Card>
          ) : !board || board.entries.length === 0 ? (
            <Card className="p-8 text-center">
              <Trophy className="mx-auto h-8 w-8 text-[var(--muted-foreground)]" aria-hidden="true" />
              <p className="mt-2 text-sm font-semibold">No ranked learners yet</p>
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                Log in and solve verified questions or mock tests to earn XP and appear on the leaderboard.
              </p>
              <Link href="/practice" className="mt-4 inline-block">
                <Button size="sm">Start Practicing</Button>
              </Link>
            </Card>
          ) : (
            <>
              {/* Desktop/Tablet Table */}
              <Card className="hidden overflow-hidden md:block">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[var(--border)] bg-[var(--muted)]/60 text-[var(--muted-foreground)]">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Rank</th>
                        <th className="px-4 py-3 font-semibold">User</th>
                        <th className="px-4 py-3 font-semibold">XP</th>
                        <th className="px-4 py-3 font-semibold">Solved</th>
                        <th className="px-4 py-3 font-semibold">Accuracy</th>
                        <th className="px-4 py-3 font-semibold">Streak</th>
                        <th className="px-4 py-3 font-semibold">Change</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]">
                      {board.entries.map((entry) => (
                        <tr
                          key={entry.userId}
                          className={cn(
                            'transition hover:bg-[var(--muted)]/40',
                            entry.isCurrentUser &&
                              'bg-blue-50/70 font-semibold dark:bg-blue-950/30',
                          )}
                        >
                          <td className="px-4 py-3 font-bold">#{entry.rank}</td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2.5">
                              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--primary)] text-xs font-bold text-white">
                                {entry.displayName.slice(0, 1).toUpperCase()}
                              </span>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="truncate font-semibold">
                                    {entry.displayName}
                                  </span>
                                  {entry.isCurrentUser ? (
                                    <Badge className="text-[10px]">You</Badge>
                                  ) : null}
                                </div>
                                <span className="text-[11px] text-[var(--muted-foreground)]">
                                  @{entry.username} · {entry.tierName}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 font-bold text-[var(--primary)]">
                            {entry.xp}
                          </td>
                          <td className="px-4 py-3">{entry.solvedCount}</td>
                          <td className="px-4 py-3">{entry.accuracy}%</td>
                          <td className="px-4 py-3">
                            <span className="inline-flex items-center gap-1">
                              <Flame className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                              {entry.streak}d
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <RankMovement change={entry.rankChange} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>

              {/* Mobile Compact Cards */}
              <div className="space-y-2.5 md:hidden">
                {board.entries.map((entry) => (
                  <Card
                    key={entry.userId}
                    className={cn(
                      'p-3.5',
                      entry.isCurrentUser && 'border-[var(--primary)] bg-blue-50/50 dark:bg-blue-950/30',
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="text-sm font-bold">#{entry.rank}</span>
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--primary)] text-xs font-bold text-white">
                          {entry.displayName.slice(0, 1).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">{entry.displayName}</p>
                          <p className="truncate text-[11px] text-[var(--muted-foreground)]">
                            @{entry.username} · {entry.tierName}
                          </p>
                        </div>
                      </div>
                      <RankMovement change={entry.rankChange} />
                    </div>
                    <div className="mt-3 grid grid-cols-4 gap-2 border-t border-[var(--border)] pt-2 text-center text-[11px]">
                      <div>
                        <p className="font-bold text-[var(--primary)]">{entry.xp}</p>
                        <p className="text-[var(--muted-foreground)]">XP</p>
                      </div>
                      <div>
                        <p className="font-bold">{entry.solvedCount}</p>
                        <p className="text-[var(--muted-foreground)]">Solved</p>
                      </div>
                      <div>
                        <p className="font-bold">{entry.accuracy}%</p>
                        <p className="text-[var(--muted-foreground)]">Accuracy</p>
                      </div>
                      <div>
                        <p className="font-bold">{entry.streak}d</p>
                        <p className="text-[var(--muted-foreground)]">Streak</p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>

              {board.entries.length < board.meta.total ? (
                <div className="flex justify-center pt-1">
                  <Button
                    variant="outline"
                    onClick={() => setPageSize((prev) => prev + 20)}
                  >
                    Load More ({board.meta.total - board.entries.length} remaining)
                  </Button>
                </div>
              ) : null}

              <p className="text-[11px] text-[var(--muted-foreground)]">
                Tie-breaking order: {board.meta.tieBreakingRule} · Timezone: {board.meta.timezone}
              </p>
            </>
          )}

          {/* 10. Rank History & Performance (Authenticated) */}
          {isAuthenticated ? <RankHistoryChart /> : null}
        </div>

        {/* Right Column: Your Ranking + Rank System + XP Rules */}
        <aside className="space-y-4 lg:col-span-4">
          {/* 6. Your Ranking */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Your Ranking</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {!isAuthenticated ? (
                <div className="space-y-3 text-xs text-[var(--muted-foreground)]">
                  <p>
                    Log in to track your ranking and compete with other learners.
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <Link href="/login?next=/leaderboard">
                      <Button variant="outline" size="sm" className="w-full">
                        Login
                      </Button>
                    </Link>
                    <Link href="/register?next=/leaderboard">
                      <Button size="sm" className="w-full">
                        Sign Up
                      </Button>
                    </Link>
                  </div>
                </div>
              ) : myRankingQuery.isLoading ? (
                <Skeleton className="h-44 w-full" />
              ) : myRank ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg border border-[var(--border)] p-2.5">
                      <p className="text-sm font-bold">
                        {myRank.globalRank ? `#${myRank.globalRank}` : '—'}
                      </p>
                      <p className="text-[10px] text-[var(--muted-foreground)]">Global</p>
                    </div>
                    <div className="rounded-lg border border-[var(--border)] p-2.5">
                      <p className="text-sm font-bold">
                        {myRank.weeklyRank ? `#${myRank.weeklyRank}` : '—'}
                      </p>
                      <p className="text-[10px] text-[var(--muted-foreground)]">Weekly</p>
                    </div>
                    <div className="rounded-lg border border-[var(--border)] p-2.5">
                      <p className="text-sm font-bold">
                        {myRank.monthlyRank ? `#${myRank.monthlyRank}` : '—'}
                      </p>
                      <p className="text-[10px] text-[var(--muted-foreground)]">Monthly</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-lg bg-[var(--muted)]/60 p-2.5">
                      <span className="text-[var(--muted-foreground)]">Total XP</span>
                      <p className="mt-0.5 font-bold text-[var(--primary)]">{myRank.totalXp}</p>
                    </div>
                    <div className="rounded-lg bg-[var(--muted)]/60 p-2.5">
                      <span className="text-[var(--muted-foreground)]">Solved</span>
                      <p className="mt-0.5 font-bold">{myRank.questionsSolved}</p>
                    </div>
                    <div className="rounded-lg bg-[var(--muted)]/60 p-2.5">
                      <span className="text-[var(--muted-foreground)]">Streak</span>
                      <p className="mt-0.5 font-bold">{myRank.currentStreak} Days</p>
                    </div>
                    <div className="rounded-lg bg-[var(--muted)]/60 p-2.5">
                      <span className="text-[var(--muted-foreground)]">Accuracy</span>
                      <p className="mt-0.5 font-bold">{myRank.accuracy}%</p>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold">{myRank.currentTier.name}</span>
                      <span className="text-[var(--muted-foreground)]">
                        {myRank.nextTier
                          ? `${myRank.xpToNextRank} XP to ${myRank.nextTier.name}`
                          : 'Max Tier Reached'}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--muted)]">
                      <div
                        className="h-full rounded-full bg-[var(--primary)]"
                        style={{ width: `${myRank.progressPercent}%` }}
                      />
                    </div>
                  </div>

                  <Link href="/profile" className="block">
                    <Button variant="outline" size="sm" className="w-full">
                      View My Profile
                    </Button>
                  </Link>
                </div>
              ) : null}
            </CardContent>
          </Card>

          {/* 7. Configurable 8-Tier Rank System */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Rank Tiers</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1.5">
              {tiers.map((tier) => (
                <div
                  key={tier.level}
                  className="flex items-center justify-between rounded-lg border border-[var(--border)] px-3 py-2 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: tier.badgeColor }}
                    />
                    <span className="font-semibold">
                      L{tier.level} · {tier.name}
                    </span>
                  </div>
                  <span className="text-[var(--muted-foreground)]">{tier.minXp}+ XP</span>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* 8. Configurable XP Earning Rules */}
          {rewardRules ? (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">How XP Works</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1.5 text-xs">
                {[
                  { label: 'Daily Challenge', xp: rewardRules.dailyChallenge },
                  { label: 'Solve Easy Question', xp: rewardRules.easyQuestion },
                  { label: 'Solve Medium Question', xp: rewardRules.mediumQuestion },
                  { label: 'Solve Hard Question', xp: rewardRules.hardQuestion },
                  { label: 'Complete Mock Test', xp: rewardRules.mockTestComplete },
                  { label: 'Weekly Practice Goal', xp: rewardRules.weeklyGoalComplete },
                ].map((r) => (
                  <div key={r.label} className="flex items-center justify-between py-1">
                    <span className="text-[var(--muted-foreground)]">{r.label}</span>
                    <Badge variant="outline">+{r.xp} XP</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
