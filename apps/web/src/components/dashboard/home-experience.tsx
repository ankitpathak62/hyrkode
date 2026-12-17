'use client';

import type { DashboardOverview, LeaderboardResponseDto } from '@hyrkode/shared';
import { useQuery } from '@tanstack/react-query';
import { InterviewBot } from '@/components/interview/bot';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  Bot,
  Briefcase,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Coins,
  Flame,
  RefreshCw,
  Star,
  Terminal,
  Trophy,
} from 'lucide-react';
import { useState } from 'react';
import { CompanyBadge } from '@/components/companies/company-badge';
import { ApiStatusBadge } from '@/components/system/api-status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { apiFetch } from '@/lib/api-client';
import { cn } from '@/lib/utils';
import { RoleIcon } from './role-icon';

const FEATURE_CARDS = [
  {
    title: 'Company Preparation',
    description: 'Verified company-wise patterns, syllabi, and structured placement tracks.',
    cta: 'Explore Companies',
    href: '/companies',
    icon: Building2,
  },
  {
    title: 'Role-Based Practice',
    description: 'Focused problem sets tailored for Frontend, Backend, Data & Core CS.',
    cta: 'Explore Practice',
    href: '/practice',
    icon: Briefcase,
  },
  {
    title: 'Coding Arena',
    description: 'Write, compile, and test across 10 languages in an isolated execution sandbox.',
    cta: 'Start Coding',
    href: '/coding',
    icon: Code2,
  },
  {
    title: 'AI Interview',
    description: 'Practise résumé questions with Mira in Hindi or English, by voice or text.',
    cta: 'Meet Mira',
    href: '/ai-interview',
    icon: Bot,
  },
  {
    title: 'Mock Tests',
    description: 'Timed sectional exams with real test pacing and accuracy breakdown.',
    cta: 'Take a Test',
    href: '/mock-tests',
    icon: ClipboardCheck,
  },
  {
    title: 'Earn Coins & Rewards',
    description: 'Solve daily challenges, build streaks, and redeem verified reward points.',
    cta: 'View Leaderboard',
    href: '/leaderboard',
    icon: Star,
  },
] as const;

const TRACK_FILTERS = ['All', 'Development', 'Data & AI', 'Infrastructure', 'Other'] as const;

export function HomeExperience() {
  const [selectedTrack, setSelectedTrack] = useState<string>('All');

  const overviewQuery = useQuery({
    queryKey: ['dashboard-overview'],
    queryFn: () => apiFetch<{ data: DashboardOverview }>('/dashboard/overview'),
  });

  const leaderboardQuery = useQuery({
    queryKey: ['home-leaderboard-preview'],
    queryFn: () =>
      apiFetch<{ data: LeaderboardResponseDto }>('/leaderboard/global?limit=5'),
  });

  const overview = overviewQuery.data?.data;
  const companies = overview?.companies ?? [];
  const allRoles = overview?.roles ?? [];
  const roles = allRoles.filter(
    (role) => selectedTrack === 'All' || role.track === selectedTrack,
  );
  const topLeaders = leaderboardQuery.data?.data?.entries ?? [];

  return (
    <div className="page-container space-y-12 py-8 sm:space-y-16 sm:py-12">
      {/* Hero Section */}
      <section className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-5 lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--surface-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)]">
              <Terminal className="h-3.5 w-3.5 text-[var(--primary)]" aria-hidden="true" />
              <span>Placement &amp; Coding Workspace</span>
            </span>
            <ApiStatusBadge />
          </div>

          <h1 className="text-[clamp(1.875rem,3.6vw,3.375rem)] leading-[1.08] font-bold tracking-[-0.03em] text-[var(--text-primary)]">
            Crack MNC Placements with{' '}
            <span className="text-[var(--primary)]">Confidence</span>
          </h1>

          <p className="max-w-[54ch] text-[15px] leading-relaxed text-[var(--text-secondary)] sm:text-base">
            100% Free. Learn, Practice and Prepare Without Paying Anything. Practice
            coding, solve aptitude, take timed mock tests, and prepare for top technology
            companies.
          </p>

          <ul className="grid grid-cols-1 gap-x-6 gap-y-2.5 text-sm font-medium text-[var(--text-primary)] min-[420px]:grid-cols-2 sm:flex sm:flex-wrap">
            {[
              '100% Free Forever',
              'Company-wise Practice',
              'Real Exam Experience',
              'Earn Coins & Streaks',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-[var(--primary)]"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
            <Link href="/dashboard" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto">
                <span>Open Learner Dashboard</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
            <Link href="/coding" className="w-full sm:w-auto">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                <Code2 className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
                <span>Start Coding Arena</span>
              </Button>
            </Link>
          </div>
        </div>

        {/* Hero Visual Frame */}
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
            <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface-elevated)] px-4 py-2.5 text-xs">
              <span className="font-mono font-medium text-[var(--text-primary)]">
                hyrkode://interview
              </span>
              <span className="text-[var(--text-secondary)]">
                Hindi · English
              </span>
            </div>

            <Link href="/ai-interview" className="group flex min-h-64 items-center overflow-hidden bg-[radial-gradient(ellipse_at_25%_50%,#284daa,#09162f_80%)] px-5 py-7 text-white sm:min-h-80">
              <div className="w-[46%] shrink-0"><InterviewBot state="Ready" /></div>
              <div className="space-y-3">
                <div className="text-xs font-semibold tracking-wide text-teal-200">INTERVIEW STUDIO</div>
                <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Meet Mira</h2>
                <p className="text-sm leading-relaxed text-blue-100">Practise answering questions about your projects out loud.</p>
                <span className="inline-flex items-center gap-2 text-sm font-bold text-teal-200 group-hover:underline">Start interview <ArrowRight size={16} /></span>
              </div>
            </Link>

            {/* Live Catalog Metrics Bar */}
            <div className="grid grid-cols-3 divide-x divide-[var(--border)] border-t border-[var(--border)] bg-[var(--surface)]">
              <div className="p-3 sm:p-4">
                <p className="text-[11px] font-medium text-[var(--text-secondary)] sm:text-xs">
                  MNC Tracks
                </p>
                <p className="mt-1 text-base font-bold tabular-nums text-[var(--primary)] sm:text-lg">
                  {overview ? overview.counts.companiesCount : '—'}
                </p>
              </div>
              <div className="p-3 sm:p-4">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-secondary)] sm:text-xs">
                  <Coins className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                  <span>Questions</span>
                </div>
                <p className="mt-1 text-base font-bold tabular-nums text-[var(--text-primary)] sm:text-lg">
                  {overview ? overview.counts.questionsCount : '—'}
                </p>
              </div>
              <div className="p-3 sm:p-4">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-secondary)] sm:text-xs">
                  <Flame className="h-3.5 w-3.5 text-orange-500" aria-hidden="true" />
                  <span>Mock Tests</span>
                </div>
                <p className="mt-1 text-base font-bold tabular-nums text-[var(--text-primary)] sm:text-lg">
                  {overview ? overview.counts.mockTestsCount : '—'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Top Companies Section */}
      <section aria-label="Top Companies" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
              Top Companies You Can Prepare For
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Verified company hiring patterns and question banks.
            </p>
          </div>
          <Link
            href="/companies"
            className="inline-flex min-h-[36px] items-center gap-1.5 text-sm font-semibold text-[var(--primary)] hover:underline underline-offset-4"
          >
            <span>View all companies</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
          {overviewQuery.isLoading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
              {Array.from({ length: 8 }).map((_, idx) => (
                <Skeleton key={idx} className="h-12 w-full" />
              ))}
            </div>
          ) : overviewQuery.isError ? (
            <div className="flex flex-col items-start justify-between gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] p-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2.5 text-sm text-[var(--text-secondary)]">
                <AlertCircle className="h-4 w-4 shrink-0 text-[var(--danger)]" aria-hidden="true" />
                <span>Unable to load company preparation tracks right now.</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => overviewQuery.refetch()}
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Retry</span>
              </Button>
            </div>
          ) : companies.length === 0 ? (
            <div className="flex flex-col items-start justify-between gap-3 rounded-lg border border-dashed border-[var(--border)] p-4 sm:flex-row sm:items-center">
              <p className="text-sm text-[var(--text-secondary)]">
                No company tracks are published yet. Browse the directory to check updates.
              </p>
              <Link href="/companies">
                <Button variant="outline" size="sm">
                  Open Companies Directory
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
              {companies.slice(0, 8).map((company) => (
                <Link
                  key={company.id}
                  href={`/companies/${company.slug}`}
                  className="flex min-h-[46px] items-center gap-2.5 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-3.5 py-2 text-sm font-semibold text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
                >
                  <CompanyBadge
                    name={company.name}
                    brandColor={company.brandColor}
                    logoUrl={company.logoUrl}
                    size="xs"
                    priority
                  />
                  <span className="whitespace-nowrap">{company.name}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Core Platform Capabilities */}
      <section aria-label="Platform Features" className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
            Built for Focused Interview Prep
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Every core workflow in one distraction-free developer environment.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.title}
                href={card.href}
                className="group block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
              >
                <Card className="h-full transition-colors duration-150 hover:border-[var(--border-hover)] hover:bg-[var(--surface-elevated)]">
                  <CardContent className="flex h-full flex-col justify-between p-5">
                    <div>
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--primary)]">
                        <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                      </span>
                      <h3 className="mt-4 text-base font-semibold text-[var(--text-primary)]">
                        {card.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {card.description}
                      </p>
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--primary)]">
                      <span>{card.cta}</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Choose Your Path + Leaderboard & Streaks */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
              Role Roadmaps
            </p>
            <h2 className="mt-1 text-2xl font-bold text-[var(--text-primary)] sm:text-[1.75rem]">
              Choose Your Path
            </h2>
          </div>

          <div
            className="no-scrollbar flex w-full gap-1.5 overflow-x-auto rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] p-1 sm:inline-flex sm:w-auto"
            role="tablist"
            aria-label="Career track filters"
          >
            {TRACK_FILTERS.map((track) => {
              const selected = selectedTrack === track;
              return (
                <button
                  key={track}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setSelectedTrack(track)}
                  className={cn(
                    'min-h-[38px] shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]',
                    selected
                      ? 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)]'
                      : 'border border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                  )}
                >
                  {track}
                </button>
              );
            })}
          </div>

          {overviewQuery.isLoading ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <Skeleton key={idx} className="h-28 w-full" />
              ))}
            </div>
          ) : overviewQuery.isError ? (
            <Card className="p-5">
              <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex items-center gap-2.5 text-sm text-[var(--text-secondary)]">
                  <AlertCircle className="h-4 w-4 shrink-0 text-[var(--danger)]" aria-hidden="true" />
                  <span>Unable to load career preparation paths.</span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => overviewQuery.refetch()}
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Retry</span>
                </Button>
              </div>
            </Card>
          ) : roles.length === 0 ? (
            <Card className="border-dashed p-6 text-center">
              <p className="text-sm font-medium text-[var(--text-primary)]">
                No role tracks available in &ldquo;{selectedTrack}&rdquo; right now.
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Switch to another track or browse all available practice problems.
              </p>
              <div className="mt-4 flex justify-center gap-2">
                {selectedTrack !== 'All' ? (
                  <Button variant="outline" size="sm" onClick={() => setSelectedTrack('All')}>
                    Show All Tracks
                  </Button>
                ) : null}
                <Link href="/practice">
                  <Button size="sm">Open Practice</Button>
                </Link>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
              {roles.slice(0, 6).map((role) => (
                <Link
                  key={role.id}
                  href="/practice"
                  className="group block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
                >
                  <Card className="h-full p-4 transition-colors duration-150 hover:border-[var(--border-hover)] hover:bg-[var(--surface-elevated)]">
                    <div className="flex items-start gap-3">
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)]">
                        <RoleIcon
                          iconName={role.iconName}
                          accentColor={role.accentColor}
                        />
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--primary)]">
                          {role.title}
                        </h3>
                        <p className="mt-1 truncate text-xs text-[var(--text-secondary)]">
                          {role.skillTags.slice(0, 3).join(' · ')}
                        </p>
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Leaderboard & Streaks */}
        <div className="lg:col-span-4">
          <Card className="flex h-full flex-col justify-between p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-amber-500" aria-hidden="true" />
                  <h2 className="text-base font-bold text-[var(--text-primary)]">
                    Leaderboard &amp; Streaks
                  </h2>
                </div>
                <Link
                  href="/leaderboard"
                  className="text-xs font-semibold text-[var(--primary)] hover:underline underline-offset-4"
                >
                  View all →
                </Link>
              </div>

              {leaderboardQuery.isLoading ? (
                <div className="mt-4 space-y-2.5">
                  {Array.from({ length: 4 }).map((_, idx) => (
                    <Skeleton key={idx} className="h-10 w-full" />
                  ))}
                </div>
              ) : leaderboardQuery.isError ? (
                <div className="mt-4 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] p-4">
                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    Rankings temporarily unavailable
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                    Live rankings will appear automatically once the backend service is connected.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => leaderboardQuery.refetch()}
                    className="mt-3"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Retry</span>
                  </Button>
                </div>
              ) : topLeaders.length > 0 ? (
                <ul className="mt-4 divide-y divide-[var(--border)] rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)]">
                  {topLeaders.slice(0, 5).map((entry) => (
                    <li
                      key={entry.userId}
                      className="flex items-center justify-between gap-2 px-3 py-2.5 text-xs"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border border-[var(--border)] bg-[var(--surface)] font-mono text-[11px] font-bold text-[var(--text-primary)]">
                          {entry.rank}
                        </span>
                        <span className="truncate font-semibold text-[var(--text-primary)]">
                          {entry.displayName || entry.username}
                        </span>
                      </div>
                      <span className="shrink-0 font-mono text-[11px] font-semibold text-[var(--primary)]">
                        {entry.xp.toLocaleString()} XP
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="mt-4 rounded-lg border border-dashed border-[var(--border)] bg-[var(--surface-elevated)] p-4">
                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    No verified rankings yet
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                    Rankings are computed strictly from verified coding submissions, mock test
                    scores, and daily streaks.
                  </p>
                </div>
              )}
            </div>

            <Link href="/dashboard" className="mt-5 block">
              <Button variant="outline" size="sm" className="w-full">
                Go to Learner Dashboard
              </Button>
            </Link>
          </Card>
        </div>
      </section>
    </div>
  );
}
