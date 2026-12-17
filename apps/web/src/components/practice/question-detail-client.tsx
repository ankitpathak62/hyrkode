'use client';

import {
  QuestionFormat,
  type PracticeQuestionDetail,
  type SubmitPracticeAttemptResult,
} from '@hyrkode/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Code2,
  Database,
  Lock,
  RotateCcw,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { LoginRequiredModal } from '@/components/auth/login-required-modal';
import { QuestionMetrics } from './question-metrics';
import { useSolveTime } from './use-solve-time';
import { CodingProblem } from './coding-problem';
import { CodingWorkspace } from '@/components/coding/coding-workspace';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Textarea } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/hooks/use-auth';
import { apiFetch } from '@/lib/api-client';
import { clearGuestDraft, restoreGuestDraft, saveGuestDraft } from '@/lib/guest-draft';
import { cn } from '@/lib/utils';
import { DIFFICULTY_LABELS, FORMAT_LABELS } from './practice-constants';

export function QuestionDetailClient({ slug }: { slug: string }) {
  const queryClient = useQueryClient();
  const pathname = usePathname();
  const { isAuthenticated, user } = useAuth();
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [language, setLanguage] = useState<string>('javascript');
  const [codeValue, setCodeValue] = useState<string>('');
  const [submissionResult, setSubmissionResult] =
    useState<SubmitPracticeAttemptResult | null>(null);

  const detailQuery = useQuery({
    queryKey: ['practice-question', slug, user?.id],
    queryFn: () =>
      apiFetch<{ data: PracticeQuestionDetail }>(`/practice/questions/${slug}`),
  });

  const question = detailQuery.data?.data;
  const solveTime = useSolveTime(question?.slug);

  useEffect(() => {
    if (!question) return;
    if (question.lastAttempt?.selectedAnswer) {
      setSelectedOption(String(question.lastAttempt.selectedAnswer));
    }
    const rawLangs = question.starterCode ? Object.keys(question.starterCode) : [];
    const preferredOrder = ['javascript', 'python', 'sql'];
    const availableLangs = [...rawLangs].sort((a, b) => {
      const ia = preferredOrder.indexOf(a);
      const ib = preferredOrder.indexOf(b);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });

    // Try restoring a guest draft (saved before the login/register redirect)
    const draft = restoreGuestDraft(slug);
    if (draft) {
      setLanguage(draft.language);
      setCodeValue(draft.code);
      clearGuestDraft();
      return;
    }

    const defaultLang =
      question.lastAttempt?.language && availableLangs.includes(question.lastAttempt.language)
        ? question.lastAttempt.language
        : availableLangs[0] ?? (question.format === QuestionFormat.SQL_QUERY ? 'sql' : 'javascript');
    setLanguage(defaultLang);
    setCodeValue(
      question.lastAttempt?.submittedCode ??
        question.starterCode?.[defaultLang] ??
        '',
    );
  }, [question, slug]);

  const bookmarkMutation = useMutation({
    mutationFn: () =>
      apiFetch<{ data: { isBookmarked: boolean } }>(
        `/practice/questions/${slug}/bookmark`,
        { method: 'POST' },
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['practice-question', slug] });
      void queryClient.invalidateQueries({ queryKey: ['practice-questions'] });
      void queryClient.invalidateQueries({ queryKey: ['coding-arena-questions'] });
    },
  });

  const attemptMutation = useMutation({
    mutationFn: (payload: {
      selectedAnswer?: string;
      submittedCode?: string;
      language?: string;
      markSolved?: boolean;
    }) =>
      apiFetch<{ data: SubmitPracticeAttemptResult }>(
        `/practice/questions/${slug}/attempt`,
        {
          method: 'POST',
          body: JSON.stringify({ ...payload, activeSeconds: solveTime() }),
        },
      ),
    onSuccess: (res) => {
      setSubmissionResult(res.data);
      void queryClient.invalidateQueries({ queryKey: ['practice-question', slug] });
      void queryClient.invalidateQueries({ queryKey: ['practice-questions'] });
      void queryClient.invalidateQueries({ queryKey: ['coding-arena-questions'] });
      void queryClient.invalidateQueries({ queryKey: ['practice-progress'] });
    },
  });

  /**
   * Gate: saves guest draft and opens the login modal.
   * Returns true if the action is blocked (user not authenticated).
   */
  const requireAuth = (): boolean => {
    if (isAuthenticated) return false;
    // Save the guest's current work so it survives the login flow
    saveGuestDraft({ slug, language, code: codeValue });
    setLoginModalOpen(true);
    return true; // blocked
  };

  if (detailQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (detailQuery.isError || !question) {
    return (
      <Card className="p-6 text-center">
        <AlertCircle className="mx-auto h-8 w-8 text-[var(--danger)]" aria-hidden="true" />
        <p className="mt-2 text-base font-semibold">Question not found</p>
        <Link href="/practice" className="mt-4 inline-block">
          <Button variant="outline">Back to Practice Questions</Button>
        </Link>
      </Card>
    );
  }

  const isMultiSelect = question.format === QuestionFormat.MSQ;
  const isFillBlank = question.format === QuestionFormat.FILL_BLANK;
  const isChoice =
    question.format === QuestionFormat.MCQ ||
    question.format === QuestionFormat.OUTPUT_PREDICTION ||
    question.format === QuestionFormat.DEBUGGING ||
    question.format === QuestionFormat.TRUE_FALSE ||
    question.format === QuestionFormat.APTITUDE ||
    question.format === QuestionFormat.LOGICAL_REASONING ||
    question.format === QuestionFormat.VERBAL_ABILITY;
  const isCoding = question.format === QuestionFormat.CODING;
  const isSql = question.format === QuestionFormat.SQL_QUERY;
  const selectedMultiIds = selectedOption
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const toggleMultiOption = (optionId: string) => {
    const next = selectedMultiIds.includes(optionId)
      ? selectedMultiIds.filter((id) => id !== optionId)
      : [...selectedMultiIds, optionId].sort();
    setSelectedOption(next.join(','));
  };
  const preferredLangOrder = ['javascript', 'python', 'sql'];
  const availableLanguages = question.starterCode
    ? Object.keys(question.starterCode).sort((a, b) => {
        const ia = preferredLangOrder.indexOf(a);
        const ib = preferredLangOrder.indexOf(b);
        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      })
    : isSql
      ? ['sql']
      : ['javascript', 'python'];

  const activeExplanation = submissionResult?.explanation ?? question.explanation;

  const ProblemPanel = isCoding ? <CodingProblem question={question} explanation={activeExplanation} /> : (
    <Card className="h-full">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant={
                question.difficulty === 'BEGINNER'
                  ? 'success'
                  : question.difficulty === 'INTERMEDIATE'
                    ? 'warning'
                    : 'danger'
              }
            >
              {DIFFICULTY_LABELS[question.difficulty]}
            </Badge>
            <Badge variant="outline">{question.topicName}</Badge>
            <Badge>{FORMAT_LABELS[question.format]}</Badge>
          </div>

          <QuestionMetrics question={question} />
        </div>
        <CardTitle className="mt-2 text-xl">{question.serialNumber != null ? `${question.serialNumber}. ` : ''}{question.title}</CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--foreground)]">
          {question.statement}
        </div>

        {question.codeSnippet ? (
          <pre className="overflow-x-auto rounded-xl border border-[var(--border)] bg-slate-950 p-3.5 font-mono text-xs text-slate-100">
            <code>{question.codeSnippet}</code>
          </pre>
        ) : null}

        {question.sqlSchema ? (
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[var(--muted-foreground)]">
              SQL Schema ({question.sqlDialect ?? 'PostgreSQL'})
            </p>
            <pre className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--muted)]/60 p-3 font-mono text-xs">
              {question.sqlSchema}
            </pre>
          </div>
        ) : null}

        {question.inputFormat || question.outputFormat || question.constraintsText ? (
          <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--background)]/60 p-3 text-xs">
            {question.inputFormat ? (
              <div>
                <span className="font-semibold">Input Format: </span>
                <span className="text-[var(--muted-foreground)]">{question.inputFormat}</span>
              </div>
            ) : null}
            {question.outputFormat ? (
              <div>
                <span className="font-semibold">Output Format: </span>
                <span className="text-[var(--muted-foreground)]">{question.outputFormat}</span>
              </div>
            ) : null}
            {question.constraintsText ? (
              <div>
                <span className="font-semibold">Constraints: </span>
                <span className="font-mono text-[var(--muted-foreground)]">
                  {question.constraintsText}
                </span>
              </div>
            ) : null}
          </div>
        ) : null}

        {question.sampleCases?.length ? (
          <div className="space-y-2 pt-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
              Sample Cases
            </p>
            {question.sampleCases.map((sc, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-[var(--border)] bg-[var(--muted)]/50 p-3 font-mono text-xs"
              >
                <div>
                  <span className="font-semibold">Input:</span> {sc.input}
                </div>
                <div className="mt-1">
                  <span className="font-semibold">Output:</span> {sc.output}
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {question.companySlugs.length ? (
          <div className="flex flex-wrap items-center gap-1.5 pt-2">
            <span className="text-xs text-[var(--muted-foreground)]">Companies:</span>
            {question.companySlugs.map((c) => (
              <Badge key={c} variant="outline" className="uppercase text-[10px]">
                {c}
              </Badge>
            ))}
          </div>
        ) : null}

        {activeExplanation ? (
          <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 dark:border-blue-900 dark:bg-blue-950/30">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--primary)]">
              Editorial &amp; Explanation
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--foreground)]">
              {activeExplanation}
            </p>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );

  const InteractionPanel = isCoding ? (
    <CodingWorkspace question={question} slug={slug} solveTime={solveTime} />
  ) : (
    <Card className="h-full">
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          {isSql ? (
            <Database className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
          ) : (
            <Code2 className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
          )}
          <span>
            {isChoice
              ? 'Select Your Answer'
              : isSql
                ? 'SQL Query Workspace'
                : isCoding
                  ? 'Coding Arena Workspace'
                  : 'Response & Rubric'}
          </span>
        </CardTitle>

        {(isCoding || isSql) && availableLanguages.length > 0 ? (
          <div className="flex items-center gap-2">
            <select
              aria-label="Select programming language"
              value={language}
              onChange={(e) => {
                const nextLang = e.target.value;
                setLanguage(nextLang);
                setCodeValue(question.starterCode?.[nextLang] ?? '');
              }}
              className="h-8 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2 text-xs font-medium"
            >
              {availableLanguages.map((lang) => (
                <option key={lang} value={lang}>
                  {lang.toUpperCase()}
                </option>
              ))}
            </select>
            <Button
              size="sm"
              variant="ghost"
              aria-label="Reset code"
              onClick={() => setCodeValue(question.starterCode?.[language] ?? '')}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>
        ) : null}
      </CardHeader>

      <CardContent className="space-y-4">
        {isChoice && question.options ? (
          <div className="space-y-2.5" role="radiogroup" aria-label="Answer options">
            {question.options.map((opt) => {
              const selected = selectedOption === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setSelectedOption(opt.id)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-xl border p-3.5 text-left text-sm transition cursor-pointer',
                    selected
                      ? 'border-[var(--primary)] bg-[var(--secondary)] font-medium'
                      : 'border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)]',
                  )}
                >
                  <span
                    className={cn(
                      'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                      selected
                        ? 'bg-[var(--primary)] text-white'
                        : 'bg-[var(--muted)] text-[var(--muted-foreground)]',
                    )}
                  >
                    {opt.id}
                  </span>
                  <span>{opt.text}</span>
                </button>
              );
            })}

            <Button
              onClick={() => {
                if (requireAuth()) return;
                attemptMutation.mutate({ selectedAnswer: selectedOption });
              }}
              disabled={(isAuthenticated && !selectedOption) || attemptMutation.isPending}
              className="mt-2 w-full"
            >
              {attemptMutation.isPending ? 'Checking…' : 'Submit Answer'}
            </Button>
          </div>
        ) : isMultiSelect && question.options ? (
          <div className="space-y-2.5" role="group" aria-label="Multiple select answer options">
            <p className="text-xs text-[var(--muted-foreground)]">
              Select all applicable options.
            </p>
            {question.options.map((opt) => {
              const selected = selectedMultiIds.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="checkbox"
                  aria-checked={selected}
                  onClick={() => toggleMultiOption(opt.id)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-xl border p-3.5 text-left text-sm transition cursor-pointer',
                    selected
                      ? 'border-[var(--primary)] bg-[var(--secondary)] font-medium'
                      : 'border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)]',
                  )}
                >
                  <span
                    className={cn(
                      'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-xs font-bold',
                      selected
                        ? 'bg-[var(--primary)] text-white'
                        : 'bg-[var(--muted)] text-[var(--muted-foreground)]',
                    )}
                  >
                    {opt.id}
                  </span>
                  <span>{opt.text}</span>
                </button>
              );
            })}

            <Button
              onClick={() => {
                if (requireAuth()) return;
                attemptMutation.mutate({ selectedAnswer: selectedOption });
              }}
              disabled={(isAuthenticated && !selectedOption) || attemptMutation.isPending}
              className="mt-2 w-full"
            >
              {attemptMutation.isPending ? 'Checking…' : 'Submit Answers'}
            </Button>
          </div>
        ) : isFillBlank ? (
          <div className="space-y-3">
            <Input
              value={selectedOption}
              onChange={(e) => setSelectedOption(e.target.value)}
              aria-label="Fill in the blank answer"
              placeholder="Type your exact short answer..."
            />
            <Button
              onClick={() => {
                if (requireAuth()) return;
                attemptMutation.mutate({ selectedAnswer: selectedOption });
              }}
              disabled={(isAuthenticated && !selectedOption.trim()) || attemptMutation.isPending}
              className="w-full"
            >
              {attemptMutation.isPending ? 'Checking…' : 'Check Answer'}
            </Button>
          </div>
        ) : isCoding || isSql ? (
          (() => {
            const starterForLang = (question.starterCode?.[language] ?? '').trim();
            const isUntouchedStarter =
              Boolean(starterForLang) && codeValue.trim() === starterForLang;
            return (
              <div className="space-y-3">
                <Textarea
                  value={codeValue}
                  onChange={(e) => setCodeValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Tab') {
                      e.preventDefault();
                      const indent = language === 'python' ? '    ' : '  ';
                      const target = e.currentTarget;
                      const start = target.selectionStart;
                      const end = target.selectionEnd;
                      const next =
                        codeValue.slice(0, start) + indent + codeValue.slice(end);
                      setCodeValue(next);
                      requestAnimationFrame(() => {
                        target.selectionStart = target.selectionEnd =
                          start + indent.length;
                      });
                    }
                  }}
                  aria-label="Solution code editor"
                  className="min-h-[260px] font-mono text-xs leading-relaxed"
                  placeholder={
                    isSql
                      ? 'SELECT ... FROM ...'
                      : 'Write your solution inside the function...'
                  }
                />

                {isUntouchedStarter ? (
                  <p className="text-xs text-[var(--muted-foreground)]">
                    Write your solution inside the starter function before submitting.
                  </p>
                ) : null}

                <div className="flex flex-wrap gap-2">
                  <Button
                    disabled={
                      attemptMutation.isPending ||
                      (isAuthenticated &&
                        (codeValue.trim().length < 10 || isUntouchedStarter))
                    }
                    onClick={() => {
                      if (requireAuth()) return;
                      attemptMutation.mutate({
                        submittedCode: codeValue,
                        language,
                        markSolved: true,
                      });
                    }}
                  >
                    {attemptMutation.isPending ? 'Saving…' : 'Submit Solution'}
                  </Button>
                </div>

                {!isAuthenticated ? (
                  <p className="flex items-center gap-1.5 text-xs text-[var(--muted-foreground)]">
                    <Lock className="h-3 w-3" aria-hidden="true" />
                    Log in to run and submit your code. Creating an account is completely free.
                  </p>
                ) : null}
              </div>
            );
          })()
        ) : (
          <div className="space-y-3">
            <Textarea
              value={codeValue}
              onChange={(e) => setCodeValue(e.target.value)}
              aria-label="Interview or system design notes"
              placeholder="Outline your architecture, trade-offs, or STAR talking points..."
              className="min-h-[200px]"
            />
            <Button
              disabled={attemptMutation.isPending}
              onClick={() => {
                if (requireAuth()) return;
                attemptMutation.mutate({
                  submittedCode: codeValue || 'Reviewed rubric',
                  markSolved: true,
                });
              }}
              className="w-full"
            >
              {attemptMutation.isPending
                ? 'Saving…'
                : 'Complete & Reveal Editorial Rubric'}
            </Button>
          </div>
        )}

        {submissionResult ? (
          <div
            className={cn(
              'rounded-xl border p-3.5 text-xs',
              submissionResult.isCorrect
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                : 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200',
            )}
          >
            <div className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>{submissionResult.feedback}</span>
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/practice"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Practice Questions</span>
        </Link>

        <Button
          variant="outline"
          size="sm"
          disabled={bookmarkMutation.isPending}
          onClick={() => bookmarkMutation.mutate()}
        >
          <Bookmark
            className="h-4 w-4"
            fill={question.isBookmarked ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
          <span>{question.isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
        </Button>
      </div>

      {/* Mobile Tabbed View for Problem vs Solution Workspace */}
      <div className="lg:hidden">
        <Tabs defaultValue="problem">
          <TabsList className="w-full">
            <TabsTrigger value="problem">Problem</TabsTrigger>
            <TabsTrigger value="workspace">
              {isChoice ? 'Answer' : isSql ? 'SQL' : 'Code'}
            </TabsTrigger>
          </TabsList>
          <TabsContent value="problem">{ProblemPanel}</TabsContent>
          <TabsContent value="workspace">{InteractionPanel}</TabsContent>
        </Tabs>
      </div>

      {/* Desktop Split-Pane View */}
      <div className="hidden gap-5 lg:grid lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-6">{ProblemPanel}</div>
        <div className="min-w-0 lg:col-span-6">{InteractionPanel}</div>
      </div>

      {/* Login Required Modal for guest execution attempts */}
      <LoginRequiredModal
        open={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        returnTo={pathname}
      />
    </div>
  );
}
