'use client';

import {
  DifficultyLevel,
  type CompanyDetailDto,
  type InfoConfidenceLabel,
} from '@hyrkode/shared';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  Info,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import { DIFFICULTY_LABELS, FORMAT_LABELS } from '@/components/practice/practice-constants';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { apiFetch } from '@/lib/api-client';
import { CompanyBadge } from './company-badge';

const CONFIDENCE_VARIANT: Record<InfoConfidenceLabel, 'success' | 'warning' | 'outline'> = {
  OFFICIAL: 'success',
  REPORTED: 'warning',
  ESTIMATED: 'outline',
};

function ProgressRow({ label, percent }: { label: string; percent: number }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium">{label}</span>
        <span className="text-[var(--muted-foreground)]">{percent}%</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--muted)]">
        <div
          className="h-full rounded-full bg-[var(--primary)] transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

export function CompanyDetailClient({ slug, prep }: { slug: string; prep?: string }) {
  const [limit, setLimit] = useState(20);
  const [coding, setCoding] = useState(prep === 'coding');
  const [questionTopicFilter, setQuestionTopicFilter] = useState('all');
  const [questionDiffFilter, setQuestionDiffFilter] = useState('all');
  const [questionRoleFilter, setQuestionRoleFilter] = useState('all');
  const [expRoleFilter, setExpRoleFilter] = useState('all');
  const [expYearFilter, setExpYearFilter] = useState('all');
  const [expRoundFilter, setExpRoundFilter] = useState('all');
  const [roadmapRole, setRoadmapRole] = useState('');
  const [roadmapSkill, setRoadmapSkill] = useState<DifficultyLevel>(DifficultyLevel.BEGINNER);
  const [expandedModuleKey, setExpandedModuleKey] = useState<string | null>('aptitude');

  const detailQuery = useQuery({
    queryKey: ['company-detail', slug],
    queryFn: () => apiFetch<{ data: CompanyDetailDto }>(`/companies/${slug}`),
  });

  if (detailQuery.isLoading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="h-10 w-44" />
        <Skeleton className="h-48 w-full rounded-xl" />
        <Skeleton className="h-72 w-full rounded-xl" />
      </div>
    );
  }

  if (detailQuery.isError || !detailQuery.data?.data) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <Card className="p-8 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-[var(--danger)]" aria-hidden="true" />
          <h1 className="mt-3 text-lg font-bold">Company preparation hub not found</h1>
          <Link href="/companies" className="mt-4 inline-block">
            <Button variant="outline">Back to Companies</Button>
          </Link>
        </Card>
      </div>
    );
  }

  const company = detailQuery.data.data;
  const activeRoadmapRole = roadmapRole || company.hiringRoles[0] || 'Software Engineer';

  const uniqueTopics = Array.from(new Set(company.questions.flatMap(q =>
    [q.topicName, ...(q.topics ?? []).map(t => t.name)],
  ))).sort();
  const uniqueQuestionRoles = Array.from(
    new Set(company.questions.flatMap((q) => q.tags)),
  ).sort();

  const filteredQuestions = company.questions.filter((q) => {
    if (coding && q.format !== 'CODING') return false;
    if (questionTopicFilter !== 'all' && q.topicName !== questionTopicFilter &&
        !q.topics?.some(t => t.name === questionTopicFilter)) return false;
    if (questionDiffFilter !== 'all' && q.difficulty !== questionDiffFilter) return false;
    if (questionRoleFilter !== 'all' && !q.tags.includes(questionRoleFilter)) return false;
    return true;
  });

  const expRoles = Array.from(new Set(company.interviewExperiences.map((e) => e.jobRole)));
  const expYears = Array.from(new Set(company.interviewExperiences.map((e) => String(e.hiringYear))));
  const expRounds = Array.from(new Set(company.interviewExperiences.flatMap((e) => e.rounds)));

  const filteredExperiences = company.interviewExperiences.filter((exp) => {
    if (expRoleFilter !== 'all' && exp.jobRole !== expRoleFilter) return false;
    if (expYearFilter !== 'all' && String(exp.hiringYear) !== expYearFilter) return false;
    if (expRoundFilter !== 'all' && !exp.rounds.includes(expRoundFilter)) return false;
    return true;
  });

  const roadmapSteps =
    company.roadmapTemplates[roadmapSkill] ??
    company.roadmapTemplates[DifficultyLevel.BEGINNER] ??
    [];

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/companies"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to All Companies</span>
        </Link>
        <div className="flex flex-wrap gap-3 text-sm font-semibold text-[var(--primary)]">
          <a href="#questions">{coding ? 'Coding problems' : 'Practice questions'} ({filteredQuestions.length})</a>
          <a href="#mock-tests" className={prep === 'mock-tests' ? 'underline underline-offset-4' : ''}>Mock tests ({company.mockTests.length})</a>
          <Link href={'/ai-interview?' + new URLSearchParams({ company: company.name, role: activeRoadmapRole })}>Mock interview ↗</Link>
        </div>
      </div>

      {/* Main Content + Right-Side Preparation Progress */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          {/* 1. Company Overview */}
          <Card>
            <CardHeader>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex min-w-0 items-start gap-3 sm:gap-4">
                  <CompanyBadge
                    name={company.name}
                    brandColor={company.brandColor}
                    logoUrl={company.logoUrl}
                    size="lg"
                    className="max-sm:h-12 max-sm:w-20 max-sm:p-2"
                    priority
                  />
                  <div className="min-w-0 [overflow-wrap:anywhere]">
                    <div className="flex flex-wrap items-center gap-2">
                      <h1 className="text-xl font-bold tracking-tight sm:text-3xl">
                        {company.name} Preparation
                      </h1>
                      <Badge variant="outline">{company.industry}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                      {company.category} · Difficulty:{' '}
                      <span className="font-semibold text-[var(--foreground)]">
                        {DIFFICULTY_LABELS[company.difficulty]}
                      </span>{' '}
                      · Updated{' '}
                      {new Date(company.lastVerifiedAt ?? company.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {company.websiteUrl ? (
                  <a
                    href={company.websiteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0"
                  >
                    <Button variant="outline" size="sm">
                      <span>Official Careers</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </a>
                ) : null}
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <p className="text-sm leading-relaxed text-[var(--foreground)]">
                {company.overview}
              </p>

              {company.hiringRoles.length ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-[var(--muted-foreground)]">
                    Common Hiring Roles:
                  </span>
                  {company.hiringRoles.map((role) => (
                    <Badge key={role} variant="default">
                      {role}
                    </Badge>
                  ))}
                </div>
              ) : null}

              <div className="grid grid-cols-1 gap-3 rounded-xl border border-[var(--border)] bg-[var(--background)]/50 p-3.5 text-xs sm:grid-cols-2">
                {company.companyTypes?.length || company.companyType ? (
                  <div className="space-y-1">
                    <p className="font-semibold text-[var(--muted-foreground)]">Company Type</p>
                    <div className="flex flex-wrap gap-1.5">
                      {(company.companyTypes?.length ? company.companyTypes : [company.companyType!]).map((t) => (
                        <Badge key={t} variant="outline" className="text-[10px]">
                          {t}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ) : null}

                {company.businessModels?.length ? (
                  <div className="space-y-1">
                    <p className="font-semibold text-[var(--muted-foreground)]">Business Model</p>
                    <div className="flex flex-wrap gap-1.5">
                      {company.businessModels.map((bm) => (
                        <Badge key={bm} variant="outline" className="text-[10px]">
                          {bm}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ) : null}

                {company.industries?.length ? (
                  <div className="space-y-1">
                    <p className="font-semibold text-[var(--muted-foreground)]">Industries</p>
                    <div className="flex flex-wrap gap-1.5">
                      {company.industries.map((ind) => (
                        <Badge key={ind} variant="outline" className="text-[10px]">
                          {ind}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ) : null}

                {company.hiringTypes?.length ? (
                  <div className="space-y-1">
                    <p className="font-semibold text-[var(--muted-foreground)]">Hiring &amp; Prep Focus</p>
                    <div className="flex flex-wrap gap-1.5">
                      {company.hiringTypes.map((ht) => (
                        <Badge key={ht} variant="outline" className="text-[10px]">
                          {ht}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ) : null}

                {company.aliases?.length ? (
                  <div className="space-y-1 sm:col-span-2">
                    <p className="font-semibold text-[var(--muted-foreground)]">Also Known As</p>
                    <p className="text-[var(--foreground)]">{company.aliases.join(', ')}</p>
                  </div>
                ) : null}
              </div>
            </CardContent>
          </Card>

          {/* 2. Configurable Placement Process Timeline */}
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-lg">Placement Selection Process</CardTitle>
                <Badge variant="outline">Drive-Configurable Timeline</Badge>
              </div>
              <p className="text-xs text-[var(--muted-foreground)]">
                Selection stages vary by hiring drive and campus/off-campus track. Each stage is explicitly labeled as Official, Reported, or Estimated.
              </p>
            </CardHeader>
            <CardContent>
              {company.selectionProcess.length > 0 ? (
                <ol className="space-y-3">
                  {company.selectionProcess.map((stage) => (
                    <li
                      key={`${stage.step}-${stage.title}`}
                      className="flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--background)]/50 p-3.5"
                    >
                      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--primary)] text-xs font-bold text-white">
                        {stage.step}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-sm font-semibold">{stage.title}</h3>
                          <Badge variant={CONFIDENCE_VARIANT[stage.label]}>
                            {stage.label}
                          </Badge>
                        </div>
                        <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                          {stage.description}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-xs text-[var(--muted-foreground)]">
                  Verified step-by-step placement process stages are not published for {company.name} yet.
                </p>
              )}
            </CardContent>
          </Card>

          {/* 3. Company Exam Pattern Table */}
          {company.examPatterns ? (
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="text-lg">
                    Exam Pattern · {company.examPatterns.driveName}
                  </CardTitle>
                  <Badge variant={CONFIDENCE_VARIANT[company.examPatterns.label]}>
                    {company.examPatterns.label}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
                  <table className="w-full min-w-[560px] text-left text-xs">
                    <thead className="bg-[var(--muted)] text-[var(--muted-foreground)]">
                      <tr>
                        <th className="px-3.5 py-2.5 font-semibold">Section</th>
                        <th className="px-3.5 py-2.5 font-semibold">Questions</th>
                        <th className="px-3.5 py-2.5 font-semibold">Duration</th>
                        <th className="px-3.5 py-2.5 font-semibold">Type</th>
                        <th className="px-3.5 py-2.5 font-semibold">Marks</th>
                        <th className="px-3.5 py-2.5 font-semibold">Negative</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]">
                      {company.examPatterns.sections.map((sec) => (
                        <tr key={sec.sectionName}>
                          <td className="px-3.5 py-2.5 font-medium">{sec.sectionName}</td>
                          <td className="px-3.5 py-2.5">{sec.numQuestions}</td>
                          <td className="px-3.5 py-2.5">{sec.durationMinutes} min</td>
                          <td className="px-3.5 py-2.5">{sec.questionType}</td>
                          <td className="px-3.5 py-2.5">{sec.marks}</td>
                          <td className="px-3.5 py-2.5">
                            {sec.negativeMarking > 0 ? `-${sec.negativeMarking}` : 'None'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-wrap items-start gap-2 rounded-lg border border-blue-200 bg-blue-50/50 p-3 text-xs text-[var(--muted-foreground)] dark:border-blue-900 dark:bg-blue-950/30">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
                  <div>
                    <p>{company.examPatterns.verificationNote}</p>
                    <p className="mt-1">
                      Last verified: <span className="font-semibold">{company.examPatterns.lastVerifiedAt}</span> ·{' '}
                      <a
                        href={company.examPatterns.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="font-semibold text-[var(--primary)] hover:underline"
                      >
                        Reference Source ↗
                      </a>
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : null}

          {/* 4. Preparation Modules (6 Modules, collapsible on mobile) */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Preparation Modules</CardTitle>
              <p className="text-xs text-[var(--muted-foreground)]">
                Structured topic coverage across Aptitude, Reasoning, Verbal, Coding, Technical, and HR rounds.
              </p>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {company.modules.map((mod) => {
                const isOpen = expandedModuleKey === mod.key;
                return (
                  <div
                    key={mod.key}
                    className="rounded-xl border border-[var(--border)] bg-[var(--background)]/50 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold">{mod.title}</h3>
                        <p className="mt-0.5 text-[11px] text-[var(--muted-foreground)]">
                          {mod.solvedQuestions}/{mod.availableQuestions} solved · {mod.completionPercent}%
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setExpandedModuleKey(isOpen ? null : mod.key)}
                        aria-label={`Toggle ${mod.title} topics`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] md:hidden"
                      >
                        {isOpen ? (
                          <ChevronUp className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>

                    <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--muted)]">
                      <div
                        className="h-full rounded-full bg-[var(--primary)]"
                        style={{ width: `${mod.completionPercent}%` }}
                      />
                    </div>

                    <div className={`mt-3 space-y-3 ${isOpen ? 'block' : 'hidden md:block'}`}>
                      <div className="flex flex-wrap gap-1">
                        {mod.topics.map((t) => (
                          <Badge key={t} variant="outline" className="text-[10px]">
                            {t}
                          </Badge>
                        ))}
                      </div>
                      <Link href={`/practice?category=${mod.practiceCategorySlug}&companies=${slug}`} className="block">
                        <Button size="sm" variant="outline" className="w-full justify-between">
                          <span>Start Practicing</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* 5. Previous Year & Company Questions */}
          <Card id="questions" className="scroll-mt-20">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-lg">Company-Specific Questions</CardTitle>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    Practice for {company.name} using the filters below.
                  </p>
                </div>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={coding} onChange={e => {setCoding(e.target.checked); setLimit(20);}} />Coding only</label>
                <Badge variant="outline">{filteredQuestions.length} Questions</Badge>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                <select
                  aria-label="Filter company questions by topic"
                  value={questionTopicFilter}
                  onChange={(e) => { setQuestionTopicFilter(e.target.value); setLimit(20); }}
                  className="h-9 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 text-xs"
                >
                  <option value="all">All Topics</option>
                  {uniqueTopics.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter company questions by difficulty"
                  value={questionDiffFilter}
                  onChange={(e) => { setQuestionDiffFilter(e.target.value); setLimit(20); }}
                  className="h-9 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 text-xs"
                >
                  <option value="all">All Difficulties</option>
                  <option value="BEGINNER">Easy</option>
                  <option value="INTERMEDIATE">Medium</option>
                  <option value="ADVANCED">Hard</option>
                </select>

                <select
                  aria-label="Filter company questions by skill or tag"
                  value={questionRoleFilter}
                  onChange={(e) => { setQuestionRoleFilter(e.target.value); setLimit(20); }}
                  className="h-9 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 text-xs"
                >
                  <option value="all">All Tags / Skills</option>
                  {uniqueQuestionRoles.map((tag) => (
                    <option key={tag} value={tag}>
                      {tag}
                    </option>
                  ))}
                </select>
              </div>
            </CardHeader>

            <CardContent className="space-y-2.5">
              {filteredQuestions.length === 0 ? (
                <p className="py-4 text-center text-xs text-[var(--muted-foreground)]">
                  No matching questions for the selected filters.
                </p>
              ) : (
                filteredQuestions.slice(0, limit).map((q) => (
                  <Link prefetch={false}
                    key={q.id}
                    href={`/practice/${q.slug}`}
                    className="flex flex-col gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)]/50 p-3.5 transition hover:border-[var(--primary)] sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold">{q.title}</span>
                        <Badge variant="outline" className="text-[10px]">
                          Verified Practice
                        </Badge>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--muted-foreground)]">
                        <span>{q.topicName}</span>
                        <span>·</span>
                        <span>{DIFFICULTY_LABELS[q.difficulty]}</span>
                        <span>·</span>
                        <span>{FORMAT_LABELS[q.format]}</span>
                        <span>·</span>
                        <span>{q.solveCount.toLocaleString()} {q.solveCount === 1 ? 'solve' : 'solves'}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {q.userStatus === 'SOLVED' ? (
                        <Badge variant="success">Solved</Badge>
                      ) : (
                        <Badge variant="outline">Unsolved</Badge>
                      )}
                      <ArrowRight className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
                    </div>
                  </Link>
                ))
              )}
              {filteredQuestions.length > limit && <Button variant="outline" className="w-full" onClick={() => setLimit(n => n + 20)}>Show more questions</Button>}
            </CardContent>
          </Card>

          {/* 6. Company Mock Tests */}
          <Card id="mock-tests" className="scroll-mt-20">
            <CardHeader>
              <CardTitle className="text-lg">{company.name} Mock Tests</CardTitle>
              <p className="text-xs text-[var(--muted-foreground)]">
                Server-controlled timer, automatic answer saving, and automatic submission when time expires.
              </p>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {company.mockTests.length === 0 ? (
                <p className="col-span-full text-xs text-[var(--muted-foreground)]">
                  No published tests for {company.name} yet. <Link className="underline" href="/mock-tests">Browse general mock tests</Link>
                </p>
              ) : (
                company.mockTests.map((mt) => (
                  <div
                    key={mt.id}
                    className="flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--background)]/50 p-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-bold">{mt.title}</h3>
                        <Badge variant="outline">{DIFFICULTY_LABELS[mt.difficulty]}</Badge>
                      </div>
                      <p className="text-xs text-[var(--muted-foreground)]">
                        {mt.description}
                      </p>
                      <div className="flex flex-wrap gap-3 text-xs text-[var(--muted-foreground)]">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          {mt.durationMinutes} mins
                        </span>
                        <span>{mt.totalQuestions} Qs</span>
                        <span className="inline-flex items-center gap-1">
                          <Award className="h-3.5 w-3.5" aria-hidden="true" />
                          {mt.totalMarks} marks
                        </span>
                      </div>
                      {mt.sections.length ? (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {mt.sections.map((s) => (
                            <Badge key={s.name} variant="default" className="text-[10px]">
                              {s.name} ({s.questions})
                            </Badge>
                          ))}
                        </div>
                      ) : null}
                      {mt.previousScore !== null ? (
                        <p className="text-xs font-semibold text-[var(--success)]">
                          Last Score: {mt.previousScore}/{mt.previousMaxScore ?? mt.totalMarks}
                        </p>
                      ) : null}
                    </div>

                    <Link href={`/mock-tests/${mt.slug}`} className="mt-4 block">
                      <Button size="sm" className="w-full">
                        Start Test →
                      </Button>
                    </Link>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* 7. Candidate-Submitted Interview Experiences */}
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-lg">Interview Experiences</CardTitle>
                <Badge variant="warning">Candidate-Submitted · Non-Official</Badge>
              </div>
              <p className="text-xs text-[var(--muted-foreground)]">
                Shared by candidates for reference only; does not represent official {company.name} policy.
              </p>

              {company.interviewExperiences.length > 0 ? (
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <select
                    aria-label="Filter experiences by role"
                    value={expRoleFilter}
                    onChange={(e) => setExpRoleFilter(e.target.value)}
                    className="h-9 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 text-xs"
                  >
                    <option value="all">All Roles</option>
                    {expRoles.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Filter experiences by year"
                    value={expYearFilter}
                    onChange={(e) => setExpYearFilter(e.target.value)}
                    className="h-9 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 text-xs"
                  >
                    <option value="all">All Years</option>
                    {expYears.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Filter experiences by round"
                    value={expRoundFilter}
                    onChange={(e) => setExpRoundFilter(e.target.value)}
                    className="h-9 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 text-xs"
                  >
                    <option value="all">All Rounds</option>
                    {expRounds.map((rnd) => (
                      <option key={rnd} value={rnd}>
                        {rnd}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}
            </CardHeader>

            <CardContent className="space-y-3">
              {filteredExperiences.length === 0 ? (
                <p className="text-xs text-[var(--muted-foreground)]">
                  No candidate interview experiences recorded for these filters yet.
                </p>
              ) : (
                filteredExperiences.map((exp) => (
                  <div
                    key={exp.id}
                    className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--background)]/50 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold">{exp.jobRole}</span>
                        <Badge variant="outline" className="gap-1">
                          <Calendar className="h-3 w-3" aria-hidden="true" />
                          {exp.hiringYear}
                        </Badge>
                      </div>
                      <Badge variant="outline">Difficulty: {exp.difficultyRating}</Badge>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {exp.rounds.map((r) => (
                        <Badge key={r} variant="default" className="text-[10px]">
                          {r}
                        </Badge>
                      ))}
                    </div>

                    <p className="text-xs leading-relaxed text-[var(--foreground)]">
                      {exp.summary}
                    </p>

                    <p className="text-[11px] text-[var(--muted-foreground)]">
                      Submitted by {exp.candidateLabel}
                    </p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* 8. Configurable Preparation Roadmap */}
          <Card>
            <CardHeader>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <MapPin className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
                    <span>Your Preparation Roadmap</span>
                  </CardTitle>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    Tailored dynamically for {company.name} · {activeRoadmapRole}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {company.hiringRoles.length > 0 ? (
                    <select
                      aria-label="Select target role for roadmap"
                      value={activeRoadmapRole}
                      onChange={(e) => setRoadmapRole(e.target.value)}
                      className="h-9 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 text-xs"
                    >
                      {company.hiringRoles.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  ) : null}

                  <Tabs
                    value={roadmapSkill}
                    onValueChange={(v) => setRoadmapSkill(v as DifficultyLevel)}
                    defaultValue={DifficultyLevel.BEGINNER}
                  >
                    <TabsList>
                      <TabsTrigger value={DifficultyLevel.BEGINNER}>Beginner</TabsTrigger>
                      <TabsTrigger value={DifficultyLevel.INTERMEDIATE}>Intermediate</TabsTrigger>
                      <TabsTrigger value={DifficultyLevel.ADVANCED}>Advanced</TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-3">
              {roadmapSteps.map((step) => (
                <div
                  key={`${step.phase}-${step.title}`}
                  className="flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--background)]/50 p-3.5"
                >
                  <Badge className="shrink-0">{step.phase}</Badge>
                  <div>
                    <h3 className="text-sm font-semibold">{step.title}</h3>
                    <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                      {step.focus}
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Right-Side Preparation Progress Panel */}
        <aside className="lg:col-span-4">
          <div className="sticky top-20 space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <ShieldCheck className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
                    <span>Preparation Progress</span>
                  </CardTitle>
                  <Badge>{company.preparationProgress.overallPercent}%</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-lg border border-[var(--border)] bg-[var(--background)]/60 p-3">
                    <p className="text-[11px] text-[var(--muted-foreground)]">
                      Questions Solved
                    </p>
                    <p className="mt-0.5 text-lg font-bold">
                      {company.preparationProgress.questionsSolved}/{company.questionsCount}
                    </p>
                  </div>
                  <div className="rounded-lg border border-[var(--border)] bg-[var(--background)]/60 p-3">
                    <p className="text-[11px] text-[var(--muted-foreground)]">
                      Mocks Completed
                    </p>
                    <p className="mt-0.5 text-lg font-bold">
                      {company.preparationProgress.mockTestsCompleted}
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <ProgressRow
                    label="Aptitude"
                    percent={company.preparationProgress.aptitudePercent}
                  />
                  <ProgressRow
                    label="Logical Reasoning"
                    percent={company.preparationProgress.reasoningPercent}
                  />
                  <ProgressRow
                    label="Verbal Ability"
                    percent={company.preparationProgress.verbalPercent}
                  />
                  <ProgressRow
                    label="Coding"
                    percent={company.preparationProgress.codingPercent}
                  />
                  <ProgressRow
                    label="Technical Interview"
                    percent={company.preparationProgress.technicalPercent}
                  />
                </div>

                <Link
                  href={
                    company.preparationProgress.nextRecommendedSlug
                      ? `/practice/${company.preparationProgress.nextRecommendedSlug}`
                      : `/practice?companies=${slug}`
                  }
                  className="block pt-1"
                >
                  <Button className="w-full">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>Continue Preparation</span>
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </aside>
      </div>
    </div>
  );
}
