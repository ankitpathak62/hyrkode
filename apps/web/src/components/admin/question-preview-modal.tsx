'use client';

import {
  DifficultyLevel,
  QuestionFormat,
} from '@prepforge/shared';
import { Monitor, Smartphone } from 'lucide-react';
import { useState } from 'react';
import { CompanyBadge } from '@/components/companies/company-badge';
import { DIFFICULTY_LABELS, FORMAT_LABELS } from '@/components/practice/practice-constants';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Modal } from '@/components/ui/modal';
import { cn } from '@/lib/utils';

export interface PreviewQuestionData {
  title: string;
  difficulty: DifficultyLevel;
  format: QuestionFormat;
  statement: string;
  companies: Array<{ slug: string; name: string; logoUrl: string | null }>;
  topics: Array<{ id: string; name: string }>;
  options?: Array<{ id: string; text: string }> | null;
  codeSnippet?: string | null;
  inputFormat?: string | null;
  outputFormat?: string | null;
  constraintsText?: string | null;
  starterCode?: Record<string, string> | null;
  sampleCases?: Array<{ input: string; output: string; explanation?: string }> | null;
  sqlDialect?: string | null;
  sqlSchema?: string | null;
  explanation?: string | null;
}

export function QuestionPreviewModal({
  open,
  onClose,
  question,
}: {
  open: boolean;
  onClose: () => void;
  question: PreviewQuestionData | null;
}) {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [showExplanation, setShowExplanation] = useState(true);
  const [selectedLang, setSelectedLang] = useState('python');

  if (!question) return null;

  const starterKeys = question.starterCode ? Object.keys(question.starterCode) : [];
  const activeLang = starterKeys.includes(selectedLang)
    ? selectedLang
    : starterKeys[0] ?? 'python';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Student View Preview"
      description="Inspect how this question appears on PrepForge before publishing."
      className="max-w-5xl"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant={viewport === 'desktop' ? 'primary' : 'outline'}
              onClick={() => setViewport('desktop')}
            >
              <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Desktop</span>
            </Button>
            <Button
              size="sm"
              variant={viewport === 'mobile' ? 'primary' : 'outline'}
              onClick={() => setViewport('mobile')}
            >
              <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Mobile (375px)</span>
            </Button>
          </div>

          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowExplanation((v) => !v)}
          >
            {showExplanation ? 'Hide Explanation' : 'Show Explanation'}
          </Button>
        </div>

        <div className="flex max-h-[70vh] justify-center overflow-y-auto rounded-xl bg-[var(--muted)]/50 p-3">
          <div
            className={cn(
              'w-full transition-all',
              viewport === 'mobile'
                ? 'max-w-[375px] rounded-2xl border-4 border-slate-700 bg-[var(--background)] p-3 shadow-lg'
                : 'max-w-4xl',
            )}
          >
            <div
              className={cn(
                'grid gap-4',
                viewport === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2',
              )}
            >
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge
                      variant={
                        question.difficulty === DifficultyLevel.BEGINNER
                          ? 'success'
                          : question.difficulty === DifficultyLevel.INTERMEDIATE
                            ? 'warning'
                            : 'danger'
                      }
                    >
                      {DIFFICULTY_LABELS[question.difficulty]}
                    </Badge>
                    <Badge>{FORMAT_LABELS[question.format]}</Badge>
                    {question.topics.map((t) => (
                      <Badge key={t.id} variant="outline">
                        {t.name}
                      </Badge>
                    ))}
                  </div>
                  <CardTitle className="mt-2 text-lg">{question.title || 'Untitled Question'}</CardTitle>
                  {question.companies.length > 0 ? (
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {question.companies.map((c) => (
                        <span
                          key={c.slug}
                          className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--background)] px-2 py-0.5 text-[11px] font-medium"
                        >
                          <CompanyBadge name={c.name} logoUrl={c.logoUrl} size="xs" />
                          <span>{c.name}</span>
                        </span>
                      ))}
                    </div>
                  ) : null}
                </CardHeader>

                <CardContent className="space-y-3 text-xs">
                  <div className="whitespace-pre-wrap leading-relaxed text-[var(--foreground)]">
                    {question.statement || 'No statement provided yet.'}
                  </div>

                  {question.codeSnippet ? (
                    <pre className="overflow-x-auto rounded-lg bg-slate-950 p-3 font-mono text-[11px] text-slate-100">
                      <code>{question.codeSnippet}</code>
                    </pre>
                  ) : null}

                  {question.sqlSchema ? (
                    <pre className="overflow-x-auto rounded-lg border border-[var(--border)] bg-[var(--muted)]/50 p-2.5 font-mono text-[11px]">
                      {question.sqlSchema}
                    </pre>
                  ) : null}

                  {question.inputFormat || question.outputFormat || question.constraintsText ? (
                    <div className="space-y-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] p-2.5">
                      {question.inputFormat ? (
                        <p><span className="font-semibold">Input:</span> {question.inputFormat}</p>
                      ) : null}
                      {question.outputFormat ? (
                        <p><span className="font-semibold">Output:</span> {question.outputFormat}</p>
                      ) : null}
                      {question.constraintsText ? (
                        <p className="font-mono"><span className="font-semibold font-sans">Constraints:</span> {question.constraintsText}</p>
                      ) : null}
                    </div>
                  ) : null}

                  {question.sampleCases && question.sampleCases.length > 0 ? (
                    <div className="space-y-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
                        Sample Test Cases
                      </p>
                      {question.sampleCases.map((sc, i) => (
                        <div key={i} className="rounded-lg border border-[var(--border)] bg-[var(--muted)]/40 p-2.5 font-mono text-[11px]">
                          <p><span className="font-semibold">Input:</span> {sc.input}</p>
                          <p><span className="font-semibold">Output:</span> {sc.output}</p>
                          {sc.explanation ? (
                            <p className="mt-1 font-sans text-[var(--muted-foreground)]">{sc.explanation}</p>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  ) : null}

                  {showExplanation && question.explanation ? (
                    <div className="rounded-lg border border-blue-200 bg-blue-50/70 p-2.5 dark:border-blue-900 dark:bg-blue-950/30">
                      <p className="font-semibold text-[var(--primary)]">Editorial / Explanation</p>
                      <p className="mt-1 whitespace-pre-wrap">{question.explanation}</p>
                    </div>
                  ) : null}
                </CardContent>
              </Card>

              {/* Right Panel: Interactive Practice Workspace Simulation */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Interactive Practice Workspace</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-xs">
                  {question.options && question.options.length > 0 ? (
                    <div className="space-y-2">
                      {question.options.map((opt) => (
                        <div
                          key={opt.id}
                          className="flex items-center gap-2.5 rounded-lg border border-[var(--border)] p-2.5"
                        >
                          <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--muted)] font-bold">
                            {opt.id}
                          </span>
                          <span>{opt.text}</span>
                        </div>
                      ))}
                    </div>
                  ) : starterKeys.length > 0 ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">Language Starter Template</span>
                        <select
                          aria-label="Preview starter language"
                          value={activeLang}
                          onChange={(e) => setSelectedLang(e.target.value)}
                          className="h-8 rounded border border-[var(--border)] bg-[var(--card)] px-2 text-xs"
                        >
                          {starterKeys.map((k) => (
                            <option key={k} value={k}>
                              {k.toUpperCase()}
                            </option>
                          ))}
                        </select>
                      </div>
                      <pre className="min-h-[180px] overflow-x-auto rounded-lg bg-slate-950 p-3 font-mono text-[11px] text-slate-100">
                        {question.starterCode?.[activeLang] ?? ''}
                      </pre>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-dashed border-[var(--border)] p-4 text-center text-[var(--muted-foreground)]">
                      Learner response &amp; submission box renders here in live practice view.
                    </div>
                  )}

                  <Button size="sm" className="w-full" disabled>
                    Submit Solution (Preview Mode)
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
