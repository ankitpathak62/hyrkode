import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Providers } from '@/components/providers';
import HomePage from './page';

const apiFetchMock = vi.fn();

vi.mock('@/lib/api-client', () => ({
  apiFetch: (...args: unknown[]) => apiFetchMock(...args),
}));

function setupHealthyMock() {
  apiFetchMock.mockImplementation((path: string) => {
    if (path === '/auth/me') {
      return Promise.reject(new Error('Unauthorized'));
    }
    if (path === '/health') {
      return Promise.resolve({
        status: 'ok',
        service: 'hyrkode-api',
        version: '0.1.0',
        timestamp: '2026-11-30T00:00:00.000Z',
        dependencies: { postgres: 'up', redis: 'up' },
      });
    }
    if (path.startsWith('/leaderboard/global')) {
      return Promise.resolve({
        data: {
          scope: 'global',
          companySlug: null,
          companyName: null,
          topThree: [],
          entries: [],
          meta: {
            page: 1,
            limit: 5,
            total: 0,
            totalPages: 0,
            timezone: 'UTC',
            tieBreakingRule: 'xp',
          },
        },
      });
    }
    return Promise.resolve({
      data: {
        counts: { companiesCount: 10, rolesCount: 10, questionsCount: 4, mockTestsCount: 2 },
        companies: [
          {
            id: '00000000-0000-0000-0000-000000000001',
            slug: 'tcs',
            name: 'TCS',
            category: 'Indian IT & Consulting',
            tagline: 'NQT Prep',
            brandColor: '#2563EB',
            overview: 'TCS prep',
            sourceUrl: 'https://www.tcs.com/careers',
            contentType: 'OFFICIAL',
            verificationStatus: 'VERIFIED',
            lastVerifiedAt: null,
          },
        ],
        roles: [
          {
            id: '00000000-0000-0000-0000-000000000002',
            slug: 'full-stack-developer',
            title: 'Full Stack Developer',
            track: 'Development',
            overview: 'End-to-end engineering',
            skillTags: ['TypeScript', 'React'],
            iconName: 'Layers',
            accentColor: '#2563EB',
          },
        ],
        questionsByTopic: {},
        dailyChallenge: null,
        mockTests: [],
      },
    });
  });
}

describe('HomePage', () => {
  beforeEach(() => {
    apiFetchMock.mockReset();
    setupHealthyMock();
  });

  it('renders hero, navigation, companies, career path filters, and clean availability copy', async () => {
    render(
      <Providers>
        <HomePage />
      </Providers>,
    );
    expect(
      screen.getByRole('heading', {
        name: /Crack MNC Placements with Confidence/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Primary navigation' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Mobile bottom navigation' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Start Coding Arena/i })).toBeInTheDocument();
    expect(screen.queryByText(/Phase 8/i)).not.toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('TCS')).toBeInTheDocument();
      expect(screen.getByText('Full Stack Developer')).toBeInTheDocument();
      expect(screen.getByText('Platform live')).toBeInTheDocument();
      expect(screen.getByText('No verified rankings yet')).toBeInTheDocument();
    });
  });

  it('renders recoverable error states and retries when API is unreachable', async () => {
    let failOverview = true;
    apiFetchMock.mockImplementation((path: string) => {
      if (path === '/auth/me') return Promise.reject(new Error('Unauthorized'));
      if (path === '/health') return Promise.reject(new Error('Network error'));
      if (path.startsWith('/leaderboard/global')) return Promise.reject(new Error('Network error'));
      if (failOverview) return Promise.reject(new Error('Network error'));
      return Promise.resolve({
        data: {
          counts: { companiesCount: 1, rolesCount: 1, questionsCount: 1, mockTestsCount: 1 },
          companies: [
            {
              id: 'c1',
              slug: 'tcs',
              name: 'TCS',
              category: 'IT',
              tagline: 'NQT',
              brandColor: '#2563EB',
              overview: 'TCS',
              sourceUrl: 'https://www.tcs.com',
              contentType: 'OFFICIAL',
              verificationStatus: 'VERIFIED',
              lastVerifiedAt: null,
            },
          ],
          roles: [],
          questionsByTopic: {},
          dailyChallenge: null,
          mockTests: [],
        },
      });
    });

    render(
      <Providers>
        <HomePage />
      </Providers>,
    );

    await waitFor(
      () => {
        expect(screen.getByText('Service offline')).toBeInTheDocument();
        expect(
          screen.getByText('Unable to load company preparation tracks right now.'),
        ).toBeInTheDocument();
      },
      { timeout: 5000 },
    );

    failOverview = false;
    const retryButtons = screen.getAllByRole('button', { name: /Retry/i });
    expect(retryButtons.length).toBeGreaterThanOrEqual(1);
    fireEvent.click(retryButtons[0]!);

    await waitFor(() => {
      expect(screen.getByText('TCS')).toBeInTheDocument();
    });
  });
});
