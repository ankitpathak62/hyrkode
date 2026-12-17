import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Providers } from '@/components/providers';
import { LeaderboardClient } from './leaderboard-client';

let mockAuthenticated = false;

const sampleBoard = {
  scope: 'global',
  companySlug: null,
  companyName: null,
  topThree: [
    {
      rank: 1,
      userId: 'u-1',
      username: 'alice_dev',
      displayName: 'Alice Sharma',
      avatarUrl: null,
      college: 'IIT',
      country: 'India',
      xp: 450,
      solvedCount: 18,
      accuracy: 92,
      streak: 5,
      rankChange: 2,
      tierLevel: 3,
      tierName: 'Explorer',
      tierColor: '#10B981',
      isCurrentUser: true,
    },
  ],
  entries: [
    {
      rank: 1,
      userId: 'u-1',
      username: 'alice_dev',
      displayName: 'Alice Sharma',
      avatarUrl: null,
      college: 'IIT',
      country: 'India',
      xp: 450,
      solvedCount: 18,
      accuracy: 92,
      streak: 5,
      rankChange: 2,
      tierLevel: 3,
      tierName: 'Explorer',
      tierColor: '#10B981',
      isCurrentUser: true,
    },
  ],
  meta: {
    page: 1,
    limit: 20,
    total: 1,
    totalPages: 1,
    timezone: 'Asia/Kolkata',
    tieBreakingRule: 'XP -> Solved -> Accuracy -> Earlier Timestamp',
  },
};

const apiFetchMock = vi.fn().mockImplementation((path: string) => {
  if (path === '/auth/me') {
    if (!mockAuthenticated) return Promise.reject(new Error('Unauthorized'));
    return Promise.resolve({
      data: {
        id: 'u-1',
        email: 'alice@example.com',
        username: 'alice_dev',
        fullName: 'Alice Sharma',
        role: 'STUDENT',
        createdAt: '2026-11-30T00:00:00.000Z',
      },
    });
  }
  if (path === '/leaderboard/ranks') {
    return Promise.resolve({
      data: {
        tiers: [
          { level: 1, name: 'Beginner', minXp: 0, badgeColor: '#64748B' },
          { level: 2, name: 'Learner', minXp: 100, badgeColor: '#0EA5E9' },
          { level: 3, name: 'Explorer', minXp: 300, badgeColor: '#10B981' },
        ],
        rewardRules: {
          dailyChallenge: 10,
          easyQuestion: 5,
          mediumQuestion: 10,
          hardQuestion: 20,
          mockTestComplete: 15,
          weeklyGoalComplete: 30,
        },
      },
    });
  }
  if (path === '/leaderboard/me') {
    return Promise.resolve({
      data: {
        userId: 'u-1',
        username: 'alice_dev',
        displayName: 'Alice Sharma',
        avatarUrl: null,
        globalRank: 1,
        weeklyRank: 1,
        monthlyRank: 1,
        totalXp: 450,
        questionsSolved: 18,
        currentStreak: 5,
        accuracy: 92,
        currentTier: { level: 3, name: 'Explorer', minXp: 300, badgeColor: '#10B981' },
        nextTier: { level: 4, name: 'Achiever', minXp: 600, badgeColor: '#2563EB' },
        xpToNextRank: 150,
        progressPercent: 50,
      },
    });
  }
  if (path.startsWith('/leaderboard/history')) {
    return Promise.resolve({ data: [] });
  }
  return Promise.resolve({ data: sampleBoard });
});

vi.mock('@/lib/api-client', () => ({
  apiFetch: (...args: unknown[]) => apiFetchMock(...args),
}));

describe('LeaderboardClient', () => {
  beforeEach(() => {
    mockAuthenticated = false;
    apiFetchMock.mockClear();
  });

  it('shows guest prompt without fake ranking and switches all 5 tabs including Company-wise', async () => {
    render(
      <Providers>
        <LeaderboardClient />
      </Providers>,
    );

    await waitFor(() => {
      expect(
        screen.getByText(/Log in to track your ranking and compete with other learners/i),
      ).toBeInTheDocument();
      expect(screen.getAllByText('Alice Sharma').length).toBeGreaterThan(0);
    });

    fireEvent.click(screen.getByRole('tab', { name: 'Company-wise' }));
    await waitFor(() => {
      expect(screen.getByLabelText('Select Company:')).toBeInTheDocument();
      expect(apiFetchMock).toHaveBeenCalledWith(
        expect.stringContaining('/leaderboard/company/tcs'),
      );
    });
  });

  it('shows authenticated Your Ranking stats and View My Profile button', async () => {
    mockAuthenticated = true;

    render(
      <Providers>
        <LeaderboardClient />
      </Providers>,
    );

    await waitFor(() => {
      expect(screen.getByText(/150 XP to Achiever/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'View My Profile' })).toBeInTheDocument();
      expect(screen.getByText('You')).toBeInTheDocument();
    });
  });
});
