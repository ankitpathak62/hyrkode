'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import type { InterviewStatus } from '@hyrkode/shared';
import { apiFetch } from '@/lib/api-client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

type SourceRow = { name: string | null; total: number; missingUrl: number; missingCredit: number };

export function ReviewSettings() {
  const status = useQuery({
    queryKey: ['interview-status'],
    queryFn: () => apiFetch<{ data: InterviewStatus }>('/interview/status').then(r => r.data),
    retry: false,
  });
  const sources = useQuery({
    queryKey: ['question-sources'],
    queryFn: () => apiFetch<{ data: SourceRow[] }>('/admin/question-sources').then(r => r.data),
  });

  return <>
    <Card>
      <CardHeader><CardTitle>Interview studio</CardTitle></CardHeader>
      <CardContent className="space-y-3 text-sm">
        {status.data ? <div className="flex flex-wrap items-center gap-3">
          <strong>{status.data.configured ? 'AI key configured' : 'Guided mode only'}</strong>
          <span className="break-all">{status.data.provider} · {status.data.model}</span>
          <Link href="/ai-interview" className="font-semibold text-[var(--pf-accent)]">Open studio ↗</Link>
        </div> : status.isError ? <button onClick={() => status.refetch()}>Status unavailable · Retry</button> : 'Checking configuration…'}
        <p>Set INTERVIEW_API_KEY, INTERVIEW_MODEL and INTERVIEW_API_URL in the API environment, then restart the API. Keep the key off the web client. Configuration status does not verify provider access or quota.</p>
      </CardContent>
    </Card>
    <Card>
      <CardHeader><CardTitle>Published question sources</CardTitle></CardHeader>
      <CardContent className="space-y-4 text-sm">
        <p>Open a source to review its questions. Check reuse rights, public attribution and internal permission records before release. Move uncertain material to drafts.</p>
        {sources.isError ? <button onClick={() => sources.refetch()}>Unable to load sources · Retry</button> : !sources.data ? 'Loading…' :
          <div className="overflow-x-auto"><table className="w-full text-left text-sm">
            <thead><tr>{['Source', 'Published', 'Missing URL', 'Missing credit'].map(h => <th className="p-2" key={h}>{h}</th>)}</tr></thead>
            <tbody>{sources.data.map(s => <tr key={s.name ?? '__unnamed'} className="border-t border-[var(--border)]">
              <td className="p-2"><Link className="font-semibold text-[var(--pf-accent)] underline underline-offset-4"
                href={'/admin/questions?status=VERIFIED&source=' + encodeURIComponent(s.name ?? '__unnamed')}>{s.name || 'Unspecified'}</Link></td>
              <td className="p-2">{s.total}</td><td className="p-2">{s.missingUrl}</td><td className="p-2">{s.missingCredit}</td>
            </tr>)}</tbody>
          </table></div>}
        <p>Company badges use initials by default. Only list reviewed filenames in NEXT_PUBLIC_APPROVED_LOGOS. A successful logo download checks the file only.</p>
      </CardContent>
    </Card>
  </>;
}
