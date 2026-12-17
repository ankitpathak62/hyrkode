'use client';

import {
  indeedListingUrl, PUBLISH_STATUSES, JOB_TYPES, ListingInputSchema, WORK_MODES,
  type JobDetails, type ListingCompany, type JobReview, type ListingInput,
} from '@prepforge/shared';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { apiFetch } from '@/lib/api-client';
import { Dialog, ListMessage, Logo } from '../job-controls';
import { Meta, RoleDescription } from '../job-details';
import { salary, statusNames } from '../job-search';

export type EditorMode = { type: 'new' } | { type: 'edit' | 'preview' | 'review'; id: string };

export function JobEditor({ mode, close, done, open }: {
  mode: EditorMode; close: () => void; done: (message: string) => void; open: (next: EditorMode) => void;
}) {
  const id = mode.type === 'new' ? null : mode.id;
  const editing = mode.type === 'new' || mode.type === 'edit';
  const details = useQuery({
    queryKey: ['admin-job', id], enabled: !!id,
    queryFn: ({ signal }) => apiFetch<{ data: JobDetails }>('/admin/jobs/' + id, { signal }),
    gcTime: 0,
  });
  const companies = useQuery({
    queryKey: ['job-companies'], enabled: editing,
    queryFn: ({ signal }) => apiFetch<{ data: ListingCompany[] }>('/admin/jobs/companies', { signal }),
  });
  const review = useQuery({
    queryKey: ['admin-job-review', id], enabled: mode.type === 'review', gcTime: 0,
    refetchOnWindowFocus: false,
    queryFn: ({ signal }) => apiFetch<{ data: JobReview }>('/admin/jobs/' + id + '/review', { signal }),
  });
  const [source, setSource] = useState<'indeed' | 'internal' | null>(null);
  const [error, setError] = useState('');
  const save = useMutation({
    mutationFn: (data: ListingInput) => apiFetch(id ? '/admin/jobs/' + id : '/admin/jobs', {
      method: id ? 'PUT' : 'POST', body: JSON.stringify(data),
    }),
    onSuccess: () => done(id ? 'Job updated.' : 'Job created.'),
  });
  const job = details.data?.data;
  const external = source ? source === 'indeed' : !id || !!job?.indeedUrl;
  const link = indeedListingUrl(job?.indeedUrl);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const split = (key: string, delimiter: string) => String(data.get(key)).split(delimiter).map(v => v.trim()).filter(Boolean);
    const result = ListingInputSchema.safeParse({
      ...Object.fromEntries(data.entries()),
      skills: Array.from(new Set(split('skills', ','))),
      responsibilities: split('responsibilities', '\n'),
      minYears: Number(data.get('minYears')), maxYears: Number(data.get('maxYears')),
      minLpa: data.get('minLpa') ? Number(data.get('minLpa')) : null,
      maxLpa: data.get('maxLpa') ? Number(data.get('maxLpa')) : null,
    });
    if (!result.success) {
      const issue = result.error.issues[0];
      setError([issue?.path.join(' '), issue?.message].filter(Boolean).join(' • '));
      return;
    }
    setError('');
    save.mutate(result.data);
  }

  const title = { new: 'Create Job', edit: 'Edit Job', preview: 'Job Preview', review: 'Applications & reports' }[mode.type];
  return <Dialog title={title} wide close={close}>
    {id && !job ? <ListMessage loading={details.isPending} error={details.isError} retry={() => details.refetch()} /> :
      editing ? (!companies.data ? <ListMessage loading={companies.isPending} error={companies.isError} retry={() => companies.refetch()} /> :
        <form className="jm-form" onSubmit={submit}>
          {job?.sample && <p className="jm-span">Local sample listing. Edits will keep this job in preview mode.</p>}
          {!job?.sample && !job?.indeedUrl && <label className="jm-span">Application destination
            <select value={external ? 'indeed' : 'internal'} onChange={e => setSource(e.target.value === 'indeed' ? 'indeed' : 'internal')}>
              <option value="indeed">Indeed · Direct link</option>
              <option value="internal">PrepForge · Internal applications</option>
            </select>
          </label>}
          {external && <label className="jm-span">Indeed job URL
            <input name="indeedUrl" type="url" required maxLength={4096} defaultValue={job?.indeedUrl ?? ''}
              placeholder="https://in.indeed.com/viewjob?jk=…" />
            <small>Candidates apply on Indeed. PrepForge receives no application details.</small>
          </label>}
          <label>Job title<input required name="title" minLength={2} maxLength={120} defaultValue={job?.title} /></label>
          <label>Company<select required name="companyId" defaultValue={job?.companyId ?? ''}>
            <option disabled value="">Select company</option>
            {companies.data.data.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select></label>
          <label>Location<input required name="location" minLength={2} maxLength={100} defaultValue={job?.location} /></label>
          <label>Work mode<select name="mode" defaultValue={job?.mode}>{WORK_MODES.map(mode => <option key={mode}>{mode}</option>)}</select></label>
          <label>Job type<select name="type" defaultValue={job?.type}>{JOB_TYPES.map(type => <option key={type}>{type}</option>)}</select></label>
          <label>Status<select name="status" key={String(external)} defaultValue={external && job?.status !== 'EXPIRED' ? 'ACTIVE' : job?.status ?? 'ACTIVE'}>
            {!external && job && (job.status === 'PENDING' || job.status === 'REJECTED') &&
              <option value={job.status}>{statusNames[job.status]}</option>}
            {PUBLISH_STATUSES.map(status => <option key={status} value={status}>{statusNames[status]}</option>)}
          </select></label>
          <label>Minimum years<input required type="number" min="0" max="60" name="minYears" defaultValue={job?.minYears ?? 0} /></label>
          <label>Maximum years<input required type="number" min="0" max="60" name="maxYears" defaultValue={job?.maxYears ?? 2} /></label>
          <label>Minimum ₹ LPA<input type="number" min="0.01" step=".01" name="minLpa" defaultValue={job?.minLpa ?? ''} placeholder="Optional" /></label>
          <label>Maximum ₹ LPA<input type="number" min="0.01" step=".01" name="maxLpa" defaultValue={job?.maxLpa ?? ''} placeholder="Optional" /></label>
          <label className="jm-span">Skills (comma separated)<input required name="skills" defaultValue={job?.skills.join(', ')} /></label>
          <label className="jm-span">About the role<textarea rows={3} required minLength={10} maxLength={8000} name="description" defaultValue={job?.description} /></label>
          <label className="jm-span">Responsibilities (one per line)<textarea rows={3} name="responsibilities" defaultValue={job?.responsibilities.join('\n')} /></label>
          {(error || save.error) && <p role="alert" className="job-error jm-span">{error || save.error?.message}</p>}
          <div className="job-row jm-span">
            <button type="button" className="job-btn" onClick={close}>Cancel</button>
            <button className="job-btn primary" disabled={save.isPending}>{save.isPending ? 'Saving…' : id ? 'Save changes' : 'Create Job'}</button>
          </div>
        </form>) : job && <div className="jm-stack">
          <div className="jm-preview-head"><Logo company={job.company} /><div><h2>{job.title}</h2>{job.company.name} · {statusNames[job.status]}{job.sample && ' · Sample'}</div></div>
          {mode.type === 'preview' ? <>
            <Meta job={job} />
            <strong>{salary(job)}</strong>
            <RoleDescription job={job} />
            {link && <a href={link} className="pf-action" target="_blank" rel="noopener noreferrer">Open listing on Indeed ↗</a>}
            <div className="job-row">
              <button className="job-btn" onClick={() => open({ type: 'review', id: job.id })}>Applications &amp; reports</button>
              <button className="job-btn primary" onClick={() => open({ type: 'edit', id: job.id })}>Edit job</button>
            </div>
          </> : !review.data ? <ListMessage loading={review.isPending} error={review.isError} retry={() => review.refetch()} /> : <>
            {link && <p>Applications go directly to Indeed.</p>}
            {(!link || !!review.data.data.applications.length) && <h3>Applications ({review.data.data.applications.length})</h3>}
            {review.data.data.applications.map(item => <div key={item.email}>
              {item.username} · {item.email} · {new Date(item.createdAt).toLocaleDateString()}
            </div>)}
            <h3>Reports ({review.data.data.reports.length})</h3>
            {review.data.data.reports.map((item, i) => <div key={i}>{item.reason} · {new Date(item.createdAt).toLocaleDateString()}</div>)}
          </>}
        </div>}
  </Dialog>;
}
