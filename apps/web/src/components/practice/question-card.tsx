'use client';

import type { PracticeQuestionItem } from '@hyrkode/shared';
import Link from 'next/link';
import {
  Bookmark,
  CheckCircle2,
  Circle,
  Clock,
  Sparkles,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { DIFFICULTY_LABELS, FORMAT_LABELS } from './practice-constants';

const DIFFICULTY_BADGE_VARIANT = {
  BEGINNER: 'success',
  INTERMEDIATE: 'warning',
  ADVANCED: 'danger',
} as const;

export function PracticeQuestionCard({
  question,
  onToggleBookmark,
  bookmarkPending,
}: {
  question: PracticeQuestionItem;
  onToggleBookmark: (slug: string) => void;
  bookmarkPending?: boolean;
}) {
  const estMins = Math.max(1, Math.round(question.timeEstimateSec / 60));

  return (
    <Card className="p-4 transition hover:border-[var(--primary)] hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <div className="mt-0.5 shrink-0" title={`Status: ${question.userStatus}`}>
            {question.userStatus === 'SOLVED' ? (
              <CheckCircle2 className="h-5 w-5 text-[var(--success)]" aria-label="Solved" />
            ) : question.userStatus === 'ATTEMPTED' ? (
              <Clock className="h-5 w-5 text-[var(--warning)]" aria-label="Attempted" />
            ) : (
              <Circle className="h-5 w-5 text-[var(--border)]" aria-label="Unsolved" />
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/practice/${question.slug}`}
                className="text-base font-semibold text-[var(--foreground)] hover:text-[var(--primary)] hover:underline"
              >
                {question.title}
              </Link>
              {question.isDailyChallenge ? (
                <Badge className="gap-1">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  <span>Daily</span>
                </Badge>
              ) : null}
            </div>

            {question.shortPreview ? (
              <p className="line-clamp-2 text-xs leading-relaxed text-[var(--muted-foreground)]">
                {question.shortPreview}
              </p>
            ) : null}

            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <Badge variant={DIFFICULTY_BADGE_VARIANT[question.difficulty]}>
                {DIFFICULTY_LABELS[question.difficulty]}
              </Badge>
              <Badge variant="outline">{question.topicName}</Badge>
              <Badge variant="default">{FORMAT_LABELS[question.format]}</Badge>
              {question.companySlugs.slice(0, 3).map((company) => (
                <Badge key={company} variant="outline" className="uppercase text-[10px]">
                  {company}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={bookmarkPending}
          onClick={() => onToggleBookmark(question.slug)}
          aria-label={
            question.isBookmarked
              ? `Remove bookmark for ${question.title}`
              : `Bookmark ${question.title}`
          }
          aria-pressed={question.isBookmarked}
          className={cn(
            'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition cursor-pointer',
            question.isBookmarked
              ? 'border-blue-200 bg-blue-50 text-[var(--primary)] dark:border-blue-900 dark:bg-blue-950/60'
              : 'border-[var(--border)] text-[var(--muted-foreground)] hover:bg-[var(--muted)]',
          )}
        >
          <Bookmark
            className="h-4 w-4"
            fill={question.isBookmarked ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-2.5 text-xs text-[var(--muted-foreground)]">
        <div className="flex flex-wrap items-center gap-4">
          {(question.acceptanceRate > 0 || question.solveCount > 0) && <span>{question.acceptanceRate}% Acceptance</span>}
          <span>~{estMins} min</span>
          <span>{question.solveCount.toLocaleString()} solves</span>
        </div>
        <Link
          href={`/practice/${question.slug}`}
          className="font-semibold text-[var(--primary)] hover:underline"
        >
          {question.userStatus === 'SOLVED' ? 'Review →' : 'Solve Question →'}
        </Link>
      </div>
    </Card>
  );
}
