'use client';

import type { PracticeProgressSummary } from '@prepforge/shared';
import Link from 'next/link';
import {
  CheckCircle2,
  Coins,
  Flame,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { DIFFICULTY_LABELS } from './practice-constants';

function ProgressBarRow({
  label,
  solved,
  total,
  barClass,
}: {
  label: string;
  solved: number;
  total: number;
  barClass: string;
}) {
  const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium">{label}</span>
        <span className="text-[var(--muted-foreground)]">
          {solved}/{total}
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--muted)]">
        <div className={`h-full rounded-full ${barClass}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function PracticeProgressSidebar({
  progress,
  isLoading,
}: {
  progress?: PracticeProgressSummary;
  isLoading: boolean;
}) {
  if (isLoading || !progress) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-44 w-full" />
      </div>
    );
  }

  const weeklyPct = Math.min(
    100,
    Math.round((progress.weeklySolvedCount / Math.max(1, progress.weeklyGoalTarget)) * 100),
  );

  return (
    <div className="space-y-4">
      {/* Compact Learning Progress */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-sm font-bold">
            <TrendingUp className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
            <span>Learning Progress</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-lg border border-[var(--border)] bg-[var(--background)]/70 p-2.5">
              <div className="flex items-center gap-1.5 text-[11px] text-[var(--muted-foreground)]">
                <Flame className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                <span>Daily Streak</span>
              </div>
              <p className="mt-1 text-base font-bold">
                {progress.dailyStreak} {progress.dailyStreak === 1 ? 'Day' : 'Days'}
              </p>
            </div>
            <div className="rounded-lg border border-[var(--border)] bg-[var(--background)]/70 p-2.5">
              <div className="flex items-center gap-1.5 text-[11px] text-[var(--muted-foreground)]">
                <CheckCircle2 className="h-3.5 w-3.5 text-[var(--success)]" aria-hidden="true" />
                <span>Solved</span>
              </div>
              <p className="mt-1 text-base font-bold">
                {progress.solvedCount}/{progress.totalQuestions}
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1 font-medium">
                <Target className="h-3.5 w-3.5 text-[var(--primary)]" aria-hidden="true" />
                Weekly Goal
              </span>
              <span className="font-semibold">
                {progress.weeklySolvedCount}/{progress.weeklyGoalTarget}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--muted)]">
              <div
                className="h-full rounded-full bg-[var(--primary)] transition-all"
                style={{ width: `${weeklyPct}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg bg-[var(--muted)]/60 px-3 py-2 text-xs">
            <span className="font-medium text-[var(--muted-foreground)]">
              Overall Accuracy
            </span>
            <span className="font-bold text-[var(--foreground)]">
              {progress.overallAccuracy}%
            </span>
          </div>

          <div className="space-y-2.5 border-t border-[var(--border)] pt-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
              Difficulty Breakdown
            </p>
            <ProgressBarRow
              label="Easy"
              solved={progress.byDifficulty.beginner.solved}
              total={progress.byDifficulty.beginner.total}
              barClass="bg-emerald-500"
            />
            <ProgressBarRow
              label="Medium"
              solved={progress.byDifficulty.intermediate.solved}
              total={progress.byDifficulty.intermediate.total}
              barClass="bg-amber-500"
            />
            <ProgressBarRow
              label="Hard"
              solved={progress.byDifficulty.advanced.solved}
              total={progress.byDifficulty.advanced.total}
              barClass="bg-rose-500"
            />
          </div>
        </CardContent>
      </Card>

      {/* Daily Challenge */}
      {progress.dailyChallenge ? (
        <Card className="border-blue-200 bg-blue-50/40 dark:border-blue-900/50 dark:bg-blue-950/20">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <Badge className="gap-1">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                <span>Daily Challenge</span>
              </Badge>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
                <Coins className="h-3.5 w-3.5" aria-hidden="true" />
                +10 Coins
              </span>
            </div>
            <CardTitle className="mt-2 text-base">
              {progress.dailyChallenge.title}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-2">
              <Badge variant="outline">
                {DIFFICULTY_LABELS[progress.dailyChallenge.difficulty]}
              </Badge>
              <span className="text-xs text-[var(--muted-foreground)]">
                {progress.dailyChallenge.topicName}
              </span>
            </div>
            <Link href={`/practice/${progress.dailyChallenge.slug}`} className="block">
              <Button size="sm" className="w-full">
                Start Challenge →
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : null}

      {/* Recommended For You */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-bold">Recommended For You</CardTitle>
          <p className="text-xs text-[var(--muted-foreground)]">
            Curated from unsolved &amp; weaker topics
          </p>
        </CardHeader>
        <CardContent className="space-y-2">
          {progress.recommended.length ? (
            progress.recommended.map((item) => (
              <Link
                key={item.id}
                href={`/practice/${item.slug}`}
                className="block rounded-lg border border-[var(--border)] bg-[var(--background)]/60 p-2.5 transition hover:border-[var(--primary)]"
              >
                <p className="truncate text-xs font-semibold">{item.title}</p>
                <div className="mt-1 flex items-center justify-between text-[11px] text-[var(--muted-foreground)]">
                  <span>{item.topicName}</span>
                  <span>{DIFFICULTY_LABELS[item.difficulty]}</span>
                </div>
              </Link>
            ))
          ) : (
            <p className="text-xs text-[var(--muted-foreground)]">
              All curated questions solved!
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
