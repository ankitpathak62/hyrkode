'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import {
  AlertTriangle, ArrowLeft, ArrowUpRight, BarChart3, BriefcaseBusiness, Building2,
  CheckCircle2, ChevronDown, ClipboardList, Clock, Code2, FileCheck2, FileEdit, FilePlus2,
  FileUp, FolderTree, History, LayoutDashboard, Menu, PanelLeftClose, PanelLeftOpen, Plus,
  Settings, ShieldAlert, Tag, Trophy, Wallet, X,
} from 'lucide-react';
import { Suspense, useRef, useState, type ReactNode } from 'react';
import { ThemeToggle } from '@/components/theme-toggle';
import { cn } from '@/lib/utils';
import { AdminSearch, type AdminDestination } from './admin-search';
import { useAdminDashboard } from './use-admin-dashboard';
import './admin-shell.css';
import './admin-pages.css';

type AdminGroup = {
  title: string;
  items: AdminDestination[];
};

const ADMIN_NAV_GROUPS: AdminGroup[] = [
  {
    title: 'Workspace',
    items: [
      { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
      { href: '/admin/jobs', label: 'Jobs', icon: BriefcaseBusiness },
    ],
  },
  {
    title: 'Question Bank',
    items: [
      { href: '/admin/questions', label: 'All Questions', icon: ClipboardList },
      { href: '/admin/questions/new', label: 'Add New Question', icon: FilePlus2 },
      { href: '/admin/questions?status=DRAFT', label: 'Draft Questions', icon: FileEdit },
      { href: '/admin/questions?status=VERIFIED', label: 'Published Questions', icon: FileCheck2 },
      { href: '/admin/questions?status=PENDING_REVIEW', label: 'Pending Review', icon: Clock },
      { href: '/admin/import', label: 'Import Questions', icon: FileUp },
    ],
  },
  {
    title: 'Content',
    items: [
      { href: '/admin/companies', label: 'Companies', icon: Building2 },
      { href: '/admin/topics', label: 'Topics & Hierarchy', icon: FolderTree },
      { href: '/admin/tags', label: 'Tags', icon: Tag },
    ],
  },
  {
    title: 'Platform',
    items: [
      { href: '/admin/assessments', label: 'Mock Tests & Sections', icon: BarChart3 },
      { href: '/admin/logs', label: 'Activity Logs', icon: History },
      { href: '/admin/wallet', label: 'Reward Wallet', icon: Wallet },
      { href: '/admin/leaderboard', label: 'Leaderboard', icon: Trophy },
      { href: '/admin/settings', label: 'Settings & Security', icon: Settings },
    ],
  },
];

const destinations = ADMIN_NAV_GROUPS.flatMap(group => group.items);

function SidebarLinks({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname();
  const status = useSearchParams().get('status');
  const current = pathname?.endsWith('/edit') ? '/admin/questions' : pathname === '/admin/questions' && status && status !== 'all'
    ? pathname + '?status=' + status : pathname;

  return (
    <nav className="pf-nav" aria-label="Admin sidebar navigation">
      {ADMIN_NAV_GROUPS.map(group => (
        <div key={group.title}>
          <p>{group.title}</p>
          {group.items.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} onClick={onNavigate}
              title={label} aria-label={label} aria-current={current === href ? 'page' : undefined}>
              <Icon aria-hidden="true" /><span>{label}</span>
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
}

function Sidebar({ close }: { close?: () => void }) {
  const jobs = usePathname() === '/admin/jobs';
  return <>
    <div className="pf-brand-row">
      <Link href="/admin" className="pf-brand" aria-label="Hyrkode Admin" onClick={close}>
        <span><Code2 size={21} /></span><strong>Hyrkode</strong><small>Admin</small>
      </Link>
      {close && <button className="pf-icon-btn" aria-label="Close navigation menu" onClick={close}><X size={20} /></button>}
    </div>
    <Suspense>
      <SidebarLinks onNavigate={() => close?.()} />
    </Suspense>
    <footer>
      <Link href={jobs ? '/jobs' : '/companies'} aria-label="Student View" title="Student View">
        <ArrowLeft size={17} /><span>Student View</span><ArrowUpRight size={16} />
      </Link>
    </footer>
  </>;
}

export function AdminShell({ title, subtitle, actions, children }: {
  title: string; subtitle?: string; actions?: ReactNode; children: ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  const local = useAdminDashboard().data?.data.config.devBypassActive;
  const showAdd = path === '/admin';

  return (
    <div className={cn('pf-admin', collapsed && 'is-compact')}>
      <aside className="pf-sidebar"><Sidebar /></aside>
      <dialog className="pf-mobile-drawer" ref={menu} aria-label="Admin navigation"
        onClick={event => { if (event.target === menu.current) menu.current.close(); }}>
        <div className="pf-sidebar"><Sidebar close={() => menu.current?.close()} /></div>
      </dialog>
      <div className="pf-workspace">
        <header className="pf-topbar">
          <button className="pf-icon-btn pf-collapse" onClick={() => setCollapsed(value => !value)}
            aria-label={collapsed ? 'Expand admin sidebar' : 'Collapse admin sidebar'}>
            {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
          </button>
          <button className="pf-icon-btn pf-open-menu" aria-label="Open admin menu" onClick={() => menu.current?.showModal()}>
            <Menu />
          </button>
          <AdminSearch pages={destinations} />
          <div className="pf-top-actions">
            {local && <Link href="/admin/settings" className="pf-dev-mode"
              title="Password-free admin access is active. Enable authentication before deployment.">
              <ShieldAlert size={16} />
              <span>Development mode</span>
              <span className="pf-sr">Password-free admin access is active. Review security settings.</span>
            </Link>}
            <ThemeToggle />
            <details className="pf-account" onKeyDown={event => {
              if (event.key === 'Escape') event.currentTarget.open = false;
            }} onBlur={event => {
              if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
            }}>
              <summary aria-label="Admin shortcuts">
                <b>A</b><span>Admin</span><ChevronDown size={16} />
              </summary>
              <div>
                <Link href="/admin/logs"><History size={16} />Activity Logs</Link>
                <Link href="/admin/settings"><Settings size={16} />Settings &amp; Security</Link>
                <Link href="/companies"><ArrowUpRight size={16} />Student View</Link>
              </div>
            </details>
          </div>
        </header>
        <main className="pf-main">
          <div className="pf-page-heading">
            <div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>
            <div className="pf-page-actions">
              {actions}
              {showAdd && <Link href="/admin/questions/new" className="pf-action pf-primary">
                <Plus size={18} />Add Question
              </Link>}
            </div>
          </div>
          {path === '/admin' || path === '/admin/jobs' ? children : <div className="pf-content">{children}</div>}
        </main>
      </div>
    </div>
  );
}

export function AdminToastBanner({
  message,
  type = 'success',
  onClose,
}: {
  message: string | null;
  type?: 'success' | 'error';
  onClose?: () => void;
}) {
  if (!message) return null;
  const isErr = type === 'error';
  return (
    <div
      role="status"
      className={cn(
        'mb-4 flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs font-medium',
        isErr
          ? 'border-red-200 bg-red-50/80 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200'
          : 'border-emerald-200 bg-emerald-50/80 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200',
      )}
    >
      <span className="flex items-center gap-2">
        {isErr ? (
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
        )}
        <span>{message}</span>
      </span>
      {onClose ? (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss message"
          className="rounded p-1 hover:bg-black/5 cursor-pointer"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
