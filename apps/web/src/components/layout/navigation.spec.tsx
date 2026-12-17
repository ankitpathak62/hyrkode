import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthGuard } from '@/components/auth/auth-guard';
import { Providers } from '@/components/providers';
import { ThemeToggle } from '@/components/theme-toggle';
import { SiteFooter } from './site-footer';
import { SiteHeader } from './site-header';
import { DASHBOARD_SIDEBAR_ITEMS } from './nav-config';

const pushMock = vi.fn();
const replaceMock = vi.fn();

vi.mock('next/navigation', () => ({
  usePathname: () => '/dashboard',
  useRouter: () => ({
    push: pushMock,
    replace: replaceMock,
    prefetch: vi.fn(),
  }),
  useSearchParams: () => new URLSearchParams(),
}));

let mockAuthUser: {
  id: string;
  email: string;
  username: string;
  fullName: string;
  role: string;
  createdAt: string;
} | null = null;

const apiFetchMock = vi.fn().mockImplementation((path: string) => {
  if (path === '/auth/me') {
    if (!mockAuthUser) return Promise.reject(new Error('Unauthorized'));
    return Promise.resolve({ data: mockAuthUser });
  }
  if (path === '/auth/logout') {
    mockAuthUser = null;
    return Promise.resolve({ data: { loggedOut: true } });
  }
  if (path.startsWith('/search?')) {
    return Promise.resolve({
      data: {
        query: 'tcs',
        results: [
          {
            id: 'company-tcs',
            type: 'company',
            title: 'TCS',
            subtitle: 'Service-Based Companies · Company Prep',
            href: '/companies/tcs',
          },
        ],
      },
    });
  }
  return Promise.resolve({ data: {} });
});

vi.mock('@/lib/api-client', () => ({
  apiFetch: (...args: unknown[]) => apiFetchMock(...args),
}));

describe('Navbar, Search, Auth Guard, Theme Toggle & Footer', () => {
  beforeEach(() => {
    mockAuthUser = null;
    pushMock.mockReset();
    replaceMock.mockReset();
    apiFetchMock.mockClear();
  });

  it('renders exact navbar links without Career Paths or Resources, and shows Login/Sign Up when logged out', async () => {
    render(
      <Providers>
        <SiteHeader />
      </Providers>,
    );

    const nav = screen.getByRole('navigation', { name: 'Primary navigation' });
    expect(nav).toHaveTextContent('Home');
    expect(nav).toHaveTextContent('Companies');
    expect(nav).toHaveTextContent('Practice');
    expect(nav).toHaveTextContent('Mock Tests');
    expect(nav).toHaveTextContent('Coding Arena');
    expect(nav).toHaveTextContent('Jobs');
    expect(nav).toHaveTextContent('Leaderboard');
    expect(nav).not.toHaveTextContent('Career Paths');
    expect(nav).not.toHaveTextContent('Resources');

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Login' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Sign Up' })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Dashboard' })).not.toBeInTheDocument();
    });
  });

  it('shows Dashboard, Profile, and Logout when authenticated', async () => {
    mockAuthUser = {
      id: 'u-1',
      email: 'ankit@example.com',
      username: 'ankit',
      fullName: 'Ankit Sharma',
      role: 'STUDENT',
      createdAt: '2026-11-30T00:00:00.000Z',
    };

    render(
      <Providers>
        <SiteHeader />
      </Providers>,
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Dashboard' })).toBeInTheDocument();
      expect(screen.getByLabelText('User Profile')).toBeInTheDocument();
      expect(screen.getByLabelText('Logout')).toBeInTheDocument();
    });
  });

  it('searches across backend and clears query', async () => {
    render(
      <Providers>
        <SiteHeader />
      </Providers>,
    );

    const searchInput = screen.getAllByPlaceholderText(
      /Search questions, companies, topics/i,
    )[0]!;
    fireEvent.change(searchInput, { target: { value: 'tcs' } });

    await waitFor(() => {
      expect(screen.getByText('TCS')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByLabelText('Clear search'));
    expect((searchInput as HTMLInputElement).value).toBe('');
  });

  it('redirects unauthenticated users from protected route preserving ?next', async () => {
    mockAuthUser = null;
    render(
      <Providers>
        <AuthGuard>
          <div>Secret Dashboard</div>
        </AuthGuard>
      </Providers>,
    );

    await waitFor(() => {
      expect(replaceMock).toHaveBeenCalledWith('/login?next=%2Fdashboard');
    });
  });

  it('toggles dark/light theme and persists to localStorage', () => {
    render(
      <Providers>
        <ThemeToggle />
      </Providers>,
    );

    const btn = screen.getByRole('button', { name: /Switch to dark theme/i });
    fireEvent.click(btn);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(window.localStorage.getItem('pf-theme')).toBe('dark');
  });

  it('renders clean free footer with Jobs link and without pricing or premium links', () => {
    render(<SiteFooter />);
    expect(
      screen.getByText(
        /Hyrkode is a completely free placement preparation platform/i,
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Pricing/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Premium/i)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Coding Arena' })).toHaveAttribute(
      'href',
      '/coding',
    );
    expect(screen.getByRole('link', { name: 'Jobs' })).toHaveAttribute(
      'href',
      '/jobs',
    );
    const sidebarLabels: string[] = DASHBOARD_SIDEBAR_ITEMS.map((item) => item.label);
    const sidebarHrefs: string[] = DASHBOARD_SIDEBAR_ITEMS.map((item) => item.href);
    expect(sidebarLabels).not.toContain('UI System');
    expect(sidebarHrefs).not.toContain('/design-system');
  });
});
