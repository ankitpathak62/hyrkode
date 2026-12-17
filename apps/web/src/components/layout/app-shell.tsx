'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Bell,
  Code2,
  Coins,
  HelpCircle,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { AuthGuard } from '@/components/auth/auth-guard';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';
import { useWallet } from '@/hooks/use-wallet';
import { cn } from '@/lib/utils';
import { useUiStore } from '@/stores/ui-store';
import { GlobalSearchBar } from './global-search-bar';
import { MobileBottomNav } from './mobile-bottom-nav';
import { DASHBOARD_SIDEBAR_ITEMS } from './nav-config';

export function AppShell({
  title,
  subtitle,
  requireAuth = false,
  children,
}: {
  title?: string;
  subtitle?: string;
  requireAuth?: boolean;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const {
    sidebarCollapsed,
    setSidebarCollapsed,
    mobileNavOpen,
    setMobileNavOpen,
  } = useUiStore();
  const { user, isAuthenticated, logout, isLoggingOut } = useAuth();
  const { wallet } = useWallet();

  const innerContent = (
    <div className="flex min-h-screen bg-[var(--background)]">
      <aside
        aria-label="Workspace sidebar"
        className={cn(
          'hidden shrink-0 flex-col border-r border-[var(--border)] bg-[var(--card)] transition-all md:flex',
          sidebarCollapsed ? 'w-[72px]' : 'w-64',
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-[var(--border)] px-4">
          <Link href="/" className="flex items-center gap-2.5 font-bold">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)]">
              <Code2 className="h-4 w-4" aria-hidden="true" />
            </span>
            {!sidebarCollapsed ? (
              <div className="leading-none">
                <span className="block text-base font-bold">PrepForge</span>
                <span className="mt-0.5 block text-[10px] font-medium text-[var(--muted-foreground)]">
                  100% Free Placement Prep
                </span>
              </div>
            ) : null}
          </Link>
          <button
            type="button"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {DASHBOARD_SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== '/dashboard' && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                className={cn(
                  'flex min-h-[40px] items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition',
                  active
                    ? 'bg-[var(--secondary)] text-[var(--primary)] font-semibold'
                    : 'text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]',
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {!sidebarCollapsed ? <span className="truncate">{item.label}</span> : null}
              </Link>
            );
          })}
        </nav>

        {!sidebarCollapsed ? (
          <div className="space-y-3 border-t border-[var(--border)] p-3">
            <div className="rounded-xl border border-blue-200/70 bg-blue-50/70 p-3.5 dark:border-blue-900/50 dark:bg-blue-950/30">
              <div className="flex items-center gap-2 text-xs font-bold text-[var(--primary)]">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>100% Free Platform</span>
              </div>
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                Learn, practice, and prepare without paying anything.
              </p>
            </div>

            <div className="flex items-center justify-between px-1">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 text-xs font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              >
                <HelpCircle className="h-4 w-4" aria-hidden="true" />
                <span>Help &amp; Support</span>
              </Link>
              <ThemeToggle />
            </div>
          </div>
        ) : null}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col pb-20 md:pb-8">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--card)]/95 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(!mobileNavOpen)}
              aria-label="Toggle workspace menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border)] md:hidden"
            >
              {mobileNavOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>

            <GlobalSearchBar className="w-full max-w-md" />

            {title ? (
              <div className="hidden xl:block">
                <h1 className="text-sm font-semibold leading-none">{title}</h1>
                {subtitle ? (
                  <p className="mt-0.5 text-[11px] text-[var(--muted-foreground)]">
                    {subtitle}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              href="/practice"
              aria-label="Practice updates"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
            </Link>
            {isAuthenticated && user ? (
              <Link
                href="/wallet"
                aria-label="Reward Wallet Balance"
                className="hidden items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 dark:border-amber-900/50 dark:bg-amber-950/50 dark:text-amber-300 sm:inline-flex"
              >
                <Coins className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                <span>{wallet ? `${wallet.availableBalance.toLocaleString()} Pts` : '0 Pts'}</span>
              </Link>
            ) : null}

            {isAuthenticated && user ? (
              <>
                <Link
                  href="/profile"
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)] px-3 text-xs font-semibold hover:bg-[var(--muted)]"
                >
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--primary)] text-[11px] font-bold text-white">
                    {(user.fullName || user.username || 'U').slice(0, 1).toUpperCase()}
                  </span>
                  <span className="hidden sm:inline">{user.username}</span>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={logout}
                  disabled={isLoggingOut}
                  aria-label="Logout"
                  className="hidden sm:inline-flex"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                </Button>
              </>
            ) : (
              <Link
                href="/login"
                className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)] px-3 text-xs font-semibold hover:bg-[var(--muted)]"
              >
                <User className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
                <span className="hidden sm:inline">Login</span>
              </Link>
            )}
          </div>
        </header>

        {mobileNavOpen ? (
          <div className="border-b border-[var(--border)] bg-[var(--card)] p-3 md:hidden">
            <nav className="grid grid-cols-2 gap-2">
              {DASHBOARD_SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileNavOpen(false)}
                    className="flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--border)] px-3 text-xs font-medium hover:bg-[var(--muted)]"
                  >
                    <Icon className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        ) : null}

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          {children}
        </main>
      </div>

      <MobileBottomNav />
    </div>
  );

  if (requireAuth) {
    return <AuthGuard>{innerContent}</AuthGuard>;
  }

  return innerContent;
}
