'use client';

import type { DashboardOverview } from '@hyrkode/shared';
import { useQuery } from '@tanstack/react-query';
import { InterviewBot } from '@/components/interview/bot';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  BookOpenCheck,
  Building2,
  ClipboardCheck,
  Clock,
  Code2,
  Coins,
  FileQuestion,
  Flame,
  Gift,
  Trophy,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { CompanyBadge } from '@/components/companies/company-badge';
import { ApiStatusBadge } from '@/components/system/api-status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { apiFetch } from '@/lib/api-client';
import { RoleIcon } from './role-icon';

const TOPIC_TABS = [
  { slug: 'coding', label: 'Coding' },
  { slug: 'aptitude', label: 'Aptitude' },
  { slug: 'reasoning', label: 'Reasoning' },
  { slug: 'verbal', label: 'Verbal' },
] as const;

const PROGRESS_CATEGORIES = [
  { label: 'Aptitude', pct: 0, color: 'bg-emerald-500' },
  { label: 'DSA & Coding', pct: 0, color: 'bg-blue-500' },
  { label: 'Technical', pct: 0, color: 'bg-violet-500' },
  { label: 'Communication', pct: 0, color: 'bg-amber-500' },
] as const;

function ReadinessRing({ percent }: { percent: number }) {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percent / 100) * circumference;

  return (
    <div className="relative inline-flex h-28 w-28 items-center justify-center">
      <svg className="h-28 w-28 -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="9"
          className="text-[var(--muted)]"
        />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="text-emerald-500 transition-all duration-500"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-xl font-bold">{percent}%</span>
        <span className="text-[10px] text-[var(--muted-foreground)]">Readiness</span>
      </div>
    </div>
  );
}

export function DashboardExperience() {
  const [leaderboardTab, setLeaderboardTab] = useState<'global' | 'weekly' | 'monthly'>('global');

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-overview'],
    queryFn: () => apiFetch<{ data: DashboardOverview }>('/dashboard/overview'),
  });

  const overview = data?.data;
  const companies = overview?.companies ?? [];
  const roles = overview?.roles ?? [];
  const questionsByTopic = overview?.questionsByTopic ?? {};
  const featuredMockTest = overview?.mockTests[0] ?? null;
  const dailyChallenge = overview?.dailyChallenge ?? null;

  return (
    <div className="space-y-6">
      {/* Row 1: Hero Banner + Your Progress */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <Card className="relative overflow-hidden border-blue-100 bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/40 xl:col-span-8">
          <CardContent className="grid grid-cols-1 items-center gap-5 p-6 sm:grid-cols-12">
            <div className="space-y-3 sm:col-span-7">
              <ApiStatusBadge />
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                Your <span className="text-[var(--primary)]">Dream Job</span> is Closer Than You Think!
              </h2>
              <p className="text-sm text-[var(--muted-foreground)]">
                Prepare for top MNCs with verified company tracks, role roadmaps,
                coding practice, and timed mock assessments.
              </p>
              <div className="flex flex-wrap gap-2.5 pt-1">
                <Link href="/practice">
                  <Button>
                    <span>Start Practicing</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </Link>
                <Link href="/design-system">
                  <Button variant="outline">UI System</Button>
                </Link>
              </div>
            </div>

            <Link href="/ai-interview" className="mx-auto flex w-full max-w-[260px] flex-col items-center justify-center gap-2 rounded-2xl bg-gradient-to-br from-blue-900 to-slate-950 p-4 text-sm font-semibold text-white sm:col-span-5">
              <div className="w-28"><InterviewBot state="Ready" /></div>
              <span className="inline-flex items-center gap-2">Mock interview <ArrowRight size={16} /></span>
            </Link>
          </CardContent>
        </Card>

        <Card className="xl:col-span-4">
          <CardHeader className="flex-row flex-wrap gap-2 items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-base">Your Progress</CardTitle>
            <Link
              href="/login"
              className="text-xs font-semibold text-[var(--primary)] hover:underline"
            >
              Sign in to sync →
            </Link>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-4">
            <ReadinessRing percent={0} />
            <div className="min-w-32 flex-1 space-y-2.5">
              {PROGRESS_CATEGORIES.map((cat) => (
                <div key={cat.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium">{cat.label}</span>
                    <span className="text-[var(--muted-foreground)]">{cat.pct}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--muted)]">
                    <div
                      className={`h-full rounded-full ${cat.color}`}
                      style={{ width: `${cat.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 2: 4 KPI Stat Cards (Real DB counts + Guest Streak) */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xl font-bold">
                {overview ? overview.counts.companiesCount : '—'}
              </p>
              <p className="truncate text-xs text-[var(--muted-foreground)]">
                MNC Companies
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400">
              <FileQuestion className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xl font-bold">
                {overview ? overview.counts.questionsCount : '—'}
              </p>
              <p className="truncate text-xs text-[var(--muted-foreground)]">
                Verified Questions
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xl font-bold">
                {overview ? overview.counts.mockTestsCount : '—'}
              </p>
              <p className="truncate text-xs text-[var(--muted-foreground)]">
                Mock Tests
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
              <Flame className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xl font-bold">0 Days</p>
              <p className="truncate text-xs text-[var(--muted-foreground)]">
                Current Streak (Guest)
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Row 3: Top Companies */}
      <Card className="p-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold">Top Companies</h2>
            <p className="text-xs text-[var(--muted-foreground)]">
              Start preparing for your dream company
            </p>
          </div>
          <Link
            href="/companies"
            className="text-xs font-semibold text-[var(--primary)] hover:underline"
          >
            View All Companies →
          </Link>
        </div>

        {isLoading ? (
          <div className="mt-4 grid grid-cols-2 gap-3 min-[460px]:grid-cols-3 sm:grid-cols-5 xl:grid-cols-10">
            {Array.from({ length: 10 }).map((_, idx) => (
              <Skeleton key={idx} className="h-16 w-full" />
            ))}
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-2.5 min-[460px]:grid-cols-3 sm:grid-cols-5 xl:grid-cols-10">
            {companies.slice(0, 10).map((company) => (
              <Link
                key={company.id}
                href={`/companies/${company.slug}`}
                className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--background)]/60 p-3 text-center transition hover:border-[var(--primary)] hover:bg-[var(--secondary)]"
              >
                <CompanyBadge
                  name={company.name}
                  brandColor={company.brandColor}
                  logoUrl={company.logoUrl}
                  size="sm"
                />
                <span className="max-w-full truncate text-xs font-semibold">{company.name}</span>
              </Link>
            ))}
          </div>
        )}
      </Card>

      {/* Row 4: Career Paths + Practice Problems + Take a Mock Test */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Choose a Career Path */}
        <Card className="xl:col-span-4">
          <CardHeader className="flex-row flex-wrap gap-2 items-center justify-between space-y-0 pb-3">
            <div>
              <CardTitle className="text-base">Choose a Career Path</CardTitle>
              <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                Select your desired role &amp; start practicing
              </p>
            </div>
            <Link
              href="/practice"
              className="text-xs font-semibold text-[var(--primary)] hover:underline"
            >
              Practice All →
            </Link>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="grid grid-cols-2 gap-2.5">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <Skeleton key={idx} className="h-20 w-full" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-2">
                {roles.slice(0, 8).map((role) => (
                  <Link
                    key={role.id}
                    href="/practice"
                    className="flex flex-col items-center rounded-xl border border-[var(--border)] bg-[var(--background)]/50 p-3 text-center transition hover:border-[var(--primary)] hover:bg-[var(--secondary)]"
                  >
                    <RoleIcon
                      iconName={role.iconName}
                      accentColor={role.accentColor}
                    />
                    <span className="mt-2 line-clamp-2 text-xs font-semibold">
                      {role.title}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Practice Problems */}
        <Card className="xl:col-span-5">
          <CardHeader className="flex-row flex-wrap gap-2 items-center justify-between space-y-0 pb-3">
            <div>
              <CardTitle className="text-base">Practice Problems</CardTitle>
              <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                Solve coding &amp; aptitude questions
              </p>
            </div>
            <Link
              href="/practice"
              className="text-xs font-semibold text-[var(--primary)] hover:underline"
            >
              Try Now →
            </Link>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="coding">
              <TabsList className="w-full">
                {TOPIC_TABS.map((tab) => (
                  <TabsTrigger key={tab.slug} value={tab.slug}>
                    {tab.label}
                  </TabsTrigger>
                ))}
              </TabsList>

              {TOPIC_TABS.map((tab) => {
                const items = questionsByTopic[tab.slug] ?? [];
                const featured = items[0];
                return (
                  <TabsContent key={tab.slug} value={tab.slug}>
                    {isLoading ? (
                      <Skeleton className="h-36 w-full" />
                    ) : featured ? (
                      <div className="grid grid-cols-1 items-center gap-4 rounded-xl border border-[var(--border)] bg-[var(--background)]/60 p-4 sm:grid-cols-12">
                        <div className="space-y-2 sm:col-span-8">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-base font-bold">{featured.title}</span>
                            <Badge variant="success">{featured.difficulty}</Badge>
                          </div>
                          <p className="line-clamp-3 text-xs leading-relaxed text-[var(--muted-foreground)]">
                            {featured.shortPreview ?? featured.title}
                          </p>
                          <div className="pt-1">
                            <Link href={`/practice/${featured.slug}`}>
                              <Button size="sm">Solve Now →</Button>
                            </Link>
                          </div>
                        </div>

                        <div className="flex h-24 items-center justify-center rounded-xl bg-slate-900 text-sky-400 sm:col-span-4">
                          <Code2 className="h-8 w-8" aria-hidden="true" />
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-[var(--muted-foreground)]">
                        No verified questions in {tab.label} yet.
                      </p>
                    )}
                  </TabsContent>
                );
              })}
            </Tabs>
          </CardContent>
        </Card>

        {/* Take a Mock Test */}
        <Card className="xl:col-span-3">
          <CardHeader className="flex-row flex-wrap gap-2 items-center justify-between space-y-0 pb-3">
            <div>
              <CardTitle className="text-base">Take a Mock Test</CardTitle>
              <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                Simulate real exams
              </p>
            </div>
            <Link
              href="/mock-tests"
              className="text-xs font-semibold text-[var(--primary)] hover:underline"
            >
              All Tests →
            </Link>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-44 w-full" />
            ) : featuredMockTest ? (
              <div className="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--background)]/60 p-4">
                <div className="flex items-center gap-3">
                  {featuredMockTest.companyName && (
                    <CompanyBadge name={featuredMockTest.companyName} logoUrl={featuredMockTest.companyLogoUrl} size="sm" />
                  )}
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold">
                      {featuredMockTest.title}
                    </h3>
                    <Badge variant="outline" className="mt-1">
                      {featuredMockTest.difficulty}
                    </Badge>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--muted-foreground)]">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {featuredMockTest.durationMinutes} Mins
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <BookOpenCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    {featuredMockTest.totalQuestions} Qs
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Award className="h-3.5 w-3.5" aria-hidden="true" />
                    {featuredMockTest.totalMarks} Marks
                  </span>
                </div>

                <Link href={`/mock-tests/${featuredMockTest.slug}`} className="block">
                  <Button className="w-full">Start Test →</Button>
                </Link>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>

      {/* Row 5: Recent Activity + Leaderboard + Daily Challenge */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <Card className="xl:col-span-4">
          <CardHeader className="flex-row flex-wrap gap-2 items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-base">Recent Activity</CardTitle>
            <Link
              href="/login"
              className="text-xs font-semibold text-[var(--primary)] hover:underline"
            >
              Sign in →
            </Link>
          </CardHeader>
          <CardContent>
            <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--background)]/50 p-4 text-xs text-[var(--muted-foreground)]">
              <div className="flex items-center gap-2 font-semibold text-[var(--foreground)]">
                <Users className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
                <span>No activity recorded yet</span>
              </div>
              <p className="mt-1.5 leading-relaxed">
                Complete authentication (Phase 4) and solve problems or mock tests to see
                your verified submission timeline here.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="xl:col-span-4">
          <CardHeader className="flex-row flex-wrap gap-2 items-center justify-between space-y-0 pb-3">
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-amber-500" aria-hidden="true" />
              <CardTitle className="text-base">Leaderboard</CardTitle>
            </div>
            <div className="flex gap-1 text-xs">
              {(['global', 'weekly', 'monthly'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setLeaderboardTab(tab)}
                  className={`rounded-md px-2 py-1 max-sm:min-h-10 capitalize transition cursor-pointer ${
                    leaderboardTab === tab
                      ? 'bg-[var(--secondary)] font-semibold text-[var(--primary)]'
                      : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--background)]/50 p-4 text-xs text-[var(--muted-foreground)]">
              <p className="font-semibold capitalize text-[var(--foreground)]">
                {leaderboardTab} Rankings (Phase 8)
              </p>
              <p className="mt-1.5 leading-relaxed">
                Real-time {leaderboardTab} rankings from Redis Sorted Sets will appear once
                verified user submissions and gamification rewards go live.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-0 bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 text-white xl:col-span-4">
          <CardContent className="flex h-full items-center justify-between gap-4 p-6">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-amber-300">
                <Coins className="h-3.5 w-3.5" aria-hidden="true" />
                <span>+10 Coins</span>
              </div>
              <h3 className="text-lg font-bold">Daily Challenge</h3>
              <p className="text-xs text-slate-300">
                {dailyChallenge
                  ? `Today: ${dailyChallenge.title} (${dailyChallenge.difficulty})`
                  : "Solve today's challenge and earn verified coins!"}
              </p>
              <Link
                href={dailyChallenge ? `/practice/${dailyChallenge.slug}` : '/practice'}
                className="inline-block pt-1"
              >
                <Button size="sm" className="bg-white text-slate-900 hover:bg-slate-100">
                  Start Challenge →
                </Button>
              </Link>
            </div>

            <div className="hidden h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-white/10 sm:flex">
              <Gift className="h-10 w-10 text-amber-400" aria-hidden="true" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
