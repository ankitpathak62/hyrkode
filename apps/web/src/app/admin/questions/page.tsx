'use client';

import { AdminOverview, AdminMessage } from '@/components/admin/admin-overview';

import {
  ADMIN_QUESTION_TYPES,
  DifficultyLevel,
  VerificationStatus,
  type AdminQuestionDetailDto,
  type AdminQuestionListItemDto,
  type AdminTopicItemDto,
  type CompanyCardItem,
} from '@hyrkode/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useAdminDashboard } from '@/components/admin/use-admin-dashboard';
import { useSearchParams } from 'next/navigation';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Edit3,
  Eye,
  FilePlus2,
  Globe,
  Search,
  Trash2,
} from 'lucide-react';
import { Suspense, useEffect, useState } from 'react';
import { AdminShell, AdminToastBanner } from '@/components/admin/admin-shell';
import {
  QuestionPreviewModal,
  type PreviewQuestionData,
} from '@/components/admin/question-preview-modal';
import { CompanyBadge } from '@/components/companies/company-badge';
import { DIFFICULTY_LABELS, FORMAT_LABELS } from '@/components/practice/practice-constants';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { Skeleton } from '@/components/ui/skeleton';
import { apiFetch } from '@/lib/api-client';

interface QuestionsListResponse {
  data: AdminQuestionListItemDto[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

function QuestionsManagerInner() {
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const urlStatus = searchParams.get('status') ?? 'all';
  const urlFormat = searchParams.get('format') ?? 'all';
  const source = searchParams.get('source');
  const urlCompany = searchParams.get('company') ?? 'all';
  const urlDifficulty = searchParams.get('difficulty') ?? 'all';

  const [searchInput, setSearchInput] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [companyFilter, setCompanyFilter] = useState(urlCompany);
  const [topicFilter, setTopicFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState(urlDifficulty);
  const [formatFilter, setFormatFilter] = useState(urlFormat);
  const [statusFilter, setStatusFilter] = useState(urlStatus);
  const [sort, setSort] = useState<'newest' | 'oldest' | 'most_solved' | 'difficulty'>('newest');
  const [page, setPage] = useState(1);

  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminQuestionListItemDto | null>(null);
  const [previewData, setPreviewData] = useState<PreviewQuestionData | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    setCompanyFilter(urlCompany);
    setDifficultyFilter(urlDifficulty);
    setPage(1);
  }, [urlCompany, urlDifficulty, source]);

  useEffect(() => {
    setStatusFilter(urlStatus);
    setPage(1);
  }, [urlStatus]);

  useEffect(() => {
    setFormatFilter(urlFormat);
    setPage(1);
  }, [urlFormat]);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQ(searchInput.trim());
      setPage(1);
    }, 220);
    return () => clearTimeout(t);
  }, [searchInput]);

  const companiesQuery = useQuery({
    queryKey: ['admin-filter-companies'],
    queryFn: () => apiFetch<{ data: CompanyCardItem[] }>('/companies?limit=200&sort=az'),
  });

  const topicsQuery = useQuery({
    queryKey: ['admin-topics'],
    queryFn: () => apiFetch<{ data: AdminTopicItemDto[] }>('/admin/topics'),
  });

  const params = new URLSearchParams();
  if (source) params.set('source', source);
  if (debouncedQ) params.set('q', debouncedQ);
  if (companyFilter !== 'all') params.set('company', companyFilter);
  if (topicFilter !== 'all') params.set('topic', topicFilter);
  if (difficultyFilter !== 'all') params.set('difficulty', difficultyFilter);
  if (formatFilter !== 'all') params.set('format', formatFilter);
  if (statusFilter !== 'all') params.set('status', statusFilter);
  params.set('sort', sort);
  params.set('page', String(page));
  params.set('limit', '15');

  const questionsQuery = useQuery({
    queryKey: ['admin-questions', params.toString()],
    queryFn: () => apiFetch<QuestionsListResponse>(`/admin/questions?${params.toString()}`),
  });

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ['admin-questions'] });
    void queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
  };

  const publishMutation = useMutation({
    mutationFn: ({ id, publish }: { id: string; publish: boolean }) =>
      apiFetch(`/admin/questions/${id}/publish`, {
        method: 'POST',
        body: JSON.stringify({ publish }),
      }),
    onSuccess: (_res, vars) => {
      setToast({
        msg: vars.publish ? 'Question published to students.' : 'Question moved back to Draft.',
        type: 'success',
      });
      refresh();
    },
    onError: (err) =>
      setToast({ msg: err instanceof Error ? err.message : 'Status update failed', type: 'error' }),
  });

  const duplicateMutation = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/admin/questions/${id}/duplicate`, { method: 'POST' }),
    onSuccess: () => {
      setToast({ msg: 'Question duplicated cleanly as a Draft copy.', type: 'success' });
      refresh();
    },
    onError: (err) =>
      setToast({ msg: err instanceof Error ? err.message : 'Duplicate failed', type: 'error' }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/admin/questions/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      setToast({ msg: 'Question deleted cleanly.', type: 'success' });
      setDeleteTarget(null);
      refresh();
    },
    onError: (err) =>
      setToast({ msg: err instanceof Error ? err.message : 'Delete failed', type: 'error' }),
  });

  const handlePreview = async (id: string) => {
    try {
      const res = await apiFetch<{ data: AdminQuestionDetailDto }>(`/admin/questions/${id}`);
      const q = res.data;
      setPreviewData({
        title: q.title,
        difficulty: q.difficulty,
        format: q.format,
        statement: q.statement,
        companies: q.companies,
        topics: q.topics,
        options: q.options,
        codeSnippet: q.codeSnippet,
        inputFormat: q.inputFormat,
        outputFormat: q.outputFormat,
        constraintsText: q.constraintsText,
        starterCode: q.starterCode,
        sampleCases: q.sampleCases,
        sqlDialect: q.sqlDialect,
        sqlSchema: q.sqlSchema,
        explanation: q.explanation,
      });
      setPreviewOpen(true);
    } catch (err) {
      setToast({
        msg: err instanceof Error ? err.message : 'Could not load preview',
        type: 'error',
      });
    }
  };

  const stats = useAdminDashboard().data?.data.stats;
  const rows = questionsQuery.data?.data ?? [];
  const reset = () => {
    setSearchInput(''); setDebouncedQ(''); setCompanyFilter('all'); setTopicFilter('all');
    setDifficultyFilter('all'); setFormatFilter('all'); setStatusFilter('all'); setSort('newest'); setPage(1);
    window.history.replaceState(null, '', '/admin/questions');
  };
  const meta = questionsQuery.data?.meta;

  return (
    <div className="space-y-5">
      <AdminToastBanner
        message={toast?.msg ?? null}
        type={toast?.type}
        onClose={() => setToast(null)}
      />

      <AdminOverview ready={!!stats} items={[
        ['All questions', stats?.totalQuestions, 'FileQuestion', '/admin/questions'],
        ['Published', stats?.publishedQuestions, 'CircleCheck', '/admin/questions?status=VERIFIED'],
        ['Drafts', stats?.draftQuestions, 'FileEdit', '/admin/questions?status=DRAFT'],
        ['Pending review', stats?.pendingReview, 'Clock', '/admin/questions?status=PENDING_REVIEW'],
      ]} />
      {source && <Card className="p-4 text-sm">
        Reviewing source <strong>{source === '__unnamed' ? 'Unspecified' : source}</strong> · <Link className="underline" href="/admin/settings">All sources</Link>
      </Card>}
      <Card className="space-y-3 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]"
              aria-hidden="true"
            />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              aria-label="Search questions" placeholder="Search by title, slug or ID"
              className="pl-9"
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-[var(--pf-quiet)]">{meta && meta.total + (meta.total === 1 ? ' result' : ' results')}</span>
            <Button size="sm" variant="outline" onClick={reset}>Reset filters</Button>
          </div>
        </div>

        <div className="pf-question-filters grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
          <select
            aria-label="Filter by company"
            value={companyFilter}
            onChange={(e) => {
              setCompanyFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 text-xs"
          >
            <option value="all">All Companies</option>
            {(companiesQuery.data?.data ?? []).map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by topic"
            value={topicFilter}
            onChange={(e) => {
              setTopicFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 text-xs"
          >
            <option value="all">All Topics</option>
            {(topicsQuery.data?.data ?? []).map((t) => (
              <option key={t.id} value={t.slug}>
                {t.name} ({t.questionsCount})
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by difficulty"
            value={difficultyFilter}
            onChange={(e) => {
              setDifficultyFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 text-xs"
          >
            <option value="all">All Difficulties</option>
            <option value={DifficultyLevel.BEGINNER}>Easy</option>
            <option value={DifficultyLevel.INTERMEDIATE}>Medium</option>
            <option value={DifficultyLevel.ADVANCED}>Hard</option>
          </select>

          <select
            aria-label="Filter by question type"
            value={formatFilter}
            onChange={(e) => {
              setFormatFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 text-xs"
          >
            <option value="all">All Types</option>
            {ADMIN_QUESTION_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 text-xs"
          >
            <option value="all">All Statuses</option>
            <option value={VerificationStatus.VERIFIED}>Published</option>
            <option value={VerificationStatus.DRAFT}>Draft</option>
            <option value={VerificationStatus.PENDING_REVIEW}>Pending Review</option>
          </select>

          <select
            aria-label="Sort questions"
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            className="h-9 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 text-xs"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="most_solved">Most Solved</option>
            <option value="difficulty">Difficulty</option>
          </select>
        </div>
      </Card>

      {questionsQuery.isError ? <AdminMessage error loading={false} retry={questionsQuery.refetch} /> : questionsQuery.isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-xl" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <Card className="p-8 text-center text-sm text-[var(--muted-foreground)]">
          <FilePlus2 size={26} className="mx-auto mb-3 text-[var(--pf-accent)]" />
          <h2 className="font-semibold text-[var(--pf-ink)]">{statusFilter === 'PENDING_REVIEW' ? 'No questions awaiting review' : statusFilter === 'DRAFT' ? 'No drafts found' : 'No matching questions'}</h2>
          <button className="mt-3 text-[var(--pf-accent)]" onClick={reset}>View all questions →</button>
        </Card>
      ) : (
        <>
          {/* Desktop Table */}
          <Card className="pf-question-table hidden overflow-x-auto xl:block">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--muted)]/40 text-[var(--muted-foreground)]">
                  <th className="p-3 font-semibold">Question</th>
                  <th className="p-3 font-semibold">Type</th>
                  <th className="p-3 font-semibold">Difficulty</th>
                  <th className="p-3 font-semibold">Companies</th>
                  <th className="p-3 font-semibold">Topics</th>
                  <th className="p-3 font-semibold">Status</th>
                  <th className="p-3 font-semibold">Created</th>
                  <th className="p-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((q) => (
                  <tr key={q.id} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--muted)]/20">
                    <td className="max-w-[260px] p-3">
                      <Link
                        href={`/admin/questions/${q.id}/edit`}
                        className="block font-semibold text-[var(--foreground)] hover:text-[var(--primary)]"
                      >
                        {q.title}
                      </Link>
                      <span className="text-[10px] text-[var(--muted-foreground)]">{q.slug}</span>
                    </td>
                    <td className="p-3 whitespace-nowrap">
                      <Badge variant="outline">{FORMAT_LABELS[q.format] ?? q.format}</Badge>
                    </td>
                    <td className="p-3 whitespace-nowrap">
                      <Badge
                        variant={
                          q.difficulty === 'BEGINNER'
                            ? 'success'
                            : q.difficulty === 'INTERMEDIATE'
                              ? 'warning'
                              : 'danger'
                        }
                      >
                        {DIFFICULTY_LABELS[q.difficulty]}
                      </Badge>
                    </td>
                    <td className="max-w-[220px] p-3">
                      <div className="flex flex-wrap gap-1">
                        {q.companies.length === 0 ? (
                          <span className="text-[var(--muted-foreground)]">—</span>
                        ) : (
                          q.companies.slice(0, 3).map((c) => (
                            <span
                              key={c.slug}
                              className="inline-flex items-center gap-1 rounded border border-[var(--border)] bg-[var(--background)] px-1.5 py-0.5 text-[10px]"
                            >
                              <CompanyBadge name={c.name} logoUrl={c.logoUrl} size="xs" className="h-4 w-6 px-0.5" />
                              <span>{c.name}</span>
                            </span>
                          ))
                        )}
                        {q.companies.length > 3 ? (
                          <span className="text-[10px] text-[var(--muted-foreground)]">
                            +{q.companies.length - 3}
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td className="max-w-[180px] p-3">
                      <div className="flex flex-wrap gap-1">
                        {q.topics.map((t) => (
                          <Badge key={t.id} variant="default" className="text-[10px]">
                            {t.name}
                          </Badge>
                        ))}
                      </div>
                    </td>
                    <td className="p-3 whitespace-nowrap">
                      <Badge variant={q.verificationStatus === 'VERIFIED' ? 'success' : 'warning'}>
                        {q.verificationStatus === 'VERIFIED'
                          ? 'Published'
                          : q.verificationStatus === 'DRAFT'
                            ? 'Draft'
                            : 'Review'}
                      </Badge>
                    </td>
                    <td className="p-3 whitespace-nowrap text-[var(--muted-foreground)]">
                      {new Date(q.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <Button size="sm" variant="ghost" title="Preview" onClick={() => void handlePreview(q.id)}>
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                        <Link href={`/admin/questions/${q.id}/edit`}>
                          <Button size="sm" variant="ghost" title="Edit">
                            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                        </Link>
                        <Button
                          size="sm"
                          variant="ghost"
                          title={q.verificationStatus === 'VERIFIED' ? 'Unpublish' : 'Publish'}
                          onClick={() =>
                            publishMutation.mutate({
                              id: q.id,
                              publish: q.verificationStatus !== 'VERIFIED',
                            })
                          }
                        >
                          {q.verificationStatus === 'VERIFIED' ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                          ) : (
                            <Globe className="h-3.5 w-3.5 text-[var(--primary)]" aria-hidden="true" />
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          title="Duplicate"
                          onClick={() => duplicateMutation.mutate(q.id)}
                        >
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          title="Delete"
                          onClick={() => setDeleteTarget(q)}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          {/* Mobile & Tablet Card Listing */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:hidden">
            {rows.map((q) => (
              <Card key={q.id} className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      href={`/admin/questions/${q.id}/edit`}
                      className="text-sm font-bold hover:text-[var(--primary)]"
                    >
                      {q.title}
                    </Link>
                    <p className="truncate text-[11px] text-[var(--muted-foreground)]">
                      {new Date(q.createdAt).toLocaleDateString()} · {FORMAT_LABELS[q.format] ?? q.format}
                    </p>
                  </div>
                  <Badge variant={q.verificationStatus === 'VERIFIED' ? 'success' : 'warning'}>
                    {q.verificationStatus === 'VERIFIED' ? 'Published' : q.verificationStatus === 'DRAFT' ? 'Draft' : 'Review'}
                  </Badge>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <Badge variant="outline">{DIFFICULTY_LABELS[q.difficulty]}</Badge>
                  {q.topics.map((t) => (
                    <Badge key={t.id} variant="default" className="text-[10px]">
                      {t.name}
                    </Badge>
                  ))}
                  {q.companies.map((c) => (
                    <Badge key={c.slug} variant="outline" className="text-[10px]">
                      {c.name}
                    </Badge>
                  ))}
                </div>

                <div className="flex flex-wrap gap-1.5 border-t border-[var(--border)] pt-2.5">
                  <Link href={`/admin/questions/${q.id}/edit`}>
                    <Button size="sm" variant="outline">
                      Edit
                    </Button>
                  </Link>
                  <Button size="sm" variant="outline" onClick={() => void handlePreview(q.id)}>
                    Preview
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      publishMutation.mutate({
                        id: q.id,
                        publish: q.verificationStatus !== 'VERIFIED',
                      })
                    }
                  >
                    {q.verificationStatus === 'VERIFIED' ? 'Unpublish' : 'Publish'}
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => duplicateMutation.mutate(q.id)}>
                    Duplicate
                  </Button>
                  <Button size="sm" variant="outline" aria-label="Delete" onClick={() => setDeleteTarget(q)}>
                    <Trash2 className="h-3.5 w-3.5 text-red-600" aria-hidden="true" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          {meta ? (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs">
              <p className="text-[var(--muted-foreground)]">
                Page {meta.page} of {meta.totalPages} ({meta.total} total questions)
              </p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={meta.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Previous</span>
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={meta.page >= meta.totalPages}
                  onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          ) : null}
        </>
      )}

      <QuestionPreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        question={previewData}
      />

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Question"
        description="This permanently removes the question and its company/topic links."
      >
        <div className="space-y-4 text-xs">
          <p>
            Are you sure you want to delete{' '}
            <span className="font-bold">{deleteTarget?.title}</span>?
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={() => {
                if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
              }}
            >
              {deleteMutation.isPending ? 'Deleting...' : 'Confirm Delete'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default function AdminQuestionsPage() {
  return (
    <AdminShell
      title="Question Bank"
      subtitle="Search, edit and publish practice questions."
      actions={<>
        <Link className="pf-action" href="/admin/import">Import Questions</Link>
        <Link className="pf-action pf-primary" href="/admin/questions/new"><FilePlus2 size={17} />Add New Question</Link>
      </>}
    >
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
        <QuestionsManagerInner />
      </Suspense>
    </AdminShell>
  );
}
