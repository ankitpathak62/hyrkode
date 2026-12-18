'use client';

import type {
  CodeExecutionStatus,
  CodeLanguageConfigDto,
  CodeLanguageKey,
  CodeSubmissionDto,
  CodeSubmissionHistoryItem,
  DailyChallengeCompletionPayload,
  PracticeQuestionDetail,
} from '@hyrkode/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Expand,
  ListChecks,
  Shrink,
  Clock,
  Code2,
  Cpu,
  History,
  Loader2,
  Lock,
  Play,
  RotateCcw,
  Send,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { createPortal } from 'react-dom';
import { DailyChallengeModal } from '@/components/practice/daily-challenge-modal';
import { WorkspaceSplitter } from '@/components/practice/workspace-splitter';
import { SampleCases } from './sample-cases';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LoginRequiredModal } from '@/components/auth/login-required-modal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/hooks/use-auth';
import { ApiClientError, apiFetch } from '@/lib/api-client';
import {
  clearGuestDraft,
  restoreGuestDraft,
  saveGuestDraft,
} from '@/lib/guest-draft';
import { cn } from '@/lib/utils';
import { LanguageSelector } from './language-selector';
import { MonacoCodeEditor } from './monaco-code-editor';

const STATUS_META: Record<
  CodeExecutionStatus,
  { label: string; variant: 'default' | 'success' | 'warning' | 'danger' }
> = {
  PROCESSING: { label: 'Processing', variant: 'default' },
  ACCEPTED: { label: 'Accepted', variant: 'success' },
  WRONG_ANSWER: { label: 'Wrong Answer', variant: 'danger' },
  COMPILATION_ERROR: { label: 'Compilation Error', variant: 'danger' },
  RUNTIME_ERROR: { label: 'Runtime Error', variant: 'danger' },
  TIME_LIMIT_EXCEEDED: { label: 'Time Limit Exceeded', variant: 'warning' },
  MEMORY_LIMIT_EXCEEDED: { label: 'Memory Limit Exceeded', variant: 'warning' },
  INTERNAL_ERROR: { label: 'Internal Execution Error', variant: 'danger' },
};

function formatMemory(memoryKb: number | null): string {
  if (memoryKb === null || memoryKb === undefined) return '—';
  if (memoryKb >= 1024) return `${(memoryKb / 1024).toFixed(1)} MB`;
  return `${memoryKb} KB`;
}

function formatTime(timeSec: number | null): string {
  if (timeSec === null || timeSec === undefined) return '—';
  if (timeSec < 1) return `${Math.round(timeSec * 1000)} ms`;
  return `${timeSec.toFixed(3)} s`;
}

interface CodingWorkspaceProps {
  question?: PracticeQuestionDetail | null;
  slug: string;
  solveTime?: () => number | undefined;
  layout?: { toolbar: HTMLElement | null; focus: boolean; toggleFocus: () => void };
}

export function CodingWorkspace({ question, slug, solveTime, layout }: CodingWorkspaceProps) {
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();

  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [selectedLang, setSelectedLang] = useState<CodeLanguageKey>('python');
  const [codeByLanguage, setCodeByLanguage] = useState<Record<string, string>>({});
  const [customInput, setCustomInput] = useState<string>('');
  const [useCustomInput, setUseCustomInput] = useState<boolean>(false);
  const hasSamples = Boolean(layout && question?.sampleCases?.length);
  const [activeOutputTab, setActiveOutputTab] = useState(hasSamples ? 'samples' : 'test-results');
  const [editorHeight, setEditorHeight] = useState(62);
  const [collapsed, setCollapsed] = useState(false);
  const [activeSubmission, setActiveSubmission] =
    useState<CodeSubmissionDto | null>(null);
  const [potdCelebration, setPotdCelebration] = useState<{
    completion: DailyChallengeCompletionPayload;
    walletPointsAwarded?: number;
    xpAwarded?: number;
  } | null>(null);
  const [execError, setExecError] = useState<string | null>(null);
  const pollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initializedSlugRef = useRef<string | null>(null);
  const pendingSubmitIdRef = useRef<string | null>(null);

  const languagesQuery = useQuery({
    queryKey: ['code-languages'],
    queryFn: () =>
      apiFetch<{ data: CodeLanguageConfigDto[] }>('/code/languages'),
    staleTime: 60_000,
  });

  const languages = useMemo(
    () => languagesQuery.data?.data ?? [],
    [languagesQuery.data?.data],
  );

  const activeLangConfig = useMemo(
    () =>
      languages.find((l) => l.key === selectedLang) ??
      languages[0] ??
      null,
    [languages, selectedLang],
  );

  const historyQuery = useQuery({
    queryKey: ['code-submission-history', slug],
    queryFn: () =>
      apiFetch<{ data: CodeSubmissionHistoryItem[] }>(
        `/code/submissions/history?questionSlug=${encodeURIComponent(slug)}`,
      ),
    enabled: isAuthenticated && Boolean(question),
  });

  const getTemplateForLang = useCallback(
    (langKey: string): string => {
      const problemTemplate = question?.starterCode?.[langKey];
      if (problemTemplate) return problemTemplate;
      const cfg = languages.find((l) => l.key === langKey);
      return cfg?.defaultStarterCode ?? '';
    },
    [question?.starterCode, languages],
  );

  useEffect(() => {
    if (languages.length === 0) return;
    if (initializedSlugRef.current === slug) return;

    const initialMap: Record<string, string> = {};
    for (const lang of languages) {
      initialMap[lang.key] = getTemplateForLang(lang.key);
    }

    let nextLang: CodeLanguageKey = 'python';
    const draft = restoreGuestDraft(slug);
    if (draft) {
      if (draft.codeByLanguage) {
        Object.assign(initialMap, draft.codeByLanguage);
      }
      if (draft.language) {
        nextLang = draft.language as CodeLanguageKey;
        initialMap[nextLang] = draft.code;
      }
      if (typeof draft.customInput === 'string') {
        setCustomInput(draft.customInput);
      }
      clearGuestDraft();
    } else if (
      question?.lastAttempt?.language &&
      languages.some((l) => l.key === question.lastAttempt?.language)
    ) {
      nextLang = question.lastAttempt.language as CodeLanguageKey;
      if (question.lastAttempt.submittedCode) {
        initialMap[nextLang] = question.lastAttempt.submittedCode;
      }
    } else if (!languages.some((l) => l.key === 'python' && l.isEnabled)) {
      const firstEnabled = languages.find((l) => l.isEnabled);
      if (firstEnabled) nextLang = firstEnabled.key;
    }

    setCodeByLanguage(initialMap);
    setSelectedLang(nextLang);
    initializedSlugRef.current = slug;
  }, [languages, slug, question?.lastAttempt, getTemplateForLang]);

  useEffect(() => {
    return () => {
      if (pollTimerRef.current) clearTimeout(pollTimerRef.current);
    };
  }, []);

  const currentCode =
    codeByLanguage[selectedLang] ?? getTemplateForLang(selectedLang);

  const handleLanguageChange = (nextLang: CodeLanguageKey) => {
    setCodeByLanguage((prev) => ({
      ...prev,
      [selectedLang]: currentCode,
      [nextLang]: prev[nextLang] ?? getTemplateForLang(nextLang),
    }));
    setSelectedLang(nextLang);
    setExecError(null);
  };

  const handleCodeChange = useCallback((nextValue: string) => {
    setCodeByLanguage((prev) => ({
      ...prev,
      [selectedLang]: nextValue,
    }));
  }, [selectedLang]);

  const handleReset = () => {
    const starter = getTemplateForLang(selectedLang);
    setCodeByLanguage((prev) => ({
      ...prev,
      [selectedLang]: starter,
    }));
    setExecError(null);
  };

  const refreshSubmission = useCallback(() => {
    for (const key of [
      ['code-submission-history', slug], ['practice-question', slug], ['practice-questions'],
      ['practice-progress'], ['coding-arena-questions'], ['dashboard-overview'], ['leaderboard'], ['wallet-summary'], ['wallet-transactions'], ['wallet-rewards'],
    ]) void queryClient.invalidateQueries({ queryKey: key });
  }, [queryClient, slug]);

  const maybeTriggerPotdModal = useCallback((sub: CodeSubmissionDto) => {
    if (
      pendingSubmitIdRef.current === sub.id &&
      sub.executionType === 'SUBMIT' &&
      sub.status === 'ACCEPTED' &&
      sub.dailyChallengeCompleted
    ) {
      pendingSubmitIdRef.current = null;
      setPotdCelebration({
        completion: sub.dailyChallengeCompleted,
        walletPointsAwarded: sub.walletPointsAwarded,
        xpAwarded: sub.xpAwarded,
      });
    } else if (sub.status !== 'PROCESSING' && pendingSubmitIdRef.current === sub.id) {
      pendingSubmitIdRef.current = null;
    }
  }, []);

  const pollSubmission = useCallback(
    async (submissionId: string) => {
      try {
        const res = await apiFetch<{ data: CodeSubmissionDto }>(
          `/code/submissions/${submissionId}`,
        );
        const sub = res.data;
        setActiveSubmission(sub);

        if (sub.status === 'PROCESSING') {
          pollTimerRef.current = setTimeout(() => {
            void pollSubmission(submissionId);
          }, 500);
          return;
        }

        if (sub.status === 'COMPILATION_ERROR') {
          setActiveOutputTab('compilation');
        } else if (sub.executionType === 'RUN' && sub.testResults.length <= 1 && !sub.testResults[0]?.expectedOutput) {
          setActiveOutputTab('output');
        } else {
          setActiveOutputTab('test-results');
        }

        if (sub.executionType === 'SUBMIT') {
          refreshSubmission();
          maybeTriggerPotdModal(sub);
        }
      } catch (err) {
        setExecError(
          err instanceof Error ? err.message : 'Failed to fetch execution status.',
        );
      }
    },
    [maybeTriggerPotdModal, refreshSubmission],
  );

  const runMutation = useMutation({
    mutationFn: () =>
      apiFetch<{ data: CodeSubmissionDto }>('/code/run', {
        method: 'POST',
        body: JSON.stringify({
          ...(question ? { questionSlug: slug } : {}),
          language: selectedLang,
          sourceCode: currentCode,
          ...(useCustomInput && customInput.trim().length > 0
            ? { customInput }
            : { useSampleCase: true }),
        }),
      }),
    onMutate: () => {
      setCollapsed(false);
      if (pollTimerRef.current) clearTimeout(pollTimerRef.current);
      setExecError(null);
    },
    onSuccess: (res) => {
      setActiveSubmission(res.data);
      const isStdoutOnly =
        res.data.status !== 'PROCESSING' &&
        res.data.testResults.length <= 1 &&
        !res.data.testResults[0]?.expectedOutput;
      setActiveOutputTab(
        res.data.status === 'COMPILATION_ERROR'
          ? 'compilation'
          : isStdoutOnly
            ? 'output'
            : 'test-results',
      );
      if (res.data.status === 'PROCESSING') {
        void pollSubmission(res.data.id);
      }
    },
    onError: (err) => {
      if (err instanceof ApiClientError && err.status === 401) {
        saveGuestDraft({
          slug,
          language: selectedLang,
          code: currentCode,
          codeByLanguage: { ...codeByLanguage, [selectedLang]: currentCode },
          customInput,
        });
        void queryClient.invalidateQueries({ queryKey: ['auth-me'] });
        setLoginModalOpen(true);
        return;
      }
      setExecError(err instanceof Error ? err.message : 'Run request failed.');
    },
  });

  const submitMutation = useMutation({
    mutationFn: () =>
      apiFetch<{ data: CodeSubmissionDto }>('/code/submit', {
        method: 'POST',
        body: JSON.stringify({
          questionSlug: slug,
          activeSeconds: solveTime?.(),
          language: selectedLang,
          sourceCode: currentCode,
        }),
      }),
    onMutate: () => {
      setCollapsed(false);
      if (pollTimerRef.current) clearTimeout(pollTimerRef.current);
      setExecError(null);
    },
    onSuccess: (res) => {
      pendingSubmitIdRef.current = res.data.id;
      setActiveSubmission(res.data);
      setActiveOutputTab('test-results');
      if (res.data.status === 'PROCESSING') {
        void pollSubmission(res.data.id);
      } else {
        refreshSubmission();
        maybeTriggerPotdModal(res.data);
      }
    },
    onError: (err) => {
      if (err instanceof ApiClientError && err.status === 401) {
        saveGuestDraft({
          slug,
          language: selectedLang,
          code: currentCode,
          codeByLanguage: { ...codeByLanguage, [selectedLang]: currentCode },
          customInput,
        });
        void queryClient.invalidateQueries({ queryKey: ['auth-me'] });
        setLoginModalOpen(true);
        return;
      }
      setExecError(
        err instanceof Error ? err.message : 'Submission request failed.',
      );
    },
  });

  const requireAuthForExecution = (): boolean => {
    if (isAuthLoading) return true;
    if (isAuthenticated) return false;
    saveGuestDraft({
      slug,
      language: selectedLang,
      code: currentCode,
      codeByLanguage: {
        ...codeByLanguage,
        [selectedLang]: currentCode,
      },
      customInput,
    });
    setLoginModalOpen(true);
    return true;
  };

  const isRunning =
    runMutation.isPending ||
    submitMutation.isPending ||
    activeSubmission?.status === 'PROCESSING';

  const starterForActive = getTemplateForLang(selectedLang).trim();
  const isUntouchedStarter =
    Boolean(question) &&
    Boolean(starterForActive) &&
    currentCode.trim() === starterForActive;

  const controls = (
    <div className="flex items-center gap-2">
      {languagesQuery.isLoading ? (
        <Skeleton className="h-9 w-44 rounded-lg" />
      ) : (
        <LanguageSelector
          languages={languages}
          value={selectedLang}
          onChange={handleLanguageChange}
          disabled={isRunning}
        />
      )}
      <Button
        size="sm"
        variant="ghost"
        aria-label="Reset code"
        title="Reset active language starter code"
        disabled={isRunning}
        onClick={handleReset}
      >
        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
      </Button>
    </div>
  );

  const editor = (
    <MonacoCodeEditor
      height={layout ? '100%' : undefined}
      language={activeLangConfig?.monacoLanguage ?? selectedLang}
      value={currentCode}
      onChange={handleCodeChange}
    />
  );

  const actions = (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        variant="outline"
        disabled={
          isAuthLoading ||
          isRunning ||
          (isAuthenticated &&
            (!currentCode.trim() || !activeLangConfig?.isEnabled))
        }
        onClick={() => {
          if (requireAuthForExecution()) return;
          runMutation.mutate();
        }}
      >
        {runMutation.isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Play className="h-4 w-4" aria-hidden="true" />
        )}
        <span>Run{layout ? <span className="sr-only"> Code</span> : ' Code'}</span>
      </Button>

      {question ? (
        <Button
          title={isAuthenticated && isUntouchedStarter ? 'Edit the starter code to submit' : 'Submit solution'}
          disabled={
            isAuthLoading ||
            isRunning ||
            (isAuthenticated &&
              (!currentCode.trim() ||
                isUntouchedStarter ||
                !activeLangConfig?.isEnabled))
          }
          onClick={() => {
            if (requireAuthForExecution()) return;
            submitMutation.mutate();
          }}
        >
          {submitMutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="h-4 w-4" aria-hidden="true" />
          )}
          <span>Submit{layout ? <span className="sr-only"> Solution</span> : ' Solution'}</span>
        </Button>
      ) : null}
    </div>
  );

  const status = (
    <>
      {activeSubmission ? (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Badge variant={STATUS_META[activeSubmission.status].variant}>
            {activeSubmission.status === 'PROCESSING' ? (
              <Loader2 className="mr-1 h-3 w-3 animate-spin" aria-hidden="true" />
            ) : null}
            {STATUS_META[activeSubmission.status].label}
          </Badge>
          <span className="inline-flex items-center gap-1 text-[var(--muted-foreground)]">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {formatTime(activeSubmission.executionTimeSec)}
          </span>
          <span className="inline-flex items-center gap-1 text-[var(--muted-foreground)]">
            <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
            {formatMemory(activeSubmission.memoryKb)}
          </span>
        </div>
      ) : null}
    </>
  );

  const output = (
    <Tabs
      defaultValue="test-results"
      value={activeOutputTab}
      onValueChange={tab => { setCollapsed(false); setActiveOutputTab(tab); }}
    >
      <TabsList className="flex w-full flex-wrap justify-start gap-1">
        {hasSamples && <TabsTrigger value="samples"><ListChecks size={16} />Testcase</TabsTrigger>}
        <TabsTrigger value="test-results">{layout && <Terminal size={15} />}Test Results</TabsTrigger>
        <TabsTrigger value="output">Output</TabsTrigger>
        <TabsTrigger value="custom-input">Custom Input</TabsTrigger>
        <TabsTrigger value="compilation">Compilation</TabsTrigger>
        <TabsTrigger value="history">{layout ? 'History' : 'Submission History'}</TabsTrigger>
      </TabsList>

      {hasSamples && <TabsContent value="samples">
        <SampleCases cases={question?.sampleCases ?? []} />
      </TabsContent>}
      <TabsContent value="test-results" className="mt-3 space-y-3">
        {!activeSubmission ? (
          <div className="rounded-xl border border-dashed border-[var(--border)] p-4 text-center text-xs text-[var(--muted-foreground)]">
            Click <strong>Run Code</strong> to execute against sample/custom input,
            or <strong>Submit Solution</strong> to verify all public and hidden test cases.
          </div>
        ) : activeSubmission.status === 'PROCESSING' ? (
          <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--muted)]/40 p-4 text-xs">
            <Loader2 className="h-4 w-4 animate-spin text-[var(--primary)]" />
            <span>Compiling and executing in isolated sandbox…</span>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--muted)]/30 p-3 text-xs">
              <div className="flex items-center gap-2 font-semibold">
                {activeSubmission.status === 'ACCEPTED' ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-rose-600" />
                )}
                <span>
                  {activeSubmission.executionType === 'SUBMIT'
                    ? `Submission Result: ${STATUS_META[activeSubmission.status].label}`
                    : `Execution Status: ${STATUS_META[activeSubmission.status].label}`}
                </span>
              </div>
              <div className="font-mono text-xs">
                Test Cases Passed: {activeSubmission.passedCount} /{' '}
                {activeSubmission.totalCount}
              </div>
            </div>

            {activeSubmission.xpAwarded || activeSubmission.walletPointsAwarded ? (
              <div className="flex flex-wrap gap-2">
                {activeSubmission.walletPointsAwarded ? (
                  <div className="rounded-lg border border-amber-200 bg-amber-50/80 px-3 py-2 text-xs font-semibold text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                    +{activeSubmission.walletPointsAwarded} Permanent Wallet Points credited!
                  </div>
                ) : null}
                {activeSubmission.xpAwarded ? (
                  <div className="rounded-lg border border-blue-200 bg-blue-50/70 px-3 py-2 text-xs font-medium text-[var(--primary)] dark:border-blue-900 dark:bg-blue-950/40">
                    +{activeSubmission.xpAwarded} Verified Leaderboard XP awarded!
                  </div>
                ) : null}
              </div>
            ) : null}

            <div className="space-y-2">
              {activeSubmission.testResults.map((tc) => (
                <div
                  key={tc.index}
                  className={cn(
                    'rounded-lg border p-3 text-xs',
                    tc.passed
                      ? 'border-emerald-200 bg-emerald-50/40 dark:border-emerald-900/60 dark:bg-emerald-950/20'
                      : 'border-rose-200 bg-rose-50/40 dark:border-rose-900/60 dark:bg-rose-950/20',
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold">
                      Case {tc.index} {tc.isHidden ? '(Hidden)' : tc.isSample ? '(Sample)' : '(Custom)'}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-[var(--muted-foreground)]">
                        {formatTime(tc.executionTimeSec)} · {formatMemory(tc.memoryKb)}
                      </span>
                      <Badge variant={STATUS_META[tc.status].variant}>
                        {STATUS_META[tc.status].label}
                      </Badge>
                    </div>
                  </div>

                  {tc.isHidden ? (
                    <p className="mt-1.5 flex items-center gap-1 text-[11px] text-[var(--muted-foreground)]">
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Hidden test input and expected output remain private.</span>
                    </p>
                  ) : (
                    <div className="mt-2 space-y-1 font-mono text-[11px]">
                      {tc.input !== undefined ? (
                        <div>
                          <span className="font-semibold">Input:</span>{' '}
                          <span className="whitespace-pre-wrap">{tc.input || '(empty)'}</span>
                        </div>
                      ) : null}
                      {tc.expectedOutput !== undefined ? (
                        <div>
                          <span className="font-semibold">Expected:</span>{' '}
                          <span>{tc.expectedOutput}</span>
                        </div>
                      ) : null}
                      {tc.actualOutput !== undefined ? (
                        <div>
                          <span className="font-semibold">Output:</span>{' '}
                          <span className="whitespace-pre-wrap">{tc.actualOutput || '(no output)'}</span>
                        </div>
                      ) : null}
                      {tc.stderr ? (
                        <div className="text-rose-600 dark:text-rose-400">
                          <span className="font-semibold">Stderr:</span> {tc.stderr}
                        </div>
                      ) : null}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </TabsContent>

      <TabsContent value="output" className="mt-3 space-y-3">
        <div className="rounded-xl border border-[var(--border)] bg-slate-950 p-3 font-mono text-xs text-slate-200">
          <div className="mb-1.5 flex items-center gap-1.5 text-[11px] text-slate-400">
            <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Standard Output (stdout)</span>
          </div>
          <pre className="whitespace-pre-wrap break-words">
            {activeSubmission?.stdout ?? '(No stdout produced)'}
          </pre>
        </div>
        {activeSubmission?.stderr ? (
          <div className="rounded-xl border border-rose-900/50 bg-rose-950/60 p-3 font-mono text-xs text-rose-200">
            <div className="mb-1 text-[11px] font-semibold">Standard Error (stderr)</div>
            <pre className="whitespace-pre-wrap break-words">
              {activeSubmission.stderr}
            </pre>
          </div>
        ) : null}
      </TabsContent>

      <TabsContent value="custom-input" className="mt-3 space-y-2.5">
        <label className="flex items-center gap-2 text-xs font-medium">
          <input
            type="checkbox"
            checked={useCustomInput}
            onChange={(e) => setUseCustomInput(e.target.checked)}
            className="h-4 w-4 rounded border-[var(--border)]"
          />
          <span>Use custom stdin input when clicking Run Code</span>
        </label>
        <Textarea
          value={customInput}
          onChange={(e) => setCustomInput(e.target.value)}
          aria-label="Custom standard input"
          placeholder="Enter stdin lines here (e.g. 4\n2 7 11 15\n9)..."
          className="min-h-[120px] font-mono text-xs"
        />
      </TabsContent>

      <TabsContent value="compilation" className="mt-3">
        <div className="rounded-xl border border-[var(--border)] bg-slate-950 p-3 font-mono text-xs text-slate-200">
          <pre className="whitespace-pre-wrap break-words">
            {activeSubmission?.compileOutput ??
              (activeSubmission
                ? 'Compiled cleanly with no compiler diagnostics.'
                : 'No compilation output yet.')}
          </pre>
        </div>
      </TabsContent>

      <TabsContent value="history" className="mt-3">
        {!isAuthenticated ? (
          <div className="rounded-xl border border-dashed border-[var(--border)] p-4 text-center text-xs text-[var(--muted-foreground)]">
            Log in to view your saved code submissions and execution history.
          </div>
        ) : historyQuery.isLoading ? (
          <Skeleton className="h-24 w-full rounded-xl" />
        ) : !(historyQuery.data?.data?.length) ? (
          <div className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border)] p-4 text-xs text-[var(--muted-foreground)]">
            <History className="h-4 w-4" aria-hidden="true" />
            <span>No submissions recorded for this problem yet.</span>
          </div>
        ) : (
          <div className="space-y-2">
            {historyQuery.data.data.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => void pollSubmission(item.id)}
                className="flex w-full items-center justify-between gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-left text-xs transition hover:bg-[var(--muted)]"
              >
                <div className="flex items-center gap-2">
                  <Badge variant={STATUS_META[item.status].variant}>
                    {STATUS_META[item.status].label}
                  </Badge>
                  <span className="font-medium">{item.languageName}</span>
                  <span className="text-[11px] text-[var(--muted-foreground)]">
                    {item.executionType}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-[var(--muted-foreground)]">
                  <span>
                    {item.passedCount}/{item.totalCount} cases
                  </span>
                  <span>{formatTime(item.executionTimeSec)}</span>
                  <span>{new Date(item.createdAt).toLocaleTimeString()}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </TabsContent>
    </Tabs>
  );

  const login = (
    <LoginRequiredModal
      open={loginModalOpen}
      onClose={() => setLoginModalOpen(false)}
      returnTo={pathname}
    />
  );

  const potdModal = (
    <DailyChallengeModal
      completion={potdCelebration?.completion ?? null}
      walletPointsAwarded={potdCelebration?.walletPointsAwarded}
      xpAwarded={potdCelebration?.xpAwarded}
      onClose={() => setPotdCelebration(null)}
    />
  );

  const messages = (
    <>
      {activeLangConfig && !activeLangConfig.isEnabled ? (
        <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {activeLangConfig.availabilityMessage ??
              'This runtime is temporarily unavailable.'}
          </span>
        </div>
      ) : null}
      {execError ? (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{execError}</span>
        </div>
      ) : null}
    </>
  );

  if (layout) {
    const expandLabel = layout.focus ? 'Restore split view' : 'Expand editor';
    const panelLabel = collapsed ? 'Show test panel' : 'Collapse test panel';
    return (
      <div className="ws-coding" data-collapsed={collapsed}
        style={{ gridTemplateRows: collapsed ? 'minmax(0,1fr) 8px 42px' : editorHeight + '% 10px minmax(0,1fr)' }}>
        {layout.toolbar && createPortal(actions, layout.toolbar)}
        <section className="ws-panel ws-editor">
          <div className="ws-strip">
            <h2><Code2 />Code</h2>
            {controls}
            <button className="ws-focus" onClick={layout.toggleFocus} title={expandLabel} aria-label={expandLabel}>
              {layout.focus ? <Shrink /> : <Expand />}
            </button>
          </div>
          {messages}
          <div className="ws-monaco">{editor}</div>
          {activeSubmission && <div className="ws-run-status">{status}</div>}
        </section>
        {collapsed ? <div /> : <WorkspaceSplitter horizontal value={editorHeight} onChange={setEditorHeight} />}
        <section className="ws-panel ws-console" aria-label="Tests and output">
          {output}
          <button className="ws-collapse" title={panelLabel} aria-label={panelLabel}
            aria-expanded={!collapsed} onClick={() => setCollapsed(!collapsed)}>
            {collapsed ? <ChevronUp /> : <ChevronDown />}
          </button>
        </section>
        {login}
        {potdModal}
      </div>
    );
  }

  return (
    <Card className="h-full">
      <CardHeader className="flex flex-col flex-wrap gap-3 space-y-0 pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <CardTitle className="flex items-center gap-2 text-base">
            <Code2 className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
            <span>Coding Arena Workspace</span>
          </CardTitle>
          {activeLangConfig ? (
            <p className="mt-0.5 text-[11px] text-[var(--muted-foreground)]">
              Language: <span className="font-medium">{activeLangConfig.displayName}</span>
              {' · '}
              Runtime: <span className="font-medium">{activeLangConfig.compilerVersion}</span>
            </p>
          ) : null}
        </div>
        {controls}
      </CardHeader>
      <CardContent className="space-y-4">
        {messages}
        {editor}
        <div className="flex flex-wrap items-center justify-between gap-2">
          {actions}
          {status}
        </div>
        {!isAuthLoading && !isAuthenticated ? (
          <p className="flex items-center gap-1.5 text-xs text-[var(--muted-foreground)]">
            <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              Log in to run and submit your code. Creating an account is completely free.
            </span>
          </p>
        ) : isUntouchedStarter ? (
          <p className="text-xs text-[var(--muted-foreground)]">
            Write your solution inside the starter template before submitting.
          </p>
        ) : null}
        {output}
      </CardContent>
      {login}
      {potdModal}
    </Card>
  );
}
