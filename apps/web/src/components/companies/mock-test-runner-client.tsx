'use client';

import { CompanyBadge } from './company-badge';

import type { CompanyTestAttemptDto } from '@hyrkode/shared';
import { useMutation, useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { apiFetch } from '@/lib/api-client';
import { cn } from '@/lib/utils';

interface MockTestPreview {
  id: string;
  slug: string;
  title: string;
  description: string;
  instructions: string;
  companySlug: string | null;
  companyName: string | null;
  companyLogoUrl: string | null;
  durationMinutes: number;
  totalQuestions: number;
  totalMarks: number;
  negativeMarking: number;
  difficulty: string;
  sections: Array<{ name: string; questions: number }>;
}

function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function MockTestRunnerClient({ slug }: { slug: string }) {
  const [attempt, setAttempt] = useState<CompanyTestAttemptDto | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const autoSubmittedRef = useRef(false);

  const previewQuery = useQuery({
    queryKey: ['mock-test-preview', slug],
    queryFn: () =>
      apiFetch<{ data: MockTestPreview }>(`/companies/mock-tests/${slug}`),
  });

  const startMutation = useMutation({
    mutationFn: () =>
      apiFetch<{ data: CompanyTestAttemptDto }>(
        `/companies/mock-tests/${slug}/start`,
        { method: 'POST' },
      ),
    onSuccess: (res) => {
      autoSubmittedRef.current = false;
      setAttempt(res.data);
      setAnswers(res.data.answers ?? {});
      setRemainingSeconds(res.data.remainingSeconds);
      setCurrentIndex(0);
    },
  });

  const autosaveMutation = useMutation({
    mutationFn: ({
      attemptId,
      payload,
    }: {
      attemptId: string;
      payload: Record<string, string>;
    }) =>
      apiFetch<{ data: { saved: boolean; remainingSeconds: number } }>(
        `/companies/mock-tests/attempts/${attemptId}/autosave`,
        {
          method: 'PUT',
          body: JSON.stringify({ answers: payload }),
        },
      ),
    onMutate: () => setSaveState('saving'),
    onSuccess: (res) => {
      setSaveState('saved');
      setRemainingSeconds(res.data.remainingSeconds);
    },
  });

  const submitMutation = useMutation({
    mutationFn: ({
      attemptId,
      payload,
    }: {
      attemptId: string;
      payload: Record<string, string>;
    }) =>
      apiFetch<{ data: CompanyTestAttemptDto }>(
        `/companies/mock-tests/attempts/${attemptId}/submit`,
        {
          method: 'POST',
          body: JSON.stringify({ answers: payload }),
        },
      ),
    onSuccess: (res) => {
      setAttempt(res.data);
      setRemainingSeconds(0);
    },
  });

  // Server-anchored countdown & auto-submit
  useEffect(() => {
    if (!attempt || attempt.status !== 'IN_PROGRESS') return;
    const expiresMs = new Date(attempt.expiresAt).getTime();

    const interval = setInterval(() => {
      const secsLeft = Math.max(0, Math.floor((expiresMs - Date.now()) / 1000));
      setRemainingSeconds(secsLeft);
      if (secsLeft <= 0 && !autoSubmittedRef.current) {
        autoSubmittedRef.current = true;
        submitMutation.mutate({ attemptId: attempt.attemptId, payload: answers });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [attempt, answers, submitMutation]);

  const handleAnswerChange = (questionId: string, value: string) => {
    const next = { ...answers, [questionId]: value };
    setAnswers(next);
    if (attempt && attempt.status === 'IN_PROGRESS') {
      autosaveMutation.mutate({
        attemptId: attempt.attemptId,
        payload: { [questionId]: value },
      });
    }
  };

  if (previewQuery.isLoading) {
    return <Skeleton className="h-64 w-full rounded-xl" />;
  }

  if (previewQuery.isError || !previewQuery.data?.data) {
    return (
      <Card className="p-8 text-center">
        <AlertCircle className="mx-auto h-8 w-8 text-[var(--danger)]" aria-hidden="true" />
        <p className="mt-2 text-base font-semibold">Mock test not found</p>
        <Link href="/companies" className="mt-4 inline-block">
          <Button variant="outline">Back to Companies</Button>
        </Link>
      </Card>
    );
  }

  const preview = previewQuery.data.data;

  // 1. Pre-test instructions view
  if (!attempt) {
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <Link
          href={preview.companySlug ? `/companies/${preview.companySlug}` : '/companies'}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to {preview.companyName ?? 'Companies'}</span>
        </Link>

        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex min-w-0 items-center gap-2 text-xs font-semibold">
                  {preview.companyName && <CompanyBadge name={preview.companyName} logoUrl={preview.companyLogoUrl} size="sm" />}
                  {preview.companyName ?? 'Assessment'}
                </span>
              <Badge variant="outline">{preview.difficulty}</Badge>
            </div>
            <CardTitle className="mt-2 text-2xl">{preview.title}</CardTitle>
            <p className="text-sm text-[var(--muted-foreground)]">
              {preview.description}
            </p>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-3 gap-3 rounded-xl border border-[var(--border)] bg-[var(--background)]/60 p-4 text-center text-xs">
              <div>
                <p className="text-lg font-bold">{preview.durationMinutes}m</p>
                <p className="text-[var(--muted-foreground)]">Duration</p>
              </div>
              <div>
                <p className="text-lg font-bold">{preview.totalQuestions}</p>
                <p className="text-[var(--muted-foreground)]">Target Questions</p>
              </div>
              <div>
                <p className="text-lg font-bold">{preview.totalMarks}</p>
                <p className="text-[var(--muted-foreground)]">Max Marks</p>
              </div>
            </div>

            <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 text-xs leading-relaxed dark:border-blue-900 dark:bg-blue-950/30">
              <div className="flex items-center gap-2 font-bold text-[var(--primary)]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Exam Rules &amp; Instructions</span>
              </div>
              <p className="mt-1.5 text-[var(--foreground)]">{preview.instructions}</p>
              <p className="mt-1 text-[var(--muted-foreground)]">
                Negative marking: {preview.negativeMarking > 0 ? `${preview.negativeMarking} per wrong answer` : 'None'}.
              </p>
            </div>

            <Button
              size="lg"
              onClick={() => startMutation.mutate()}
              disabled={startMutation.isPending}
              className="w-full"
            >
              {startMutation.isPending ? 'Starting Server Timer…' : 'Start Mock Test'}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // 2. Finalized Result View
  if (attempt.status === 'SUBMITTED' || attempt.status === 'EXPIRED') {
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <Card className="p-6 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-[var(--success)]" aria-hidden="true" />
          <h1 className="mt-3 text-2xl font-bold">{attempt.mockTestTitle} · Completed</h1>
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">
            Status: {attempt.status}
          </p>
          <div className="mt-5 inline-flex items-baseline gap-1 rounded-2xl border border-[var(--border)] bg-[var(--background)] px-6 py-4">
            <span className="text-3xl font-extrabold text-[var(--primary)]">
              {attempt.score ?? 0}
            </span>
            <span className="text-sm text-[var(--muted-foreground)]">
              / {attempt.maxScore ?? 0} Marks
            </span>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href={attempt.companySlug ? `/companies/${attempt.companySlug}` : '/companies'}>
              <Button>Back to {attempt.companyName ?? 'Companies'}</Button>
            </Link>
            <Button variant="outline" onClick={() => startMutation.mutate()}>
              Retake Assessment
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // 3. Active Timed Runner
  const currentQ = attempt.questions[currentIndex];

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <Card className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-base font-bold">{attempt.mockTestTitle}</h1>
            <p className="text-xs text-[var(--muted-foreground)]">
              Question {currentIndex + 1} of {attempt.questions.length} ·{' '}
              {saveState === 'saving'
                ? 'Autosaving…'
                : saveState === 'saved'
                  ? 'Autosaved'
                  : 'Server-timed'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Badge
              variant={remainingSeconds < 60 ? 'danger' : 'default'}
              className="gap-1.5 px-3 py-1.5 font-mono text-sm"
            >
              <Clock className="h-4 w-4" aria-hidden="true" />
              <span>{formatTimer(remainingSeconds)}</span>
            </Badge>
            <Button
              size="sm"
              disabled={submitMutation.isPending}
              onClick={() =>
                submitMutation.mutate({
                  attemptId: attempt.attemptId,
                  payload: answers,
                })
              }
            >
              Submit Test
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <Badge variant="outline">{currentQ?.format}</Badge>
              <span className="text-xs font-semibold text-[var(--muted-foreground)]">
                {currentQ?.marks} Marks
              </span>
            </div>
            <CardTitle className="mt-2 text-lg">{currentQ?.title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="whitespace-pre-wrap text-sm leading-relaxed">
              {currentQ?.statement}
            </p>

            {currentQ?.options ? (
              <div className="space-y-2">
                {currentQ.options.map((opt) => {
                  const selected = answers[currentQ.id] === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleAnswerChange(currentQ.id, opt.id)}
                      className={cn(
                        'flex w-full items-center gap-3 rounded-xl border p-3 text-left text-sm transition cursor-pointer',
                        selected
                          ? 'border-[var(--primary)] bg-[var(--secondary)] font-medium'
                          : 'border-[var(--border)] hover:bg-[var(--muted)]',
                      )}
                    >
                      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--muted)] text-xs font-bold">
                        {opt.id}
                      </span>
                      <span>{opt.text}</span>
                    </button>
                  );
                })}
              </div>
            ) : currentQ ? (
              <Textarea
                value={answers[currentQ.id] ?? ''}
                onChange={(e) => handleAnswerChange(currentQ.id, e.target.value)}
                placeholder="Write your code or response here..."
                className="min-h-[180px] font-mono text-xs"
              />
            ) : null}

            <div className="flex justify-between pt-2">
              <Button
                variant="outline"
                size="sm"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              >
                Previous
              </Button>
              <Button
                size="sm"
                disabled={currentIndex >= attempt.questions.length - 1}
                onClick={() =>
                  setCurrentIndex((i) => Math.min(attempt.questions.length - 1, i + 1))
                }
              >
                Save &amp; Next
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle className="text-sm">Question Palette</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-5 gap-2">
            {attempt.questions.map((q, idx) => {
              const answered = Boolean(answers[q.id]);
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  className={cn(
                    'h-10 rounded-lg border text-xs font-bold transition cursor-pointer',
                    idx === currentIndex
                      ? 'border-[var(--primary)] ring-2 ring-[var(--primary)]/30'
                      : 'border-[var(--border)]',
                    answered
                      ? 'bg-[var(--primary)] text-white'
                      : 'bg-[var(--card)] text-[var(--foreground)]',
                  )}
                >
                  {idx + 1}
                </button>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
