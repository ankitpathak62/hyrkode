import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Providers } from '@/components/providers';
import { DashboardExperience } from './dashboard-experience';

vi.mock('@/lib/api-client', () => ({
  apiFetch: vi.fn().mockImplementation((path: string) => {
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
            sourceUrl: null,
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
        questionsByTopic: {
          coding: [
            {
              id: '00000000-0000-0000-0000-000000000003',
              slug: 'two-sum-indices',
              title: 'Two Sum',
              shortPreview: 'Find two numbers adding up to target.',
              format: 'CODING',
              difficulty: 'BEGINNER',
              topicSlug: 'coding',
              topicName: 'Coding & DSA',
              tags: ['Array'],
              isDailyChallenge: true,
            },
          ],
          aptitude: [
            {
              id: '00000000-0000-0000-0000-000000000004',
              slug: 'trains-speed',
              title: 'Relative Speed of Two Trains',
              shortPreview: 'Compute train crossing time.',
              format: 'MCQ',
              difficulty: 'BEGINNER',
              topicSlug: 'aptitude',
              topicName: 'Quantitative Aptitude',
              tags: ['Speed'],
              isDailyChallenge: false,
            },
          ],
        },
        dailyChallenge: {
          id: '00000000-0000-0000-0000-000000000003',
          slug: 'two-sum-indices',
          title: 'Two Sum',
          shortPreview: 'Find two numbers adding up to target.',
          format: 'CODING',
          difficulty: 'BEGINNER',
          topicSlug: 'coding',
          topicName: 'Coding & DSA',
          tags: ['Array'],
          isDailyChallenge: true,
        },
        mockTests: [
          {
            id: '00000000-0000-0000-0000-000000000005',
            slug: 'tcs-nqt-mock-test',
            title: 'TCS NQT Mock Test',
            description: 'Simulated test',
            companyName: 'TCS',
            companySlug: 'tcs',
            durationMinutes: 90,
            totalQuestions: 60,
            totalMarks: 100,
            difficulty: 'INTERMEDIATE',
          },
        ],
      },
    });
  }),
}));

describe('DashboardExperience', () => {
  it('renders progress, companies, mock test, daily challenge, and switches practice tabs', async () => {
    render(
      <Providers>
        <DashboardExperience />
      </Providers>,
    );

    await waitFor(() => {
      expect(screen.getByText('Two Sum')).toBeInTheDocument();
      expect(screen.getByText('TCS NQT Mock Test')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('tab', { name: 'Aptitude' }));
    expect(screen.getByText('Relative Speed of Two Trains')).toBeInTheDocument();
  });
});
