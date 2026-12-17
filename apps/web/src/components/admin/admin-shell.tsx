'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  BarChart3,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileCheck2,
  FileEdit,
  FilePlus2,
  FileUp,
  FolderTree,
  History,
  LayoutDashboard,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  ShieldCheck,
  Tag,
  Trophy,
  Wallet,
  X,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { Suspense, useState } from 'react';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface NavGroup {
  title: string;
  items: Array<{
    href: string;
    label: string;
    icon: typeof LayoutDashboard;
    matchExact?: boolean;
    queryStatus?: string;
  }>;
}

const ADMIN_NAV_GROUPS: NavGroup[] = [
  {
    title: 'Overview',
    items: [
      { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, matchExact: true },
      { href: '/admin/jobs', label: 'Jobs', icon: BriefcaseBusiness },
    ],
  },
  {
    title: 'Question Management',
    items: [
      { href: '/admin/questions', label: 'All Questions', icon: ClipboardList, matchExact: true },
      { href: '/admin/questions/new', label: 'Add New Question', icon: FilePlus2 },
      { href: '/admin/questions?status=DRAFT', label: 'Draft Questions', icon: FileEdit, queryStatus: 'DRAFT' },
      { href: '/admin/questions?status=VERIFIED', label: 'Published Questions', icon: FileCheck2, queryStatus: 'VERIFIED' },
      { href: '/admin/questions?status=PENDING_REVIEW', label: 'Pending Review', icon: Clock, queryStatus: 'PENDING_REVIEW' },
      { href: '/admin/import', label: 'Import Questions', icon: FileUp },
    ],
  },
  {
    title: 'Content Management',
    items: [
      { href: '/admin/companies', label: 'Companies (160)', icon: Building2 },
      { href: '/admin/topics', label: 'Topics & Hierarchy', icon: FolderTree },
      { href: '/admin/tags', label: 'Tags', icon: Tag },
    ],
  },
  {
    title: 'Assessment & Other',
    items: [
      { href: '/admin/assessments', label: 'Mock Tests & Sections', icon: BarChart3 },
      { href: '/admin/logs', label: 'Activity Logs', icon: History },
      { href: '/admin/wallet', label: 'Reward Wallet', icon: Wallet },
      { href: '/admin/leaderboard', label: 'Leaderboard Config', icon: Trophy },
      { href: '/admin/settings', label: 'Settings & Security', icon: Settings },
    ],
  },
];

function AdminSidebarLinks({
  collapsed,
  isMobile,
  onNavigate,
}: {
  collapsed: boolean;
  isMobile: boolean;
  onNavigate: () => void;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentStatus = searchParams.get('status');

  const isNavItemActive = (item: NavGroup['items'][number]) => {
    if (item.queryStatus) {
      return pathname === '/admin/questions' && currentStatus === item.queryStatus;
    }
    if (item.href === '/admin/questions') {
      return pathname === '/admin/questions' && !currentStatus;
    }
    if (item.matchExact) {
      return pathname === item.href;
    }
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  return (
    <nav aria-label="Admin sidebar navigation" className="flex-1 space-y-5 overflow-y-auto p-3">
      {ADMIN_NAV_GROUPS.map((group) => (
        <div key={group.title} className="space-y-1">
          {!collapsed || isMobile ? (
            <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-[var(--muted-foreground)]">
              {group.title}
            </p>
          ) : null}
          {group.items.map((item) => {
            const Icon = item.icon;
            const active = isNavItemActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                title={item.label}
                className={cn(
                  'flex min-h-[38px] items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition',
                  active
                    ? 'bg-[var(--secondary)] font-semibold text-[var(--primary)]'
                    : 'text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]',
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {!collapsed || isMobile ? <span className="truncate">{item.label}</span> : null}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

export function AdminShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const renderNavLinks = (isMobile = false) => (
    <Suspense fallback={<div className="p-4 text-xs text-[var(--muted-foreground)]">Loading menu…</div>}>
      <AdminSidebarLinks
        collapsed={collapsed}
        isMobile={isMobile}
        onNavigate={() => setMobileOpen(false)}
      />
    </Suspense>
  );

  return (
    <div className="flex min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden shrink-0 flex-col border-r border-[var(--border)] bg-[var(--card)] transition-all md:flex',
          collapsed ? 'w-[72px]' : 'w-64',
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-[var(--border)] px-3.5">
          <Link href="/admin" className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--primary)] text-white">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </span>
            {!collapsed ? (
              <div className="leading-none">
                <span className="block text-sm font-bold">PrepForge Admin</span>
                <span className="mt-0.5 block text-[10px] text-[var(--muted-foreground)]">
                  CMS &amp; Content Studio
                </span>
              </div>
            ) : null}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? 'Expand admin sidebar' : 'Collapse admin sidebar'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--muted-foreground)] hover:bg-[var(--muted)] cursor-pointer"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
        {renderNavLinks(false)}
      </aside>

      {/* Mobile Slide-Out Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex md:hidden" role="dialog" aria-modal="true" aria-label="Admin Navigation Drawer">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-[var(--card)] shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-[var(--border)] px-4">
              <Link href="/admin" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 font-bold">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--primary)] text-white">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-sm font-bold">PrepForge Admin</span>
              </Link>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            {renderNavLinks(true)}
          </aside>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--card)]/95 px-4 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin menu"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--background)] md:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-sm font-bold sm:text-base">{title}</h1>
              {subtitle ? (
                <p className="hidden truncate text-xs text-[var(--muted-foreground)] sm:block">
                  {subtitle}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {actions}
            <Link href="/admin/questions/new" className="hidden sm:inline-flex">
              <Button size="sm">
                <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Question</span>
              </Button>
            </Link>
            <Link href="/companies" className="hidden lg:inline-flex">
              <Button size="sm" variant="outline">
                Student View →
              </Button>
            </Link>
            <ThemeToggle />
          </div>
        </header>

        {/* Explicit Development-Only Mode Indicator Banner */}
        <div className="border-b border-amber-200 bg-amber-50/80 px-4 py-2 text-[11px] text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200 sm:px-6">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
              <span>
                Development Mode: Direct password-free Admin Panel access is active locally (
                <code className="font-mono">ADMIN_AUTH_ENABLED=false</code>). Enable authentication before deploying publicly.
              </span>
            </span>
            <Link href="/admin/settings" className="font-semibold underline">
              Security Config
            </Link>
          </div>
        </div>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
          {children}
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
