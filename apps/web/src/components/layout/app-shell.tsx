'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Bell,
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
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AuthGuard } from '@/components/auth/auth-guard';
import { BrandLogo } from '@/components/brand/brand-logo';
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
  } = useUiStore();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const menuRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const menu = menuRef.current;
    const desktop = window.matchMedia('(min-width: 768px)');
    const close = () => setMobileNavOpen(false);
    desktop.addEventListener('change', close);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    menu?.showModal();
    return () => {
      menu?.close();
      document.body.style.overflow = overflow;
      desktop.removeEventListener('change', close);
    };
  }, [mobileNavOpen]);
  const { user, isAuthenticated, logout, isLoggingOut } = useAuth();
  const { wallet } = useWallet();

  const innerContent = (
    <div className={cn("flex min-h-screen bg-[var(--background)]", pathname === '/practice' && 'practice-shell')}>
      <aside
        aria-label="Workspace sidebar"
        className={cn(
          'hidden shrink-0 flex-col border-r border-[var(--border)] bg-[var(--card)] transition-all md:flex',
          pathname === '/practice' && 'sticky top-0 h-dvh',
          sidebarCollapsed ? 'w-[72px]' : 'w-64',
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-[var(--border)] px-4">
          <Link href="/" className="flex items-center">
            <BrandLogo size="md" iconOnly={sidebarCollapsed} showTagline={!sidebarCollapsed} />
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
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--primary)]">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>100% Free Platform</span>
              </div>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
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

      <div className="flex min-w-0 flex-1 flex-col pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-8">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 sm:gap-3 border-b border-[var(--border)] bg-[var(--card)]/95 px-3 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(!mobileNavOpen)}
              aria-label="Toggle workspace menu"
              aria-expanded={mobileNavOpen}
              aria-haspopup="dialog"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] md:hidden"
            >
              {mobileNavOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>

            <GlobalSearchBar compact className="w-full max-w-md" />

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
              className="hidden h-10 w-10 sm:inline-flex items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
            </Link>
            {isAuthenticated && user ? (
              <Link
                href="/wallet"
                aria-label="Reward Wallet Balance"
                className="hidden items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)] sm:inline-flex"
              >
                <Coins className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                <span>{wallet ? `${wallet.availableBalance.toLocaleString()} Pts` : '0 Pts'}</span>
              </Link>
            ) : null}

            {isAuthenticated && user ? (
              <>
                <Link
                  href="/profile"
                  aria-label="My Profile"
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)] px-3 text-xs font-semibold hover:bg-[var(--muted)]"
                >
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--primary)] text-[11px] font-bold text-white">
                    {(user.fullName || user.username || 'U').slice(0, 1).toUpperCase()}
                  </span>
                  <span className="hidden max-w-28 truncate sm:inline">{user.username}</span>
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
                aria-label="Login"
                className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)] px-3 text-xs font-semibold hover:bg-[var(--muted)]"
              >
                <User className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
                <span className="hidden sm:inline">Login</span>
              </Link>
            )}
          </div>
        </header>

        {mobileNavOpen ? (
          <dialog
            ref={menuRef}
            aria-label="Workspace menu"
            onCancel={() => setMobileNavOpen(false)}
            onClick={event => { if (event.target === event.currentTarget) setMobileNavOpen(false); }}
            className="fixed inset-x-0 top-0 bottom-auto m-0 max-h-dvh w-full max-w-none overflow-y-auto overscroll-contain rounded-b-2xl bg-[var(--card)] text-[var(--foreground)] backdrop:bg-black/50"
          >
            <div className="flex items-center justify-between p-3">
              <Link href="/" onClick={() => setMobileNavOpen(false)}><BrandLogo size="md" /></Link>
              <button type="button" aria-label="Close workspace menu" className="grid size-11 place-items-center" onClick={() => setMobileNavOpen(false)}><X size={20} /></button>
            </div>
            <nav className="grid grid-cols-2 gap-2 px-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
              {DASHBOARD_SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileNavOpen(false)}
                    aria-current={pathname === item.href ? 'page' : undefined}
                    className="flex min-h-[44px] aria-[current=page]:bg-[var(--secondary)] items-center gap-2 rounded-lg border border-[var(--border)] px-3 text-xs font-medium hover:bg-[var(--muted)]"
                  >
                    <Icon className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              {isAuthenticated && <Button variant="outline" className="min-h-11" disabled={isLoggingOut}
                onClick={() => { setMobileNavOpen(false); logout(); }}>
                <LogOut size={16} /> Logout
              </Button>}
            </nav>
          </dialog>
        ) : null}

        <main className={cn('mx-auto w-full flex-1 p-4 sm:p-6', pathname === '/practice' ? 'max-w-[1472px]' : 'max-w-7xl')}>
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
