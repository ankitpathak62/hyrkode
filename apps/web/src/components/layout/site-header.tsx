'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Bot,
  ChevronDown,
  Coins,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  User,
  X,
} from 'lucide-react';
import { useEffect, useRef } from 'react';
import { BrandLogo } from '@/components/brand/brand-logo';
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
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const focusSearch = useRef(false);
  const wasOpenRef = useRef(false);

  const jobs = pathname === '/jobs';
  const fullAccount = isAuthenticated && !jobs;
  const drawerBreakpoint = fullAccount ? 'min-[1480px]:hidden' : 'min-[1230px]:hidden';

  useEffect(() => {
    if (mobileNavOpen) {
      wasOpenRef.current = true;
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          setMobileNavOpen(false);
        }
      };
      window.addEventListener('keydown', onKeyDown);

      const desktop = window.matchMedia(fullAccount ? '(min-width: 1480px)' : '(min-width: 1230px)');
      const close = () => setMobileNavOpen(false);
      desktop.addEventListener('change', close);

      // Move focus inside drawer for keyboard/screen-reader accessibility
      requestAnimationFrame(() => {
        const firstFocusable = drawerRef.current?.querySelector<HTMLElement>(
          focusSearch.current ? 'input' : 'a[href]',
        );
        firstFocusable?.focus({ preventScroll: true });
      });

      return () => {
        desktop.removeEventListener('change', close);
        document.body.style.overflow = prevOverflow;
        window.removeEventListener('keydown', onKeyDown);
      };
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      menuButtonRef.current?.focus();
    }
    return undefined;
  }, [mobileNavOpen, setMobileNavOpen, fullAccount]);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--navbar-background)]">
      <div
        className={cn(
          'mx-auto flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-10',
          jobs ? 'jobs-header max-w-[1980px]' : fullAccount ? 'max-w-[1550px]' : 'max-w-[1320px]',
        )}
      >
        {/* Brand + Primary Navigation */}
        <div className="flex min-w-0 items-center gap-6">
          <Link
            href="/"
            aria-label="Hyrkode home"
            className="shrink-0 rounded-lg py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
          >
            <BrandLogo size="md" />
          </Link>

          <nav
            aria-label="Primary navigation"
            className={cn(
              'hidden items-center gap-1',
              fullAccount ? 'min-[1480px]:flex' : 'min-[1230px]:flex',
            )}
          >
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
                    'relative inline-flex h-10 items-center whitespace-nowrap rounded-md px-3 text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]',
                    active
                      ? 'font-semibold text-[var(--text-primary)] after:absolute after:inset-x-2.5 after:bottom-0.5 after:h-0.5 after:rounded-full after:bg-[var(--primary)]'
                      : 'font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]',
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Search + Theme + Auth + Drawer Trigger */}
        <div className="flex shrink-0 items-center gap-2">
          <GlobalSearchBar className="hidden w-44 sm:block md:w-52 min-[1320px]:w-64" />

          <button
            type="button"
            onClick={() => { focusSearch.current = true; setMobileNavOpen(true); }}
            aria-label="Open search and navigation"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] sm:hidden cursor-pointer"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>

          <ThemeToggle />

          {isLoading ? (
            <div className="hidden h-9 w-28 animate-pulse rounded-lg bg-[var(--surface-elevated)] md:block" />
          ) : jobs && user ? (
            <details
              className="relative hidden md:block"
              onKeyDown={(e) => {
                if (e.key === 'Escape') e.currentTarget.open = false;
              }}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false;
              }}
            >
              <summary aria-label="Account menu" className="flex cursor-pointer items-center gap-2">
                <span className="grid size-9 place-items-center rounded-full bg-[var(--primary)] font-semibold text-white">
                  {(user.fullName || user.username)[0]?.toUpperCase()}
                </span>
                <ChevronDown size={17} />
              </summary>
              <div className="absolute right-0 top-12 grid w-52 gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2 text-sm [&>*]:rounded-lg [&>*]:p-2 [&>*]:hover:bg-[var(--surface-hover)]">
                <Link href="/profile" className="truncate">
                  {user.username} · Profile
                </Link>
                <Link href="/dashboard">Dashboard</Link>
                <Link href="/wallet">
                  Reward Wallet {wallet && `(${wallet.availableBalance.toLocaleString()} Pts)`}
                </Link>
                <button onClick={logout} disabled={isLoggingOut} className="text-left">
                  Logout
                </button>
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
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] px-2.5 text-xs font-semibold text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)]"
              >
                <Coins className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                <span>{wallet ? `${wallet.availableBalance.toLocaleString()} Pts` : '0 Pts'}</span>
              </Link>
              <Link
                href="/profile"
                aria-label="User Profile"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs font-semibold text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)]"
              >
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--primary)] text-[11px] font-bold text-white">
                  {(user.fullName || user.username || 'U').slice(0, 1).toUpperCase()}
                </span>
                <span className="hidden max-w-[90px] truncate xl:inline">{user.username}</span>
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
            ref={menuButtonRef}
            type="button"
            onClick={() => { focusSearch.current = false; setMobileNavOpen(!mobileNavOpen); }}
            aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileNavOpen}
            aria-controls="mobile-navigation-drawer"
            className={cn(
              'inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--border-hover)] hover:bg-[var(--surface-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] cursor-pointer',
              drawerBreakpoint,
            )}
          >
            {mobileNavOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Accessible Mobile & Tablet Navigation Drawer */}
      {mobileNavOpen ? (
        <div
          className={cn('fixed inset-0 top-16 z-50 bg-black/60', drawerBreakpoint)}
          onClick={() => setMobileNavOpen(false)}
        >
          <div
            id="mobile-navigation-drawer"
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation drawer"
            onClick={(e) => e.stopPropagation()}
            className="h-full w-full overflow-y-auto overscroll-contain border-t border-[var(--border)] bg-[var(--surface)] p-4 pb-[calc(5rem+env(safe-area-inset-bottom))] sm:ml-auto sm:max-w-sm sm:border-l"
          >
            <div className="space-y-5">
              <GlobalSearchBar className="w-full" onSelect={() => setMobileNavOpen(false)} />

              <nav aria-label="Mobile menu" className="grid grid-cols-1 gap-1.5">
                {[...PRIMARY_NAV_ITEMS, { href: '/ai-interview', label: 'AI Interview', icon: Bot }].map((item) => {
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
                        'flex min-h-[44px] items-center gap-3 rounded-lg border px-3 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]',
                        active
                          ? 'border-[var(--primary)] bg-[var(--surface-elevated)] font-semibold text-[var(--text-primary)]'
                          : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]',
                      )}
                    >
                      <Icon
                        className={cn(
                          'h-4 w-4 shrink-0',
                          active ? 'text-[var(--primary)]' : 'text-[var(--text-secondary)]',
                        )}
                        aria-hidden="true"
                      />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>

              <div className="border-t border-[var(--border)] pt-4">
                {isAuthenticated && user ? (
                  <div className="grid grid-cols-2 gap-2">
                    <Link href="/dashboard" onClick={() => setMobileNavOpen(false)}>
                      <Button variant="outline" className="min-h-[44px] w-full">
                        <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                        <span>Dashboard</span>
                      </Button>
                    </Link>
                    <Link href="/profile" onClick={() => setMobileNavOpen(false)}>
                      <Button variant="outline" className="min-h-[44px] w-full">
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
                      className="col-span-2 min-h-[44px] w-full"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      <span>Logout</span>
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Link href="/login" onClick={() => setMobileNavOpen(false)}>
                      <Button variant="outline" className="min-h-[44px] w-full">
                        Login
                      </Button>
                    </Link>
                    <Link href="/register" onClick={() => setMobileNavOpen(false)}>
                      <Button className="min-h-[44px] w-full">Sign Up</Button>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
