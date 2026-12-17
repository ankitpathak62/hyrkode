'use client';

import {
  ADMIN_QUESTION_TYPES,
  ContentType,
  DifficultyLevel,
  QUESTION_ADDITIONAL_TAGS,
  QUESTION_SOURCE_TYPE_LABELS,
  QuestionFormat,
  QuestionSourceTypeSchema,
  VerificationStatus,
  type AdminCodeTestCaseInput,
  type AdminQuestionDetailDto,
  type AdminTopicItemDto,
  type CompanyCardItem,
} from '@hyrkode/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Check,
  ChevronDown,
  Eye,
  Plus,
  Save,
  Search,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AdminToastBanner } from '@/components/admin/admin-shell';
import {
  QuestionPreviewModal,
  type PreviewQuestionData,
} from '@/components/admin/question-preview-modal';
import { CompanyBadge } from '@/components/companies/company-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, Textarea } from '@/components/ui/input';
import { apiFetch } from '@/lib/api-client';
import { cn } from '@/lib/utils';

const SUPPORTED_CODING_LANGUAGES = [
  { key: 'python', label: 'Python' },
  { key: 'cpp', label: 'C++' },
  { key: 'java', label: 'Java' },
  { key: 'javascript', label: 'JavaScript' },
  { key: 'typescript', label: 'TypeScript' },
  { key: 'c', label: 'C' },
  { key: 'csharp', label: 'C#' },
  { key: 'go', label: 'Go' },
  { key: 'php', label: 'PHP' },
  { key: 'rust', label: 'Rust' },
] as const;

function slugifyTitle(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120);
}

export function QuestionEditor({
  initialQuestion,
}: {
  initialQuestion?: AdminQuestionDetailDto | null;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const isEdit = Boolean(initialQuestion?.id);

  // A. Basic Info
  const [title, setTitle] = useState(initialQuestion?.title ?? '');
  const [slug, setSlug] = useState(initialQuestion?.slug ?? '');
  const [slugTouched, setSlugTouched] = useState(Boolean(initialQuestion?.slug));
  const [statement, setStatement] = useState(initialQuestion?.statement ?? '');
  const [shortPreview, setShortPreview] = useState(initialQuestion?.shortPreview ?? '');
  const [format, setFormat] = useState<QuestionFormat>(
    initialQuestion?.format ?? QuestionFormat.MCQ,
  );
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(
    initialQuestion?.difficulty ?? DifficultyLevel.INTERMEDIATE,
  );
  const [categorySlug, setCategorySlug] = useState(
    initialQuestion?.categorySlug ?? 'cs-fundamentals',
  );
  const [questionLanguage, setQuestionLanguage] = useState(
    initialQuestion?.questionLanguage ?? 'Multi-Language',
  );
  const [timeEstimateSec, setTimeEstimateSec] = useState(
    String(initialQuestion?.timeEstimateSec ?? 300),
  );
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>(
    initialQuestion?.verificationStatus ?? VerificationStatus.DRAFT,
  );

  // B. Company & C. Topic & D. Tags
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>(
    initialQuestion?.companies.map((c) => c.slug) ?? [],
  );
  const [selectedTopicIds, setSelectedTopicIds] = useState<string[]>(
    initialQuestion?.topics.map((t) => t.id) ?? [],
  );
  const [tags, setTags] = useState<string[]>(initialQuestion?.tags ?? []);
  const [customTagInput, setCustomTagInput] = useState('');

  const [companyDropdownOpen, setCompanyDropdownOpen] = useState(false);
  const [companySearch, setCompanySearch] = useState('');
  const companyBoxRef = useRef<HTMLDivElement>(null);

  const [topicDropdownOpen, setTopicDropdownOpen] = useState(false);
  const [topicSearch, setTopicSearch] = useState('');
  const topicBoxRef = useRef<HTMLDivElement>(null);

  // E. Type-Specific Fields
  const [options, setOptions] = useState<Array<{ id: string; text: string }>>(
    initialQuestion?.options?.length
      ? initialQuestion.options
      : [
          { id: 'A', text: '' },
          { id: 'B', text: '' },
          { id: 'C', text: '' },
          { id: 'D', text: '' },
        ],
  );
  const [singleCorrectAnswer, setSingleCorrectAnswer] = useState<string>(() => {
    if (
      initialQuestion?.format === QuestionFormat.MSQ ||
      initialQuestion?.format === QuestionFormat.FILL_BLANK
    ) {
      return 'A';
    }
    return initialQuestion?.correctAnswer ? String(initialQuestion.correctAnswer) : 'A';
  });
  const [msqCorrectAnswers, setMsqCorrectAnswers] = useState<string[]>(() => {
    if (initialQuestion?.format !== QuestionFormat.MSQ) return ['A'];
    if (Array.isArray(initialQuestion.correctAnswer)) {
      return initialQuestion.correctAnswer.map(String);
    }
    return String(initialQuestion.correctAnswer ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  });
  const [trueFalseAnswer, setTrueFalseAnswer] = useState<'True' | 'False'>(() =>
    String(initialQuestion?.correctAnswer ?? 'True').toLowerCase() === 'false'
      ? 'False'
      : 'True',
  );
  const [fillPrimaryAnswer, setFillPrimaryAnswer] = useState(() => {
    if (initialQuestion?.format !== QuestionFormat.FILL_BLANK) return '';
    const raw = initialQuestion.correctAnswer;
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
      return String((raw as { primary?: unknown }).primary ?? '');
    }
    return raw ? String(raw) : '';
  });
  const [fillAltAnswers, setFillAltAnswers] = useState(() => {
    if (initialQuestion?.format !== QuestionFormat.FILL_BLANK) return '';
    const raw = initialQuestion.correctAnswer;
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
      return ((raw as { alternatives?: string[] }).alternatives ?? []).join(', ');
    }
    return '';
  });

  const [explanation, setExplanation] = useState(initialQuestion?.explanation ?? '');
  const [imageUrl, setImageUrl] = useState(initialQuestion?.imageUrl ?? '');
  const [codeSnippet, setCodeSnippet] = useState(initialQuestion?.codeSnippet ?? '');

  // Coding Fields
  const [inputFormat, setInputFormat] = useState(initialQuestion?.inputFormat ?? '');
  const [outputFormat, setOutputFormat] = useState(initialQuestion?.outputFormat ?? '');
  const [constraintsText, setConstraintsText] = useState(initialQuestion?.constraintsText ?? '');
  const [functionSignature, setFunctionSignature] = useState(
    initialQuestion?.functionSignature ?? '',
  );
  const [timeLimitMs, setTimeLimitMs] = useState(String(initialQuestion?.timeLimitMs ?? 2000));
  const [memoryLimitMb, setMemoryLimitMb] = useState(String(initialQuestion?.memoryLimitMb ?? 256));
  const [executionMode, setExecutionMode] = useState<'STDIN_STDOUT' | 'FUNCTION_HARNESS'>(
    (initialQuestion?.executionMode as 'STDIN_STDOUT' | 'FUNCTION_HARNESS') ?? 'STDIN_STDOUT',
  );
  const [starterCode, setStarterCode] = useState<Record<string, string>>(
    initialQuestion?.starterCode ?? {
      python: 'def solve():\n    pass\n',
      javascript: 'function solve() {\n  \n}\n',
      cpp: '#include <bits/stdc++.h>\nusing namespace std;\nint main() {\n    return 0;\n}\n',
      java: 'class Solution {\n    public static void main(String[] args) {\n    }\n}\n',
    },
  );
  const [activeStarterLang, setActiveStarterLang] = useState<string>('python');
  const [testCases, setTestCases] = useState<AdminCodeTestCaseInput[]>(
    initialQuestion?.testCases?.length
      ? initialQuestion.testCases
      : [
          {
            input: '',
            expectedOutput: '',
            isSample: true,
            isHidden: false,
            weight: 1,
            comparisonMode: 'TRIM',
            explanation: '',
          },
        ],
  );

  // SQL Fields
  const [sqlDialect, setSqlDialect] = useState(initialQuestion?.sqlDialect ?? 'PostgreSQL');
  const [sqlSchema, setSqlSchema] = useState(initialQuestion?.sqlSchema ?? '');
  const [sqlSampleTables, setSqlSampleTables] = useState(() =>
    initialQuestion?.sqlSampleTables
      ? JSON.stringify(initialQuestion.sqlSampleTables, null, 2)
      : '',
  );

  // F. Source & Attribution
  const [sourceType, setSourceType] = useState<string>(
    initialQuestion?.sourceType ?? 'ADMIN_CREATED',
  );
  const [sourceName, setSourceName] = useState(initialQuestion?.sourceName ?? '');
  const [sourceUrl, setSourceUrl] = useState(initialQuestion?.sourceUrl ?? '');
  const [attributionText, setAttributionText] = useState(
    initialQuestion?.attributionText ?? '',
  );
  const [reviewState, setReviewState] = useState<
    'VERIFIED' | 'PENDING_VERIFICATION' | 'NEEDS_CORRECTION'
  >(
    (initialQuestion?.reviewState as 'VERIFIED' | 'PENDING_VERIFICATION' | 'NEEDS_CORRECTION') ??
      'PENDING_VERIFICATION',
  );
  const [adminNotes, setAdminNotes] = useState(initialQuestion?.adminNotes ?? '');

  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (companyBoxRef.current && !companyBoxRef.current.contains(e.target as Node)) {
        setCompanyDropdownOpen(false);
      }
      if (topicBoxRef.current && !topicBoxRef.current.contains(e.target as Node)) {
        setTopicDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const companiesQuery = useQuery({
    queryKey: ['admin-all-companies'],
    queryFn: () => apiFetch<{ data: CompanyCardItem[] }>('/companies?limit=200&sort=az'),
  });

  const topicsQuery = useQuery({
    queryKey: ['admin-all-topics'],
    queryFn: () => apiFetch<{ data: AdminTopicItemDto[] }>('/admin/topics'),
  });

  const allCompanies = useMemo(
    () => (Array.isArray(companiesQuery.data?.data) ? companiesQuery.data.data : []),
    [companiesQuery.data],
  );
  const allTopics = useMemo(
    () => (Array.isArray(topicsQuery.data?.data) ? topicsQuery.data.data : []),
    [topicsQuery.data],
  );

  useEffect(() => {
    if (!isEdit && selectedTopicIds.length === 0 && allTopics.length > 0) {
      setSelectedTopicIds([allTopics[0]!.id]);
    }
  }, [isEdit, selectedTopicIds.length, allTopics]);

  const companyBySlug = useMemo(
    () => new Map(allCompanies.map((c) => [c.slug, c])),
    [allCompanies],
  );
  const topicById = useMemo(() => new Map(allTopics.map((t) => [t.id, t])), [allTopics]);

  const filteredCompanies = useMemo(() => {
    const q = companySearch.trim().toLowerCase();
    if (!q) return allCompanies;
    return allCompanies.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.slug.toLowerCase().includes(q) ||
        (c.aliases ?? []).some((a) => a.toLowerCase().includes(q)),
    );
  }, [allCompanies, companySearch]);

  const filteredTopics = useMemo(() => {
    const q = topicSearch.trim().toLowerCase();
    if (!q) return allTopics;
    return allTopics.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        (t.parentName ?? '').toLowerCase().includes(q),
    );
  }, [allTopics, topicSearch]);

  const isChoiceFormat =
    format === QuestionFormat.MCQ ||
    format === QuestionFormat.APTITUDE ||
    format === QuestionFormat.LOGICAL_REASONING ||
    format === QuestionFormat.VERBAL_ABILITY ||
    format === QuestionFormat.OUTPUT_PREDICTION ||
    format === QuestionFormat.DEBUGGING;

  const isMsqFormat = format === QuestionFormat.MSQ;
  const isTrueFalse = format === QuestionFormat.TRUE_FALSE;
  const isFillBlank = format === QuestionFormat.FILL_BLANK;
  const isCoding = format === QuestionFormat.CODING;
  const isSql = format === QuestionFormat.SQL_QUERY;
  const needsCodeSnippet =
    format === QuestionFormat.OUTPUT_PREDICTION || format === QuestionFormat.DEBUGGING;

  const saveMutation = useMutation({
    mutationFn: ({
      targetStatus,
    }: {
      targetStatus: VerificationStatus;
    }) => {
      if (selectedTopicIds.length === 0) {
        throw new Error('Please select at least one topic tag.');
      }

      let finalOptions: Array<{ id: string; text: string }> | null = null;
      let finalCorrectAnswer: unknown = null;

      if (isChoiceFormat) {
        finalOptions = options.filter((o) => o.text.trim().length > 0);
        if (finalOptions.length < 2) {
          throw new Error('Please fill in at least two answer options.');
        }
        finalCorrectAnswer = singleCorrectAnswer;
      } else if (isMsqFormat) {
        finalOptions = options.filter((o) => o.text.trim().length > 0);
        if (finalOptions.length < 2 || msqCorrectAnswers.length === 0) {
          throw new Error('Provide at least two options and check at least one correct answer.');
        }
        finalCorrectAnswer = msqCorrectAnswers;
      } else if (isTrueFalse) {
        finalOptions = [
          { id: 'True', text: 'True' },
          { id: 'False', text: 'False' },
        ];
        finalCorrectAnswer = trueFalseAnswer;
      } else if (isFillBlank) {
        if (!fillPrimaryAnswer.trim()) {
          throw new Error('Please provide the primary correct answer.');
        }
        finalCorrectAnswer = {
          primary: fillPrimaryAnswer.trim(),
          alternatives: fillAltAnswers
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        };
      }

      let parsedSqlTables: unknown = undefined;
      if (isSql && sqlSampleTables.trim()) {
        try {
          parsedSqlTables = JSON.parse(sqlSampleTables);
        } catch {
          parsedSqlTables = sqlSampleTables;
        }
      }

      const payload = {
        title: title.trim(),
        slug: slug.trim() || undefined,
        statement: statement.trim(),
        shortPreview: shortPreview.trim() || undefined,
        format,
        difficulty,
        categorySlug,
        questionLanguage,
        timeEstimateSec: Math.max(30, Number(timeEstimateSec) || 300),
        verificationStatus: targetStatus,
        reviewState:
          targetStatus === VerificationStatus.VERIFIED ? 'VERIFIED' : reviewState,
        companySlugs: selectedCompanies,
        topicIds: selectedTopicIds,
        primaryTopicId: selectedTopicIds[0],
        tags,
        options: finalOptions,
        correctAnswer: finalCorrectAnswer,
        explanation: explanation.trim() || null,
        imageUrl: imageUrl.trim() || null,
        codeSnippet: needsCodeSnippet ? codeSnippet : null,
        inputFormat: isCoding ? inputFormat.trim() || null : null,
        outputFormat: isCoding ? outputFormat.trim() || null : null,
        constraintsText: isCoding ? constraintsText.trim() || null : null,
        functionSignature: isCoding ? functionSignature.trim() || null : null,
        timeLimitMs: Number(timeLimitMs) || 2000,
        memoryLimitMb: Number(memoryLimitMb) || 256,
        executionMode,
        starterCode: isCoding || isSql ? starterCode : null,
        testCases: isCoding || isSql ? testCases : undefined,
        sqlDialect: isSql ? sqlDialect : null,
        sqlSchema: isSql ? sqlSchema : null,
        sqlSampleTables: isSql ? parsedSqlTables : null,
        sourceType: QuestionSourceTypeSchema.parse(sourceType),
        sourceName: sourceName.trim() || null,
        sourceUrl: sourceUrl.trim() || null,
        contentType:
          sourceType === 'OFFICIAL_COMPANY'
            ? ContentType.OFFICIAL
            : sourceType === 'CANDIDATE_REPORTED'
              ? ContentType.CANDIDATE_REPORTED
              : sourceType === 'AI_GENERATED'
                ? ContentType.AI_GENERATED
                : ContentType.PRACTICE_ORIGINAL,
        attributionText: attributionText.trim() || null,
        adminNotes: adminNotes.trim() || null,
      };

      return apiFetch<{ data: AdminQuestionDetailDto }>(
        isEdit ? `/admin/questions/${initialQuestion!.id}` : '/admin/questions',
        {
          method: isEdit ? 'PUT' : 'POST',
          body: JSON.stringify(payload),
        },
      );
    },
    onSuccess: (res, vars) => {
      setToast({
        msg:
          vars.targetStatus === VerificationStatus.VERIFIED
            ? 'Question saved and published! Now live across all tagged company pages.'
            : 'Question saved cleanly as Draft.',
        type: 'success',
      });
      void queryClient.invalidateQueries({ queryKey: ['admin-questions'] });
      void queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
      if (!isEdit && res.data?.id) {
        router.push(`/admin/questions/${res.data.id}/edit`);
      }
    },
    onError: (err) => {
      setToast({
        msg: err instanceof Error ? err.message : 'Failed to save question',
        type: 'error',
      });
    },
  });

  const toggleCompany = (coSlug: string) => {
    setSelectedCompanies((prev) =>
      prev.includes(coSlug) ? prev.filter((x) => x !== coSlug) : [...prev, coSlug],
    );
  };

  const toggleTopic = (tid: string) => {
    setSelectedTopicIds((prev) =>
      prev.includes(tid) ? prev.filter((x) => x !== tid) : [...prev, tid],
    );
  };

  const toggleTag = (tag: string) => {
    setTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  };

  const previewModel: PreviewQuestionData = {
    title,
    difficulty,
    format,
    statement,
    companies: selectedCompanies.map((slugKey) => {
      const c = companyBySlug.get(slugKey);
      return {
        slug: slugKey,
        name: c?.name ?? slugKey,
        logoUrl: c?.logoUrl ?? null,
      };
    }),
    topics: selectedTopicIds.map((idKey) => {
      const t = topicById.get(idKey);
      return { id: idKey, name: t?.name ?? 'Topic' };
    }),
    options: isChoiceFormat || isMsqFormat ? options.filter((o) => o.text.trim()) : isTrueFalse ? [{ id: 'True', text: 'True' }, { id: 'False', text: 'False' }] : null,
    codeSnippet: needsCodeSnippet ? codeSnippet : null,
    inputFormat: isCoding ? inputFormat : null,
    outputFormat: isCoding ? outputFormat : null,
    constraintsText: isCoding ? constraintsText : null,
    starterCode: isCoding || isSql ? starterCode : null,
    sampleCases: testCases
      .filter((tc) => tc.isSample && !tc.isHidden)
      .map((tc) => ({
        input: tc.input,
        output: tc.expectedOutput,
        explanation: tc.explanation,
      })),
    sqlDialect: isSql ? sqlDialect : null,
    sqlSchema: isSql ? sqlSchema : null,
    explanation,
  };

  return (
    <div className="pf-editor space-y-5">
      <nav className="pf-jump" aria-label="Question sections">
        {[
          ['basics', 'Basics'], ['companies', 'Companies (' + selectedCompanies.length + ')'],
          ['topics', 'Topics (' + selectedTopicIds.length + ')'], ['content', 'Question content'], ['source', 'Source'],
        ].map(([id, name], i) => <a href={'#editor-' + id} key={id}><b>{i + 1}</b>{name}</a>)}
      </nav>
      <AdminToastBanner
        message={toast?.msg ?? null}
        type={toast?.type}
        onClose={() => setToast(null)}
      />

      {/* Basic information */}
      <Card id="editor-basics" className="pf-editor-card">
        <CardHeader>
          <CardTitle className="text-base">A. Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="sm:col-span-2">
            <Label htmlFor="q-title">Question Title</Label>
            <Input
              id="q-title"
              value={title}
              onChange={(e) => {
                const v = e.target.value;
                setTitle(v);
                if (!slugTouched) setSlug(slugifyTitle(v));
              }}
              placeholder="e.g., Two Sum"
            />
          </div>

          <div>
            <Label htmlFor="q-slug">Question Slug</Label>
            <Input
              id="q-slug"
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value.toLowerCase());
              }}
              placeholder="two-sum"
            />
          </div>

          <div>
            <Label htmlFor="q-format">Question Type (All 14 Types)</Label>
            <select
              id="q-format"
              value={format}
              onChange={(e) => {
                const next = e.target.value as QuestionFormat;
                setFormat(next);
                if (!isEdit) {
                  const found = ADMIN_QUESTION_TYPES.find((t) => t.value === next);
                  if (found) setCategorySlug(found.defaultCategory);
                }
              }}
              className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 text-xs font-medium"
            >
              {ADMIN_QUESTION_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label htmlFor="q-difficulty">Difficulty Level</Label>
            <select
              id="q-difficulty"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
              className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 text-xs font-medium"
            >
              <option value={DifficultyLevel.BEGINNER}>Easy</option>
              <option value={DifficultyLevel.INTERMEDIATE}>Medium</option>
              <option value={DifficultyLevel.ADVANCED}>Hard</option>
            </select>
          </div>

          <div>
            <Label htmlFor="q-cat">Practice Category</Label>
            <select
              id="q-cat"
              value={categorySlug}
              onChange={(e) => setCategorySlug(e.target.value)}
              className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 text-xs font-medium"
            >
              <option value="dsa">Data Structures &amp; Algorithms</option>
              <option value="programming">Programming</option>
              <option value="database-sql">Database &amp; SQL</option>
              <option value="cs-fundamentals">CS Fundamentals</option>
              <option value="system-design">System Design</option>
              <option value="technical-interview">Technical Interview</option>
              <option value="aptitude">Aptitude</option>
              <option value="logical-reasoning">Logical Reasoning</option>
              <option value="verbal-ability">Verbal Ability</option>
            </select>
          </div>

          <div>
            <Label htmlFor="q-lang">Question Language</Label>
            <Input
              id="q-lang"
              value={questionLanguage}
              onChange={(e) => setQuestionLanguage(e.target.value)}
              placeholder="Multi-Language / English / SQL"
            />
          </div>

          <div>
            <Label htmlFor="q-time">Estimated Time (seconds)</Label>
            <Input
              id="q-time"
              type="number"
              min={30}
              value={timeEstimateSec}
              onChange={(e) => setTimeEstimateSec(e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="q-status">Publication Status</Label>
            <select
              id="q-status"
              value={verificationStatus}
              onChange={(e) => setVerificationStatus(e.target.value as VerificationStatus)}
              className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 text-xs font-medium"
            >
              <option value={VerificationStatus.DRAFT}>Draft (Admin Only)</option>
              <option value={VerificationStatus.PENDING_REVIEW}>Pending Review</option>
              <option value={VerificationStatus.VERIFIED}>Published (Live on Platform)</option>
            </select>
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <Label htmlFor="q-statement">Question Description / Problem Statement</Label>
            <Textarea
              id="q-statement"
              rows={5}
              value={statement}
              onChange={(e) => setStatement(e.target.value)}
              placeholder="Write the full question prompt cleanly..."
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <Label htmlFor="q-preview-txt">Short Summary Preview (Optional)</Label>
            <Input
              id="q-preview-txt"
              value={shortPreview}
              onChange={(e) => setShortPreview(e.target.value)}
              placeholder="Short 1-line summary shown in practice lists..."
            />
          </div>
        </CardContent>
      </Card>

      {/* B. Multi-Company Tagging */}
      <Card id="editor-companies" className="pf-editor-card">
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="text-base">
              Company tagging
            </CardTitle>
            <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
              Select the companies where students can find this question.
            </p>
          </div>
          <Link href="/admin/companies" className="text-xs font-semibold text-[var(--primary)] hover:underline">
            + Manage Companies
          </Link>
        </CardHeader>
        <CardContent className="space-y-3">
          {selectedCompanies.length > 0 ? (
            <div aria-label="Selected companies" className="flex flex-wrap gap-2">
              {selectedCompanies.map((coSlug) => {
                const company = companyBySlug.get(coSlug);
                return (
                  <button
                    key={coSlug}
                    type="button"
                    onClick={() => toggleCompany(coSlug)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--primary)]/30 bg-[var(--secondary)] px-2.5 py-1 text-xs font-medium text-[var(--primary)] transition hover:bg-[var(--primary)] hover:text-white cursor-pointer"
                  >
                    <CompanyBadge
                      name={company?.name ?? coSlug}
                      logoUrl={company?.logoUrl}
                      brandColor={company?.brandColor}
                      size="xs"
                      className="h-5 w-8 px-1"
                    />
                    <span>{company?.name ?? coSlug}</span>
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-[var(--muted-foreground)]">
              No companies selected yet. Search below to tag one or multiple companies.
            </p>
          )}

          <div ref={companyBoxRef} className="relative max-w-xl">
            <button
              type="button"
              onClick={() => setCompanyDropdownOpen((v) => !v)}
              className="flex h-10 w-full items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 text-xs font-medium cursor-pointer"
            >
              <span>
                Select Companies ({selectedCompanies.length} of {allCompanies.length} selected)
              </span>
              <ChevronDown className="h-4 w-4 text-[var(--muted-foreground)]" aria-hidden="true" />
            </button>

            {companyDropdownOpen ? (
              <div className="absolute left-0 right-0 top-11 z-40 rounded-xl border border-[var(--border)] bg-[var(--card)] p-2 shadow-lg">
                <div className="relative mb-2">
                  <Search
                    className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted-foreground)]"
                    aria-hidden="true"
                  />
                  <Input
                    value={companySearch}
                    onChange={(e) => setCompanySearch(e.target.value)}
                    placeholder="Search companies (e.g. Google, Amazon, TCS, Deloitte)..."
                    className="h-8 pl-8 text-xs"
                  />
                </div>
                <div className="max-h-64 space-y-0.5 overflow-y-auto">
                  {filteredCompanies.length === 0 ? (
                    <p className="p-2 text-center text-xs text-[var(--muted-foreground)]">
                      No matching companies found.
                    </p>
                  ) : (
                    filteredCompanies.map((c) => {
                      const active = selectedCompanies.includes(c.slug);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => toggleCompany(c.slug)}
                          className={cn(
                            'flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition cursor-pointer',
                            active ? 'bg-[var(--secondary)] font-semibold text-[var(--primary)]' : 'hover:bg-[var(--muted)]',
                          )}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <CompanyBadge
                              name={c.name}
                              logoUrl={c.logoUrl}
                              brandColor={c.brandColor}
                              size="xs"
                            />
                            <span className="truncate">{c.name}</span>
                            <span className="truncate text-[10px] text-[var(--muted-foreground)]">
                              ({c.industry})
                            </span>
                          </span>
                          {active ? <Check className="h-4 w-4 shrink-0" aria-hidden="true" /> : null}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </CardContent>
      </Card>

      {/* C. Multi-Topic Tagging & D. Additional Tags */}
      <Card id="editor-topics" className="pf-editor-card">
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="text-base">Topics &amp; tags</CardTitle>
            <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
              Assign one or more database topics and discovery tags.
            </p>
          </div>
          <Link href="/admin/topics" className="text-xs font-semibold text-[var(--primary)] hover:underline">
            + Manage Topics
          </Link>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2.5">
            {selectedTopicIds.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {selectedTopicIds.map((tid) => {
                  const topic = topicById.get(tid);
                  return (
                    <button
                      key={tid}
                      type="button"
                      onClick={() => toggleTopic(tid)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--muted)] px-3 py-1 text-xs font-medium hover:bg-red-50 hover:text-red-700 cursor-pointer"
                    >
                      <span>{topic?.name ?? tid}</span>
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            ) : null}

            <div ref={topicBoxRef} className="relative max-w-xl">
              <button
                type="button"
                onClick={() => setTopicDropdownOpen((v) => !v)}
                className="flex h-10 w-full items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 text-xs font-medium cursor-pointer"
              >
                <span>Select Topics ({selectedTopicIds.length} selected)</span>
                <ChevronDown className="h-4 w-4 text-[var(--muted-foreground)]" aria-hidden="true" />
              </button>

              {topicDropdownOpen ? (
                <div className="absolute left-0 right-0 top-11 z-40 rounded-xl border border-[var(--border)] bg-[var(--card)] p-2 shadow-lg">
                  <Input
                    value={topicSearch}
                    onChange={(e) => setTopicSearch(e.target.value)}
                    placeholder="Search topics (Arrays, Dynamic Programming, SQL...)"
                    className="mb-2 h-8 text-xs"
                  />
                  <div className="max-h-60 space-y-0.5 overflow-y-auto">
                    {filteredTopics.map((t) => {
                      const active = selectedTopicIds.includes(t.id);
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => toggleTopic(t.id)}
                          className={cn(
                            'flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs cursor-pointer',
                            active ? 'bg-[var(--secondary)] font-semibold text-[var(--primary)]' : 'hover:bg-[var(--muted)]',
                          )}
                        >
                          <span>
                            {t.parentName ? `${t.parentName} › ` : ''}
                            {t.name}{' '}
                            <span className="text-[10px] text-[var(--muted-foreground)]">
                              ({t.category})
                            </span>
                          </span>
                          {active ? <Check className="h-4 w-4" aria-hidden="true" /> : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          <div className="space-y-2 border-t border-[var(--border)] pt-4">
            <Label>Additional Discovery Tags</Label>
            <div className="flex flex-wrap gap-1.5">
              {QUESTION_ADDITIONAL_TAGS.map((tag) => {
                const active = tags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={cn(
                      'rounded-full border px-3 py-1 text-xs transition cursor-pointer',
                      active
                        ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                        : 'border-[var(--border)] bg-[var(--background)] hover:bg-[var(--muted)]',
                    )}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
            <div className="flex max-w-md gap-2 pt-1">
              <Input
                value={customTagInput}
                onChange={(e) => setCustomTagInput(e.target.value)}
                placeholder="Add custom tag..."
                className="h-9 text-xs"
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  const v = customTagInput.trim();
                  if (v && !tags.includes(v)) setTags((p) => [...p, v]);
                  setCustomTagInput('');
                }}
              >
                Add
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* E. Question-Type-Specific Fields */}
      <Card id="editor-content" className="pf-editor-card">
        <CardHeader>
          <CardTitle className="text-base">
            Question content (
            {ADMIN_QUESTION_TYPES.find((t) => t.value === format)?.label ?? format})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {needsCodeSnippet ? (
            <div>
              <Label htmlFor="q-snippet">Code Snippet ({questionLanguage})</Label>
              <Textarea
                id="q-snippet"
                rows={6}
                value={codeSnippet}
                onChange={(e) => setCodeSnippet(e.target.value)}
                placeholder="Paste code snippet for output prediction or debugging..."
                className="font-mono text-xs"
              />
            </div>
          ) : null}

          {isChoiceFormat || isMsqFormat ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Answer Options {isMsqFormat ? '(Check all correct answers)' : '(Select one correct answer)'}</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setOptions((prev) => [
                      ...prev,
                      { id: String.fromCharCode(65 + prev.length), text: '' },
                    ])
                  }
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Option</span>
                </Button>
              </div>
              {options.map((opt, idx) => (
                <div key={opt.id} className="flex items-center gap-2">
                  {isMsqFormat ? (
                    <input
                      type="checkbox"
                      aria-label={`Mark option ${opt.id} correct`}
                      checked={msqCorrectAnswers.includes(opt.id)}
                      onChange={() =>
                        setMsqCorrectAnswers((prev) =>
                          prev.includes(opt.id)
                            ? prev.filter((x) => x !== opt.id)
                            : [...prev, opt.id],
                        )
                      }
                      className="h-4 w-4 accent-[var(--primary)]"
                    />
                  ) : (
                    <input
                      type="radio"
                      name="single-correct"
                      aria-label={`Mark option ${opt.id} correct`}
                      checked={singleCorrectAnswer === opt.id}
                      onChange={() => setSingleCorrectAnswer(opt.id)}
                      className="h-4 w-4 accent-[var(--primary)]"
                    />
                  )}
                  <span className="w-6 text-center text-xs font-bold">{opt.id}.</span>
                  <Input
                    value={opt.text}
                    onChange={(e) => {
                      const val = e.target.value;
                      setOptions((prev) =>
                        prev.map((o, i) => (i === idx ? { ...o, text: val } : o)),
                      );
                    }}
                    placeholder={`Option ${opt.id} text`}
                  />
                  {options.length > 2 ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => setOptions((prev) => prev.filter((_, i) => i !== idx))}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
                    </Button>
                  ) : null}
                </div>
              ))}
              <div>
                <Label htmlFor="q-img">Optional Question Diagram / Image URL</Label>
                <Input
                  id="q-img"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://..."
                />
              </div>
            </div>
          ) : null}

          {isTrueFalse ? (
            <div className="space-y-2">
              <Label>Correct Answer</Label>
              <div className="flex gap-3">
                {(['True', 'False'] as const).map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setTrueFalseAnswer(val)}
                    className={cn(
                      'rounded-lg border px-4 py-2 text-xs font-semibold cursor-pointer',
                      trueFalseAnswer === val
                        ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                        : 'border-[var(--border)] bg-[var(--card)]',
                    )}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {isFillBlank ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="fill-primary">Primary Correct Answer</Label>
                <Input
                  id="fill-primary"
                  value={fillPrimaryAnswer}
                  onChange={(e) => setFillPrimaryAnswer(e.target.value)}
                  placeholder="Exact expected fill-in value"
                />
              </div>
              <div>
                <Label htmlFor="fill-alt">Alternative Accepted Answers (comma-separated)</Label>
                <Input
                  id="fill-alt"
                  value={fillAltAnswers}
                  onChange={(e) => setFillAltAnswers(e.target.value)}
                  placeholder="e.g. O(n log n), n log n"
                />
              </div>
            </div>
          ) : null}

          {isCoding ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <Label htmlFor="c-in">Input Format</Label>
                  <Textarea
                    id="c-in"
                    rows={2}
                    value={inputFormat}
                    onChange={(e) => setInputFormat(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="c-out">Output Format</Label>
                  <Textarea
                    id="c-out"
                    rows={2}
                    value={outputFormat}
                    onChange={(e) => setOutputFormat(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="c-cons">Constraints</Label>
                  <Input
                    id="c-cons"
                    value={constraintsText}
                    onChange={(e) => setConstraintsText(e.target.value)}
                    placeholder="1 <= nums.length <= 10^5"
                    className="font-mono text-xs"
                  />
                </div>
                <div>
                  <Label htmlFor="c-sig">Function Signature</Label>
                  <Input
                    id="c-sig"
                    value={functionSignature}
                    onChange={(e) => setFunctionSignature(e.target.value)}
                    placeholder="def twoSum(nums: List[int], target: int) -> List[int]"
                    className="font-mono text-xs"
                  />
                </div>
                <div>
                  <Label htmlFor="c-tlim">Time Limit (ms)</Label>
                  <Input
                    id="c-tlim"
                    type="number"
                    value={timeLimitMs}
                    onChange={(e) => setTimeLimitMs(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="c-mlim">Memory Limit (MB)</Label>
                  <Input
                    id="c-mlim"
                    type="number"
                    value={memoryLimitMb}
                    onChange={(e) => setMemoryLimitMb(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="c-mode">Execution Mode</Label>
                  <select
                    id="c-mode"
                    value={executionMode}
                    onChange={(e) =>
                      setExecutionMode(e.target.value as 'STDIN_STDOUT' | 'FUNCTION_HARNESS')
                    }
                    className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 text-xs"
                  >
                    <option value="STDIN_STDOUT">Standard I/O (STDIN / STDOUT)</option>
                    <option value="FUNCTION_HARNESS">LeetCode-Style Function Harness</option>
                  </select>
                </div>
              </div>

              {/* Starter Code Per Language */}
              <div className="space-y-2 rounded-xl border border-[var(--border)] p-3">
                <Label>Starter Code Templates (Multi-Language)</Label>
                <div className="flex flex-wrap gap-1.5">
                  {SUPPORTED_CODING_LANGUAGES.map((lang) => (
                    <button
                      key={lang.key}
                      type="button"
                      onClick={() => setActiveStarterLang(lang.key)}
                      className={cn(
                        'rounded-lg border px-2.5 py-1 text-xs font-medium cursor-pointer',
                        activeStarterLang === lang.key
                          ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                          : 'border-[var(--border)] bg-[var(--background)]',
                      )}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>
                <Textarea
                  rows={6}
                  value={starterCode[activeStarterLang] ?? ''}
                  onChange={(e) =>
                    setStarterCode((prev) => ({
                      ...prev,
                      [activeStarterLang]: e.target.value,
                    }))
                  }
                  placeholder={`Starter code for ${activeStarterLang}...`}
                  className="font-mono text-xs"
                />
              </div>
            </div>
          ) : null}

          {isSql ? (
            <div className="space-y-3">
              <div className="max-w-xs">
                <Label htmlFor="sql-dialect">SQL Dialect</Label>
                <select
                  id="sql-dialect"
                  value={sqlDialect}
                  onChange={(e) => setSqlDialect(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 text-xs"
                >
                  <option value="PostgreSQL">PostgreSQL</option>
                  <option value="MySQL">MySQL</option>
                  <option value="SQLite">SQLite</option>
                </select>
              </div>
              <div>
                <Label htmlFor="sql-schema">Database Schema (DDL)</Label>
                <Textarea
                  id="sql-schema"
                  rows={4}
                  value={sqlSchema}
                  onChange={(e) => setSqlSchema(e.target.value)}
                  placeholder="CREATE TABLE employees (id INT PRIMARY KEY, salary INT);"
                  className="font-mono text-xs"
                />
              </div>
              <div>
                <Label htmlFor="sql-tables">Sample Tables (JSON / Markdown)</Label>
                <Textarea
                  id="sql-tables"
                  rows={3}
                  value={sqlSampleTables}
                  onChange={(e) => setSqlSampleTables(e.target.value)}
                  className="font-mono text-xs"
                />
              </div>
            </div>
          ) : null}

          {isCoding || isSql ? (
            <div className="space-y-3 rounded-xl border border-[var(--border)] p-3">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Test Cases (Public Sample &amp; Hidden Evaluation Cases)</Label>
                  <p className="text-[11px] text-[var(--muted-foreground)]">
                    Hidden test cases are evaluated server-side and never exposed in public API responses.
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setTestCases((prev) => [
                      ...prev,
                      {
                        input: '',
                        expectedOutput: '',
                        isSample: false,
                        isHidden: true,
                        weight: 1,
                        comparisonMode: 'TRIM',
                        explanation: '',
                      },
                    ])
                  }
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Test Case</span>
                </Button>
              </div>

              {testCases.map((tc, idx) => (
                <div
                  key={idx}
                  className="space-y-2 rounded-lg border border-[var(--border)] bg-[var(--background)]/50 p-3 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold">Case #{idx + 1}</span>
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="flex cursor-pointer items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={tc.isSample && !tc.isHidden}
                          onChange={(e) =>
                            setTestCases((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? {
                                      ...item,
                                      isSample: e.target.checked,
                                      isHidden: !e.target.checked,
                                    }
                                  : item,
                              ),
                            )
                          }
                          className="h-3.5 w-3.5 accent-[var(--primary)]"
                        />
                        <span>Public Sample Case</span>
                      </label>

                      <label className="flex cursor-pointer items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={tc.isHidden}
                          onChange={(e) =>
                            setTestCases((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? {
                                      ...item,
                                      isHidden: e.target.checked,
                                      isSample: e.target.checked ? false : item.isSample,
                                    }
                                  : item,
                              ),
                            )
                          }
                          className="h-3.5 w-3.5 accent-[var(--primary)]"
                        />
                        <span>Hidden Case</span>
                      </label>

                      <span className="flex items-center gap-1">
                        <span>Weight:</span>
                        <input
                          type="number"
                          min={1}
                          max={100}
                          value={tc.weight ?? 1}
                          onChange={(e) =>
                            setTestCases((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? { ...item, weight: Math.max(1, Number(e.target.value) || 1) }
                                  : item,
                              ),
                            )
                          }
                          className="h-7 w-14 rounded border border-[var(--border)] bg-[var(--card)] px-1.5 text-xs"
                        />
                      </span>

                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          setTestCases((prev) => prev.filter((_, i) => i !== idx))
                        }
                      >
                        <Trash2 className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <div>
                      <Label>Custom Input / STDIN</Label>
                      <Textarea
                        rows={2}
                        value={tc.input}
                        onChange={(e) =>
                          setTestCases((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, input: e.target.value } : item,
                            ),
                          )
                        }
                        className="font-mono text-xs"
                      />
                    </div>
                    <div>
                      <Label>Expected Output</Label>
                      <Textarea
                        rows={2}
                        value={tc.expectedOutput}
                        onChange={(e) =>
                          setTestCases((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, expectedOutput: e.target.value } : item,
                            ),
                          )
                        }
                        className="font-mono text-xs"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          <div>
            <Label htmlFor="q-expl">Explanation / Editorial Solution</Label>
            <Textarea
              id="q-expl"
              rows={4}
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="Explain time complexity, key insight, or step-by-step reasoning..."
            />
          </div>
        </CardContent>
      </Card>

      {/* F. Source & Verification */}
      <Card id="editor-source" className="pf-editor-card">
        <CardHeader>
          <CardTitle className="text-base">Source, attribution &amp; verification</CardTitle>
          <p className="text-sm text-[var(--muted-foreground)]">Publish only original or permitted material. Include required public credits below and keep evidence of permission in internal notes. Use a draft while checking rights.</p>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <Label htmlFor="q-src-type">Source Type</Label>
            <select
              id="q-src-type"
              value={sourceType}
              onChange={(e) => setSourceType(e.target.value)}
              className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 text-xs"
            >
              {Object.entries(QUESTION_SOURCE_TYPE_LABELS).map(([k, lbl]) => (
                <option key={k} value={k}>
                  {lbl}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label htmlFor="q-src-name">Source Name</Label>
            <Input
              id="q-src-name"
              value={sourceName}
              onChange={(e) => setSourceName(e.target.value)}
              placeholder="Hyrkode Editorial Team / OER"
            />
          </div>

          <div>
            <Label htmlFor="q-src-url">Source URL (Optional)</Label>
            <Input
              id="q-src-url"
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder="https://..."
            />
          </div>

          <div>
            <Label htmlFor="q-rev-state">Verification Status</Label>
            <select
              id="q-rev-state"
              value={reviewState}
              onChange={(e) =>
                setReviewState(
                  e.target.value as 'VERIFIED' | 'PENDING_VERIFICATION' | 'NEEDS_CORRECTION',
                )
              }
              className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 text-xs"
            >
              <option value="VERIFIED">Verified</option>
              <option value="PENDING_VERIFICATION">Pending Verification</option>
              <option value="NEEDS_CORRECTION">Needs Correction</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <Label htmlFor="q-attr">Attribution / License Information</Label>
            <Input
              id="q-attr"
              value={attributionText}
              onChange={(e) => setAttributionText(e.target.value)}
              placeholder="Original problem authored for educational placement prep"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <Label htmlFor="q-notes">Internal Admin Notes (Not visible to students)</Label>
            <Textarea
              id="q-notes"
              rows={2}
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Sticky Save / Preview / Publish Footer */}
      <div className="pf-editor-actions sticky bottom-3 z-20 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border)] bg-[var(--card)]/95 p-3 shadow-lg backdrop-blur">
        <Button type="button" variant="outline" size="sm" onClick={() => setPreviewOpen(true)}>
          <Eye className="h-4 w-4" aria-hidden="true" />
          <span>Preview Student View</span>
        </Button>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={saveMutation.isPending}
            onClick={() =>
              saveMutation.mutate({ targetStatus: VerificationStatus.DRAFT })
            }
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>Save Draft</span>
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={saveMutation.isPending}
            onClick={() =>
              saveMutation.mutate({ targetStatus: VerificationStatus.VERIFIED })
            }
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>{saveMutation.isPending ? 'Saving...' : 'Publish Question'}</span>
          </Button>
        </div>
      </div>

      <QuestionPreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        question={previewModel}
      />
    </div>
  );
}
