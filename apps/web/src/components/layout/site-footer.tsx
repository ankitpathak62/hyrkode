import Link from 'next/link';

const PLATFORM_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/companies', label: 'Companies' },
  { href: '/practice', label: 'Practice' },
  { href: '/mock-tests', label: 'Mock Tests' },
  { href: '/coding', label: 'Coding Arena' },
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
    <footer className="border-t border-[var(--border)] bg-[var(--card)] pb-20 md:pb-8">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="space-y-2 md:col-span-6">
            <p className="text-base font-bold">PrepForge</p>
            <p className="max-w-md text-xs leading-relaxed text-[var(--muted-foreground)]">
              PrepForge is a completely free placement preparation platform built to help
              students learn, practice and prepare for their dream careers.
            </p>
            <p className="text-xs font-semibold text-[var(--primary)]">
              100% Free. Learn, Practice and Prepare Without Paying Anything.
            </p>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--foreground)]">
              Platform
            </h2>
            <ul className="mt-3 space-y-2">
              {PLATFORM_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-xs font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--foreground)]">
              Company
            </h2>
            <ul className="mt-3 space-y-2">
              {COMPANY_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-xs font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
