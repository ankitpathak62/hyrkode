import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Providers } from '@/components/providers';
import HomePage from './page';

vi.mock('@/lib/api-client', () => ({
  apiFetch: vi.fn().mockImplementation((path: string) => {
    if (path === '/auth/me') {
      return Promise.reject(new Error('Unauthorized'));
    }
    if (path === '/health') {
      return Promise.resolve({
        status: 'ok',
        service: 'prepforge-api',
        version: '0.1.0',
        timestamp: '2026-11-30T00:00:00.000Z',
        dependencies: { postgres: 'up', redis: 'up' },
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
  }),
}));

describe('HomePage', () => {
  it('renders hero, navigation, companies, and career path filters', async () => {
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

    await waitFor(() => {
      expect(screen.getByText('TCS')).toBeInTheDocument();
      expect(screen.getByText('Full Stack Developer')).toBeInTheDocument();
    });
  });
});
