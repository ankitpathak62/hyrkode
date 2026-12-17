'use client';

import type { AdminQuestionDetailDto, AdminQuestionListItemDto } from '@prepforge/shared';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Code2, Eye, FileText, ListChecks, MessageSquareText, Pencil } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { DIFFICULTY_LABELS, FORMAT_LABELS } from '@/components/practice/practice-constants';
import { apiFetch } from '@/lib/api-client';
import { QuestionPreviewModal } from './question-preview-modal';

const states = {
  VERIFIED: 'Published', DRAFT: 'Draft', PENDING_REVIEW: 'Pending', REJECTED: 'Rejected', OUTDATED: 'Outdated',
};

export function RecentQuestions({ rows }: { rows: AdminQuestionListItemDto[] }) {
  const [preview, setPreview] = useState('');
  const [expanded, setExpanded] = useState(false);
  const details = useQuery({
    queryKey: ['admin-preview', preview],
    queryFn: ({ signal }) => apiFetch<{ data: AdminQuestionDetailDto }>('/admin/questions/' + preview, { signal }),
    enabled: !!preview, retry: false, gcTime: 0,
  });
  const visible = expanded ? rows : rows.slice(0, 5);
  return <section className="pf-box pf-recent">
    <div className="pf-box-head">
      <h2>Recent Questions</h2>
      <Link className="pf-more" href="/admin/questions">View all <ArrowRight size={15} /></Link>
    </div>
    {preview && details.isError && <div className="pf-sync-error" role="alert">Couldn’t load the preview. <button onClick={() => details.refetch()}>Retry</button></div>}
    {visible.length ? <table>
      <thead><tr><th>Question</th><th>Type</th><th>Difficulty</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody>{visible.map(row => {
        const href = '/admin/questions/' + row.id + '/edit';
        const Icon = row.format === 'CODING' ? Code2 : row.format === 'INTERVIEW' ? MessageSquareText :
          row.format === 'MCQ' ? ListChecks : FileText;
        return <tr key={row.id}>
          <td><Link className="pf-question-title" href={href} title={row.title}>
            <i className={'pf-kind-' + row.format}><Icon size={16} /></i><span>{row.title}</span>
          </Link></td>
          <td>{FORMAT_LABELS[row.format] ?? row.format}</td>
          <td><span className={'pf-level pf-' + row.difficulty}>{DIFFICULTY_LABELS[row.difficulty]}</span></td>
          <td><span className={'pf-status pf-' + row.verificationStatus}>{states[row.verificationStatus]}</span></td>
          <td><div className="pf-row-actions">
            <button type="button" title="Preview question" aria-label={'Preview ' + row.title}
              onClick={() => setPreview(row.id)} disabled={preview === row.id && details.isFetching}>
              <Eye size={16} />
            </button>
            <Link href={href} aria-label={'Edit ' + row.title} title="Edit question"><Pencil size={15} /></Link>
          </div></td>
        </tr>;
      })}</tbody>
    </table> : <p className="pf-empty">New questions will appear here.</p>}
    {rows.length > 5 && <button className="pf-show-recent" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
      {expanded ? 'Show fewer questions' : 'Show ' + (rows.length - visible.length) + ' more'}
    </button>}
    {preview && details.data && <QuestionPreviewModal open question={details.data.data} onClose={() => setPreview('')} />}
  </section>;
}
