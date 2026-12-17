'use client';

import {
  ArrowLeft, Bell, BriefcaseBusiness, Building2, ChevronDown, ChevronUp, CircleHelp,
  ClipboardCheck, ClipboardList, Code2, FolderTree, History, House, Menu, Network, Search,
  Settings, Trophy, Wallet, X,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ThemeToggle } from '@/components/theme-toggle';
import { useAuth } from '@/hooks/use-auth';
import { Dialog, type JobParams } from '../job-controls';
import { indeedSearch } from '../job-search';

export type AdminView = 'all' | 'internal' | 'indeed' | 'pending' | 'active' | 'expired' | 'reported' | 'applications';
export const viewNames = {
  all: 'All Jobs', internal: 'Internal Jobs', indeed: 'Indeed Jobs', pending: 'Pending Approval',
  active: 'Active Jobs', expired: 'Expired Jobs', reported: 'Reported Jobs', applications: 'Applications',
};

export function JobsNavigation({ state, view, show, pending, reported, local, providers, children }: {
  state: JobParams; view: AdminView; show: (view: AdminView) => void; pending: number; reported: number;
  local: boolean; providers: () => void; children: ReactNode;
}) {
  const { user } = useAuth();
  const [drawer, setDrawer] = useState(false);
  const [expanded, setExpanded] = useState(true);
  const [popover, setPopover] = useState<'help' | 'notifications' | 'account' | null>(null);
  const search = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function keyboard(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        search.current?.focus();
      }
      if (e.key === 'Escape') { setDrawer(false); setPopover(null); }
    }
    window.addEventListener('keydown', keyboard);
    return () => window.removeEventListener('keydown', keyboard);
  }, []);

  function navigate(next: AdminView) {
    setPopover(null);
    setDrawer(false);
    show(next);
  }
  const name = local ? 'Admin' : user?.username ?? 'Account';
  const role = local ? 'Local preview' : user?.role.replaceAll('_', ' ').toLowerCase() ?? 'Sign in';

  return <main className={'job-ui jm' + (drawer ? ' drawer-open' : '')}>
    <header className="jm-header">
      <button className="jm-menu" onClick={() => setDrawer(!drawer)} aria-label="Toggle admin navigation" aria-expanded={drawer}>
        {drawer ? <X /> : <Menu />}
      </button>
      <Link href="/admin" className="jm-brand"><span><Code2 size={19} /></span>PrepForge <small>Admin Panel</small></Link>
      <form className="jm-global" role="search" onSubmit={e => {
        e.preventDefault();
        const q = search.current?.value.trim() ?? '';
        state.refine({ q, view: null, status: null, source: null });
        search.current?.blur();
      }}>
        <Search size={21} />
        <input ref={search} type="search" placeholder="Search jobs, companies, skills or job IDs" aria-label="Search all jobs" maxLength={120} />
        <kbd>Ctrl + K</kbd>
      </form>
      <div className="jm-tools">
        <button aria-label="Job notifications" onClick={() => setPopover('notifications')}>
          <Bell />{pending + reported > 0 && <i />}
        </button>
        <button aria-label="Jobs help" onClick={() => setPopover('help')}><CircleHelp /></button>
        <button className="jm-profile" onClick={() => setPopover('account')} aria-label="Admin account">
          <b>{name[0]?.toUpperCase()}</b><span>{name}<small>{role}</small></span><ChevronDown size={17} />
        </button>
      </div>
    </header>
    {drawer && <button className="jm-scrim" aria-label="Close admin navigation" onClick={() => setDrawer(false)} />}
    <aside className="jm-sidebar">
      <nav aria-label="Jobs administration">
        <Link href="/admin"><House />Dashboard</Link>
        <Link href="/admin/companies"><Building2 />Companies</Link>
        <Link href="/admin/questions"><ClipboardList />Questions</Link>
        <Link href="/admin/topics"><FolderTree />Topics</Link>
        <button onClick={() => setExpanded(!expanded)} aria-expanded={expanded} className="jm-current">
          <BriefcaseBusiness />Jobs{expanded ? <ChevronUp /> : <ChevronDown />}
        </button>
        {expanded && <div className="jm-subnav">
          {(['all', 'pending', 'active', 'expired', 'reported'] as const).map(key => {
            const count = key === 'pending' ? pending : key === 'reported' ? reported : 0;
            return <button key={key} aria-current={view === key ? 'page' : undefined} onClick={() => navigate(key)}>
              {viewNames[key]}{count > 0 && <small>{count}</small>}
            </button>;
          })}
        </div>}
        <button onClick={() => navigate('applications')} aria-current={view === 'applications' ? 'page' : undefined}><ClipboardList />Applications</button>
        <Link href="/admin/assessments"><ClipboardCheck />Assessments</Link>
        <button onClick={() => { setDrawer(false); providers(); }}><Network />Job Providers</button>
        <Link href="/admin/logs"><History />Activity Logs</Link>
        <Link href="/admin/wallet"><Wallet />Reward Wallet</Link>
        <Link href="/admin/leaderboard"><Trophy />Leaderboard</Link>
        <button onClick={() => { setDrawer(false); setPopover('notifications'); }}><Bell />Notifications</button>
        <Link href="/admin/settings"><Settings />Settings</Link>
      </nav>
      <footer><Link href="/jobs"><ArrowLeft size={18} />Back to Platform</Link></footer>
    </aside>
    <section className="jm-body">{children}</section>
    {popover === 'notifications' && <Dialog title="Job notifications" close={() => setPopover(null)}>
      <div className="jm-stack">
        <button className="job-btn" onClick={() => navigate('pending')}>Pending approval ({pending})</button>
        <button className="job-btn" onClick={() => navigate('reported')}>Reported jobs ({reported})</button>
      </div>
    </Dialog>}
    {popover === 'help' && <Dialog title="Managing jobs" close={() => setPopover(null)}>
      <p>Create an internal listing for an existing company. Choose Active to publish it or Pending to review it first.</p>
      <p>Use the eye icon to preview a job and review applications or reports. Select rows to update their status together.</p>
      <p>Sample listings are for local preview. They do not accept applications.</p>
    </Dialog>}
    {popover === 'account' && <Dialog title={name} close={() => setPopover(null)}>
      <p>{local ? 'Local development mode is using password-free admin access.' : role}</p>
      <div className="job-row"><Link className="job-btn" href="/admin/settings">Settings</Link><ThemeToggle /></div>
    </Dialog>}
  </main>;
}

export function ProviderDialog({ close, importing }: { close: () => void; importing: boolean }) {
  return <Dialog title={importing ? 'Import from Indeed' : 'Job Providers'} close={close}>
    {!importing && <><h3>PrepForge</h3><p>Internal postings, approvals and applications are managed here.</p></>}
    <h3>Indeed · External search only</h3>
    <p>Import is unavailable. This workspace has no authorized Indeed feed. You can open Indeed to search for vacancies.</p>
    <a className="job-btn primary" target="_blank" rel="noopener noreferrer" href={indeedSearch()}>Open Indeed search ↗</a>
  </Dialog>;
}
