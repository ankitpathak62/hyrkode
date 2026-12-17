import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Providers } from '@/components/providers';
import { PracticePageClient } from './practice-page-client';

const mockQuestions = [
  {
    id: '00000000-0000-0000-0000-000000000001',
    slug: 'two-sum-indices',
    title: 'Two Sum',
    shortPreview: 'Find two distinct array indices.',
    format: 'CODING',
    difficulty: 'BEGINNER',
    categorySlug: 'dsa',
    topicSlug: 'arrays',
    topicName: 'Arrays',
    tags: ['Arrays'],
    companySlugs: ['google', 'tcs'],
    acceptanceRate: 85,
    solveCount: 14200,
    timeEstimateSec: 900,
    isDailyChallenge: true,
    userStatus: 'UNSOLVED',
    isBookmarked: false,
  },
  {
    id: '00000000-0000-0000-0000-000000000002',
    slug: 'time-and-work-efficiency',
    title: 'Time and Work',
    shortPreview: 'Two-worker aptitude problem.',
    format: 'MCQ',
    difficulty: 'INTERMEDIATE',
    categorySlug: 'aptitude',
    topicSlug: 'aptitude',
    topicName: 'Quantitative Ability',
    tags: ['Aptitude'],
    companySlugs: ['tcs'],
    acceptanceRate: 74,
    solveCount: 6400,
    timeEstimateSec: 150,
    isDailyChallenge: false,
    userStatus: 'SOLVED',
    isBookmarked: true,
  },
];

const apiFetchMock = vi.fn().mockImplementation((path: string) => {
  if (path === '/practice/categories') {
    return Promise.resolve({
      data: [
        { slug: 'all', label: 'All Questions', count: 2 },
        { slug: 'aptitude', label: 'Aptitude', count: 1 },
        { slug: 'dsa', label: 'Data Structures & Algorithms', count: 1 },
      ],
    });
  }
  if (path === '/practice/progress') {
    return Promise.resolve({
      data: {
        dailyStreak: 1,
        solvedCount: 1,
        attemptedCount: 0,
        totalQuestions: 2,
        weeklyGoalTarget: 10,
        weeklySolvedCount: 1,
        overallAccuracy: 100,
        byDifficulty: {
          beginner: { solved: 0, total: 1 },
          intermediate: { solved: 1, total: 1 },
          advanced: { solved: 0, total: 0 },
        },
        dailyChallenge: mockQuestions[0],
        recommended: [mockQuestions[0]],
      },
    });
  }
  if (path.includes('/bookmark')) {
    return Promise.resolve({ data: { isBookmarked: true } });
  }
  return Promise.resolve({
    data: path.includes('category=aptitude') ? [mockQuestions[1]] : mockQuestions,
    meta: {
      page: 1,
      limit: 8,
      total: path.includes('category=aptitude') ? 1 : 2,
      totalPages: 1,
      summary: { totalQuestions: 2, solvedQuestions: 1, availableQuestions: 2 },
    },
  });
});

vi.mock('@/lib/api-client', () => ({
  apiFetch: (...args: unknown[]) => apiFetchMock(...args),
}));

describe('PracticePageClient', () => {
  it('renders categories, filters, progress sidebar, and switches category tabs', async () => {
    render(
      <Providers>
        <PracticePageClient />
      </Providers>,
    );

    await waitFor(() => {
      expect(screen.getAllByText('Two Sum').length).toBeGreaterThan(0);
      expect(screen.getByText('Time and Work')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('tab', { name: /Aptitude/i }));

    await waitFor(() => {
      expect(apiFetchMock).toHaveBeenCalledWith(
        expect.stringContaining('category=aptitude'),
      );
    });
  });

  it('toggles bookmark via API mutation', async () => {
    render(
      <Providers>
        <PracticePageClient />
      </Providers>,
    );

    await waitFor(() => {
      expect(screen.getByLabelText('Bookmark Two Sum')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByLabelText('Bookmark Two Sum'));

    await waitFor(() => {
      expect(apiFetchMock).toHaveBeenCalledWith(
        '/practice/questions/two-sum-indices/bookmark',
        { method: 'POST' },
      );
    });
  });
});
