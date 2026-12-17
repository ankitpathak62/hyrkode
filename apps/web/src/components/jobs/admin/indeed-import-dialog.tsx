'use client';

import type { ListingCompany, ListingInput } from '@prepforge/shared';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Download, FileUp } from 'lucide-react';
import { useState } from 'react';
import { apiFetch } from '@/lib/api-client';
import { Dialog, ListMessage } from '../job-controls';
import { fields, parseIndeedFile } from './indeed-import';

export function IndeedImportDialog({ done, close }: { done: (message: string) => void; close: () => void }) {
  const companies = useQuery({
    queryKey: ['job-companies'],
    queryFn: ({ signal }) => apiFetch<{ data: ListingCompany[] }>('/admin/jobs/companies', { signal }),
  });
  const [rows, setRows] = useState<ListingInput[]>([]);
  const [error, setError] = useState('');
  const [reading, setReading] = useState(false);
  const upload = useMutation({
    mutationFn: () => apiFetch<{ data: { imported: number; skipped: number } }>('/admin/jobs/import/indeed', {
      method: 'POST', body: JSON.stringify(rows),
    }),
    onSuccess: ({ data }) => done('Published ' + data.imported + ' · Skipped ' + data.skipped + ' duplicates'),
  });
  async function read(file?: File) {
    setRows([]);
    setError('');
    upload.reset();
    if (!file || !companies.data) return;
    setReading(true);
    try {
      if (file.size > 1000000) throw new Error('Choose a file smaller than 1 MB.');
      setRows(parseIndeedFile(await file.text(), companies.data.data));
    } catch (e) {
      setError(e instanceof SyntaxError ? 'Check the JSON syntax and try again.' : (e as Error).message);
    } finally {
      setReading(false);
    }
  }

  return <Dialog wide title="Import Indeed jobs" close={upload.isPending ? () => {} : close}>
    {!companies.data ? <ListMessage loading={companies.isPending} error={companies.isError} retry={() => companies.refetch()} /> :
    <div className="jm-stack">
      <p>Upload up to 100 listings you can publish. Each job needs a direct Indeed link and a published company name or slug.</p>
      <div className="flex gap-2 flex-wrap">
        {['csv', 'json'].map(format => <a key={format} className="job-btn"
          download={'indeed-jobs.' + format}
          href={'data:text/plain;charset=utf-8,' + encodeURIComponent(format === 'csv' ? fields.join(',') + '\r\n' :
            JSON.stringify([Object.fromEntries(fields.map(key => [key, '']))], null, 2))}>
          <Download />{format.toUpperCase()} template
        </a>)}
      </div>
      <p className="text-sm">Use Full-time, Internship, Part-time, Contract or Freelance and On-site, Hybrid or Remote.
        Separate skills and responsibilities with |. Salary in ₹ LPA and responsibilities are optional.</p>
      <label className="jm-upload"><FileUp />Select CSV or JSON
        <input type="file" accept=".csv,.json" disabled={reading || upload.isPending}
          onChange={event => void read(event.target.files?.[0])} />
      </label>
      {rows.length > 0 && <>
        <div className="jm-import-preview">
          {rows.map((job, i) => <p key={i}><b>{job.title}</b> · {companies.data.data.find(c => c.id === job.companyId)?.name} · {job.location}
            <a target="_blank" rel="noopener noreferrer" href={job.indeedUrl!}>View on Indeed ↗</a></p>)}
        </div>
        <p>New listings go live immediately. Duplicate links are skipped.</p>
      </>}
      {(error || upload.error) && <p className="job-error" role="alert">{error || upload.error?.message}</p>}
      <div className="job-row">
        <button className="job-btn" disabled={upload.isPending} onClick={close}>Cancel</button>
        <button className="job-btn primary" disabled={reading || !rows.length || upload.isPending} onClick={() => upload.mutate()}>
          {upload.isPending ? 'Publishing…' : 'Publish jobs' + (rows.length ? ' (' + rows.length + ')' : '')}
        </button>
      </div>
    </div>}
  </Dialog>;
}
