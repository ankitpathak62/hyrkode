'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ChevronDown,
  Code2,
  Coins,
  LayoutDashboard,
  LogOut,
  Menu,
  User,
  X,
} from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';
import { useWallet } from '@/hooks/use-wallet';
import { cn } from '@/lib/utils';
import { useUiStore } from '@/stores/ui-store';
import { GlobalSearchBar } from './global-search-bar';
import { PRIMARY_NAV_ITEMS } from './nav-config';

export function SiteHeader() {
  const pathname = usePathname();
  const { mobileNavOpen, setMobileNavOpen } = useUiStore();
  const { user, isAuthenticated, isLoading, logout, isLoggingOut } = useAuth();
  const { wallet } = useWallet();
  const jobs = pathname === '/jobs';
  const fullAccount = isAuthenticated && !jobs;
  const drawerBreakpoint = fullAccount ? 'min-[1480px]:hidden' : 'min-[1230px]:hidden';

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--card)]">
      <div className={cn("mx-auto flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8",
        jobs ? 'jobs-header max-w-[1980px]' : fullAccount ? 'max-w-[1550px]' : 'max-w-7xl')}>
        {/* 1. PrepForge Logo + 2-7. Primary Links */}
        <div className="flex items-center gap-5">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 text-lg font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] rounded-lg"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)]">
              <Code2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>PrepForge</span>
          </Link>

          <nav aria-label="Primary navigation" className={cn("hidden items-center gap-1", fullAccount ? 'min-[1480px]:flex' : 'min-[1230px]:flex')}>
            {PRIMARY_NAV_ITEMS.map((item) => {
              const active =
                item.href === '/'
                  ? pathname === '/'
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]',
                    active
                      ? 'bg-[var(--secondary)] text-[var(--primary)] font-semibold'
                      : 'text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]',
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* 8. Search + 9. Theme Toggle + 10-11. Auth Controls */}
        <div className="flex items-center gap-2">
          <GlobalSearchBar className="hidden w-48 sm:block min-[1320px]:w-64" />

          <ThemeToggle />

          {isLoading ? (
            <div className="hidden h-9 w-28 animate-pulse rounded-lg bg-[var(--muted)] md:block" />
          ) : jobs && user ? (
            <details className="relative hidden md:block"
              onKeyDown={e => { if (e.key === 'Escape') e.currentTarget.open = false; }}
              onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false; }}>
              <summary aria-label="Account menu" className="flex cursor-pointer items-center gap-2">
                <span className="grid size-9 place-items-center rounded-full bg-blue-600 font-semibold text-white">
                  {(user.fullName || user.username)[0]?.toUpperCase()}
                </span>
                <ChevronDown size={17} />
              </summary>
              <div className="absolute right-0 top-12 grid w-52 gap-1 rounded-xl border border-[var(--border)] bg-[var(--card)] p-2 text-sm shadow-lg [&>*]:rounded-lg [&>*]:p-2 [&>*]:hover:bg-[var(--muted)]">
                <Link href="/profile" className="truncate">{user.username} · Profile</Link>
                <Link href="/dashboard">Dashboard</Link>
                <Link href="/wallet">Reward Wallet {wallet && '(' + wallet.availableBalance.toLocaleString() + ' Pts)'}</Link>
                <button onClick={logout} disabled={isLoggingOut} className="text-left">Logout</button>
              </div>
            </details>
          ) : isAuthenticated && user ? (
            <div className="hidden items-center gap-2 md:flex">
              <Link href="/dashboard">
                <Button variant="outline" size="sm">
                  <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Dashboard</span>
                </Button>
              </Link>
              <Link
                href="/wallet"
                aria-label="Reward Wallet Balance"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-300"
              >
                <Coins className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                <span>{wallet ? `${wallet.availableBalance.toLocaleString()} Pts` : '0 Pts'}</span>
              </Link>
              <Link
                href="/profile"
                aria-label="User Profile"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 text-xs font-semibold hover:bg-[var(--muted)]"
              >
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--primary)] text-[11px] font-bold text-white">
                  {(user.fullName || user.username || 'U').slice(0, 1).toUpperCase()}
                </span>
                <span className="hidden xl:inline max-w-[90px] truncate">{user.username}</span>
              </Link>
              <Button
                variant="ghost"
                size="sm"
                onClick={logout}
                disabled={isLoggingOut}
                aria-label="Logout"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Logout</span>
              </Button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Link href="/login">
                <Button variant="outline" size="sm">
                  Login
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm">Sign Up</Button>
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileNavOpen(!mobileNavOpen)}
            aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileNavOpen}
            className={cn("inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)]", drawerBreakpoint)}
          >
            {mobileNavOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Slide-Out Navigation Drawer */}
      {mobileNavOpen ? (
        <div
          className={cn("fixed inset-x-0 top-16 bottom-0 z-50 overflow-y-auto border-t border-[var(--border)] bg-[var(--card)] p-4", drawerBreakpoint)}
          role="dialog"
          aria-label="Mobile navigation drawer"
        >
          <div className="space-y-4">
            <GlobalSearchBar className="w-full" />

            <nav aria-label="Mobile menu" className="grid grid-cols-1 gap-1.5">
              {PRIMARY_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === '/'
                    ? pathname === '/'
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileNavOpen(false)}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex min-h-[44px] items-center gap-3 rounded-lg border px-3 py-2 text-sm font-medium transition',
                      active
                        ? 'border-[var(--primary)] bg-[var(--secondary)] text-[var(--primary)] font-semibold'
                        : 'border-[var(--border)] hover:bg-[var(--muted)]',
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="border-t border-[var(--border)] pt-4">
              {isAuthenticated && user ? (
                <div className="grid grid-cols-2 gap-2">
                  <Link href="/dashboard" onClick={() => setMobileNavOpen(false)}>
                    <Button variant="outline" className="w-full">
                      <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                      <span>Dashboard</span>
                    </Button>
                  </Link>
                  <Link href="/profile" onClick={() => setMobileNavOpen(false)}>
                    <Button variant="outline" className="w-full">
                      <User className="h-4 w-4" aria-hidden="true" />
                      <span>Profile</span>
                    </Button>
                  </Link>
                  <Button
                    variant="destructive"
                    onClick={() => {
                      setMobileNavOpen(false);
                      logout();
                    }}
                    className="col-span-2 w-full"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Logout</span>
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link href="/login" onClick={() => setMobileNavOpen(false)}>
                    <Button variant="outline" className="w-full">
                      Login
                    </Button>
                  </Link>
                  <Link href="/register" onClick={() => setMobileNavOpen(false)}>
                    <Button className="w-full">Sign Up</Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
