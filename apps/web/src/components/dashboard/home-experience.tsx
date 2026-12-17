'use client';

import type { DashboardOverview } from '@prepforge/shared';
import { useQuery } from '@tanstack/react-query';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Coins,
  Flame,
  Rocket,
  Star,
  Trophy,
} from 'lucide-react';
import { useState } from 'react';
import { CompanyBadge } from '@/components/companies/company-badge';
import { ApiStatusBadge } from '@/components/system/api-status-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { apiFetch } from '@/lib/api-client';
import { cn } from '@/lib/utils';
import { RoleIcon } from './role-icon';

const FEATURE_CARDS = [
  {
    title: 'Company Preparation',
    description: 'Get verified company-wise patterns and placement tracks.',
    cta: 'Explore Companies',
    href: '/companies',
    icon: Building2,
    iconBg: 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400',
  },
  {
    title: 'Role-Based Practice',
    description: 'Prepare for your dream role — Frontend, Backend, Data & more.',
    cta: 'Explore Practice',
    href: '/practice',
    icon: Briefcase,
    iconBg: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
  },
  {
    title: 'Coding Arena',
    description: 'Solve coding problems in an isolated multi-language IDE.',
    cta: 'Start Coding',
    href: '/coding',
    icon: Code2,
    iconBg: 'bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400',
  },
  {
    title: 'Mock Tests',
    description: 'Take timed sectional tests and analyze your accuracy.',
    cta: 'Take a Test',
    href: '/mock-tests',
    icon: ClipboardCheck,
    iconBg: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
  },
  {
    title: 'Earn Coins & Rewards',
    description: 'Solve daily challenges, keep streaks, and unlock rewards.',
    cta: 'View Rewards',
    href: '/leaderboard',
    icon: Star,
    iconBg: 'bg-teal-50 text-teal-600 dark:bg-teal-950/60 dark:text-teal-400',
  },
] as const;

const TRACK_FILTERS = ['All', 'Development', 'Data & AI', 'Infrastructure', 'Other'] as const;

export function HomeExperience() {
  const [selectedTrack, setSelectedTrack] = useState<string>('All');

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-overview'],
    queryFn: () => apiFetch<{ data: DashboardOverview }>('/dashboard/overview'),
  });

  const overview = data?.data;
  const companies = overview?.companies ?? [];
  const roles = (overview?.roles ?? []).filter(
    (role) => selectedTrack === 'All' || role.track === selectedTrack,
  );

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Hero Section */}
      <section className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="gap-1.5 px-3 py-1">
              <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Your Dream Job, Our Mission</span>
            </Badge>
            <ApiStatusBadge />
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1]">
            Crack MNC Placements with{' '}
            <span className="text-[var(--primary)]">Confidence</span>
          </h1>

          <p className="max-w-xl text-base text-[var(--muted-foreground)] sm:text-lg">
            100% Free. Learn, Practice and Prepare Without Paying Anything. Practice
            coding, solve aptitude, take timed mock tests, and prepare for top MNCs.
          </p>

          <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs font-medium text-[var(--foreground)] sm:flex sm:flex-wrap sm:gap-5 sm:text-sm">
            {[
              '100% Free Forever',
              'Company-wise Practice',
              'Real Exam Experience',
              'Earn Coins & Streaks',
            ].map((item) => (
              <li key={item} className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link href="/dashboard">
              <Button size="lg" className="rounded-xl">
                <span>Open Learner Dashboard</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
            <Link href="/design-system">
              <Button variant="outline" size="lg" className="rounded-xl">
                Explore UI System
              </Button>
            </Link>
          </div>
        </div>

        {/* Hero Visual Card */}
        <div className="lg:col-span-6">
          <div className="relative overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-4 shadow-sm dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/40 sm:p-6">
            <div className="relative mx-auto aspect-[16/10] w-full overflow-hidden rounded-2xl">
              <Image
                src="/images/hero-coder.jpg"
                alt="Developer preparing for MNC placement assessments on a laptop"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>

            {/* Floating Live Catalog Badges */}
            <div className="mt-4 grid grid-cols-3 gap-2.5 sm:gap-3">
              <div className="rounded-xl border border-[var(--border)] bg-[var(--card)]/95 p-3 shadow-sm">
                <p className="text-[11px] font-medium text-[var(--muted-foreground)]">
                  MNC Tracks
                </p>
                <p className="mt-0.5 text-lg font-bold text-[var(--primary)]">
                  {overview ? overview.counts.companiesCount : '—'}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--card)]/95 p-3 shadow-sm">
                <div className="flex items-center gap-1 text-[11px] font-medium text-[var(--muted-foreground)]">
                  <Coins className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                  <span>Questions</span>
                </div>
                <p className="mt-0.5 text-lg font-bold">
                  {overview ? overview.counts.questionsCount : '—'}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--card)]/95 p-3 shadow-sm">
                <div className="flex items-center gap-1 text-[11px] font-medium text-[var(--muted-foreground)]">
                  <Flame className="h-3.5 w-3.5 text-orange-500" aria-hidden="true" />
                  <span>Mock Tests</span>
                </div>
                <p className="mt-0.5 text-lg font-bold">
                  {overview ? overview.counts.mockTestsCount : '—'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Top Companies Strip */}
      <section aria-label="Top Companies">
        <Card className="p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <Link
              href="/companies"
              className="inline-flex items-center gap-1.5 text-sm font-semibold hover:text-[var(--primary)] shrink-0"
            >
              <span>Top Companies You Can Prepare For</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            {isLoading ? (
              <div className="grid flex-1 grid-cols-4 gap-3 sm:grid-cols-8">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <Skeleton key={idx} className="h-10 w-full" />
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                {companies.slice(0, 8).map((company) => (
                  <Link
                    key={company.id}
                    href={`/companies/${company.slug}`}
                    className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-1.5 text-sm font-semibold transition hover:border-[var(--primary)] hover:bg-[var(--secondary)]"
                  >
                    <CompanyBadge
                      name={company.name}
                      brandColor={company.brandColor}
                      logoUrl={company.logoUrl}
                      size="xs"
                    />
                    <span>{company.name}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </Card>
      </section>

      {/* 5 Feature Cards */}
      <section aria-label="Platform Features" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {FEATURE_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.title} href={card.href} className="group block">
              <Card className="h-full transition hover:-translate-y-0.5 hover:border-[var(--primary)] hover:shadow-md">
                <CardContent className="flex h-full flex-col justify-between p-5">
                  <div>
                    <span
                      className={cn(
                        'inline-flex h-11 w-11 items-center justify-center rounded-xl',
                        card.iconBg,
                      )}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h2 className="mt-4 text-base font-bold">{card.title}</h2>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted-foreground)]">
                      {card.description}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)]">
                    <span>{card.cta}</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </section>

      {/* Choose Your Path + Leaderboard Preview */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
              Start Your Preparation Journey
            </p>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Choose Your Path
            </h2>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Career track filters">
            {TRACK_FILTERS.map((track) => (
              <button
                key={track}
                type="button"
                role="tab"
                aria-selected={selectedTrack === track}
                onClick={() => setSelectedTrack(track)}
                className={cn(
                  'min-h-[38px] rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer',
                  selectedTrack === track
                    ? 'bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm'
                    : 'border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]',
                )}
              >
                {track}
              </button>
            ))}
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <Skeleton key={idx} className="h-28 w-full" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {roles.slice(0, 6).map((role) => (
                <Link key={role.id} href="/practice" className="group block">
                  <Card className="h-full p-4 transition hover:border-[var(--primary)] hover:shadow-md">
                    <div className="flex flex-col items-center text-center">
                      <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--secondary)]">
                        <RoleIcon
                          iconName={role.iconName}
                          accentColor={role.accentColor}
                        />
                      </span>
                      <h3 className="mt-3 text-sm font-semibold group-hover:text-[var(--primary)]">
                        {role.title}
                      </h3>
                      <p className="mt-1 text-[11px] text-[var(--muted-foreground)]">
                        {role.skillTags.slice(0, 2).join(' · ')}
                      </p>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-4">
          <Card className="h-full p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-amber-500" aria-hidden="true" />
                <h2 className="text-base font-bold">Leaderboard &amp; Streaks</h2>
              </div>
              <Link
                href="/leaderboard"
                className="text-xs font-semibold text-[var(--primary)] hover:underline"
              >
                View Leaderboard →
              </Link>
            </div>

            <div className="mt-4 rounded-xl border border-dashed border-[var(--border)] bg-[var(--muted)]/40 p-4 text-sm text-[var(--muted-foreground)]">
              <p className="font-medium text-[var(--foreground)]">
                Verified Rankings Activate in Phase 8
              </p>
              <p className="mt-1.5 text-xs leading-relaxed">
                Rankings are calculated strictly from server-verified submissions, mock test
                scores, and daily streaks—never static placeholder scores.
              </p>
              <Link href="/dashboard" className="mt-4 block">
                <Button variant="outline" size="sm" className="w-full">
                  Go to Learner Dashboard
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
}
