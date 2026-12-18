import Link from 'next/link';
import { BrandLogo } from '@/components/brand/brand-logo';

const PLATFORM_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/companies', label: 'Companies' },
  { href: '/practice', label: 'Practice' },
  { href: '/mock-tests', label: 'Mock Tests' },
  { href: '/coding', label: 'Coding Arena' },
  { href: '/jobs', label: 'Jobs' },
  { href: '/leaderboard', label: 'Leaderboard' },
] as const;

const COMPANY_LINKS = [
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
  { href: '/terms', label: 'Terms & Conditions' },
  { href: '/privacy', label: 'Privacy Policy' },
] as const;

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--footer-background)] pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0">
      <div className="page-container py-8 sm:py-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="space-y-3 md:col-span-5">
            <Link
              href="/"
              className="inline-flex rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
            >
              <BrandLogo size="sm" />
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
              Hyrkode is a completely free placement preparation platform built to help
              students and developers learn, practice, and prepare for technical interviews.
            </p>
            <p className="text-xs font-semibold text-[var(--primary)]">
              100% Free. Learn, Practice and Prepare Without Paying Anything.
            </p>
          </div>

          <div className="md:col-span-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
              Platform
            </h2>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
              {PLATFORM_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-[28px] items-center text-sm font-medium text-[var(--text-secondary)] transition-colors duration-150 hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] rounded"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
              Company
            </h2>
            <ul className="mt-3 space-y-2">
              {COMPANY_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-[28px] items-center text-sm font-medium text-[var(--text-secondary)] transition-colors duration-150 hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] rounded"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-[var(--border)] pt-5 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Hyrkode. All rights reserved.</p>
          <p>Coding Practice · Mock Assessments · Job Discovery</p>
        </div>
      </div>
    </footer>
  );
}
