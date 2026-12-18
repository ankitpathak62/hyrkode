import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Providers } from '@/components/providers';
import { PracticePageClient } from './practice-page-client';

const mockQuestions = [
  {
    id: '00000000-0000-0000-0000-000000000001',
    serialNumber: 1,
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
    averageSolveSec: null,
    isDailyChallenge: true,
    userStatus: 'UNSOLVED',
    isBookmarked: false,
  },
  {
    id: '00000000-0000-0000-0000-000000000002',
    serialNumber: 2,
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
    acceptanceRate: null,
    solveCount: 0,
    averageSolveSec: null,
    isDailyChallenge: false,
    userStatus: 'SOLVED',
    isBookmarked: true,
  },
];

const apiFetchMock = vi.fn().mockImplementation((path: string) => {
  if (path === '/auth/me') return Promise.resolve({ data: null });
  if (path === '/practice/filters') return Promise.resolve({ data: { topics: [], companies: [] } });
  if (path.includes('category=dsa')) {
    const second = path.includes('page=2');
    return Promise.resolve({
      data: [mockQuestions[second ? 1 : 0]],
      meta: { page: second ? 2 : 1, limit: 1, total: 2, totalPages: 2 },
    });
  }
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
  beforeEach(() => {
    window.history.replaceState(null, '', '/practice');
    apiFetchMock.mockClear();
  });

  afterEach(() => vi.unstubAllGlobals());

  it('appends the next page once when the end enters view, keeping the active category', async () => {
    let enter: (() => void) | undefined;
    vi.stubGlobal('IntersectionObserver', class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        enter = () => callback([{ isIntersecting: true }]);
      }
      observe() {}
      disconnect() {}
    });
    window.history.replaceState(null, '', '/practice?category=dsa');
    const { container } = render(<Providers><PracticePageClient /></Providers>);
    await screen.findByLabelText('Bookmark Two Sum');
    expect(container.querySelectorAll('[data-slug]')).toHaveLength(1);
    act(() => { enter?.(); enter?.(); });
    await screen.findByText('2. Time and Work');
    expect(container.querySelectorAll('[data-slug]')).toHaveLength(2);
    expect(apiFetchMock.mock.calls.filter(([url]) => url.includes('category=dsa&limit=20&page=2'))).toHaveLength(1);
    expect(container.querySelectorAll('.pr-row[data-slug] .pr-time')[0]).toHaveTextContent('—');
    expect(container.querySelectorAll('.pr-row[data-slug] .pr-rate')[1]).toHaveTextContent('—');
    expect(screen.queryByText(/Load more questions/)).not.toBeInTheDocument();

    const page1Btn = screen.getByRole('button', { name: 'Page 1' });
    const page2Btn = screen.getByRole('button', { name: 'Page 2' });
    expect(page1Btn).toHaveAttribute('aria-current', 'page');
    expect(page2Btn).not.toHaveAttribute('aria-current');
    fireEvent.click(page2Btn);
    expect(page2Btn).toHaveAttribute('aria-current', 'page');
    expect(page1Btn).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('status')).toHaveTextContent('2 of 2 questions · Page 2 of 2');
  });

  it('renders categories, filters, progress sidebar, and switches category tabs', async () => {
    render(
      <Providers>
        <PracticePageClient />
      </Providers>,
    );

    await waitFor(() => {
      expect(screen.getAllByText(/Two Sum/).length).toBeGreaterThan(0);
      expect(screen.getByText('1. Two Sum')).toBeInTheDocument();
      expect(screen.getByText('2. Time and Work')).toBeInTheDocument();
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
    expect(await screen.findByLabelText('Remove bookmark for Two Sum')).toHaveAttribute('aria-pressed', 'true');

    await waitFor(() => {
      expect(apiFetchMock).toHaveBeenCalledWith(
        '/practice/questions/two-sum-indices/bookmark',
        { method: 'POST' },
      );
    });
  });

  it('shows calendar tick only when POTD is solved and green check on solved POTD and regular rows', async () => {
    const todayKey = new Date().toISOString().slice(0, 10);
    apiFetchMock.mockImplementation((path: string) => {
      if (path === '/auth/me') return Promise.resolve({ data: null });
      if (path === '/practice/filters') return Promise.resolve({ data: { topics: [], companies: [] } });
      if (path === '/practice/categories') {
        return Promise.resolve({
          data: [{ slug: 'all', label: 'All Questions', count: 2 }],
        });
      }
      if (path === '/practice/progress') {
        return Promise.resolve({
          data: {
            dailyStreak: 1,
            solvedCount: 2,
            attemptedCount: 0,
            totalQuestions: 2,
            weeklyGoalTarget: 10,
            weeklySolvedCount: 2,
            overallAccuracy: 100,
            solvedDays: [todayKey],
            potdSolvedDays: [todayKey],
            dailyChallengeCompletedToday: true,
            byDifficulty: {
              beginner: { solved: 1, total: 1 },
              intermediate: { solved: 1, total: 1 },
              advanced: { solved: 0, total: 0 },
            },
            dailyChallenge: {
              ...mockQuestions[0],
              userStatus: 'SOLVED',
              dailyChallengeCompleted: true,
            },
            recommended: [],
          },
        });
      }
      return Promise.resolve({
        data: [
          { ...mockQuestions[0], userStatus: 'SOLVED', dailyChallengeCompleted: true },
          mockQuestions[1],
        ],
        meta: { page: 1, limit: 20, total: 2, totalPages: 1 },
      });
    });

    const { container } = render(
      <Providers>
        <PracticePageClient />
      </Providers>,
    );

    await screen.findByText('1. Two Sum');
    expect(screen.getByText('Topic')).toBeInTheDocument();
    expect(screen.getByText('Arrays')).toBeInTheDocument();
    expect(screen.getByText('Quantitative Ability')).toBeInTheDocument();
    expect(screen.getAllByLabelText('Solved')).toHaveLength(2);
    expect(screen.getByText('Problem of the Day solved')).toBeInTheDocument();
    const solvedCalendarCell = container.querySelector(`time[dateTime="${todayKey}"]`);
    expect(solvedCalendarCell).toHaveAttribute('data-potd-solved', 'true');
  });
});
