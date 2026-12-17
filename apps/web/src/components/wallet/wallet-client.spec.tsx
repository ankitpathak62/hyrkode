import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Providers } from '@/components/providers';
import { WalletClient } from './wallet-client';

vi.mock('next/navigation', () => ({
  usePathname: () => '/wallet',
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
}));

const apiFetchMock = vi.fn().mockImplementation((path: string) => {
  if (path === '/wallet') {
    return Promise.resolve({
      data: {
        userId: 'u-1',
        totalEarned: 150,
        availableBalance: 120,
        redeemedPoints: 30,
        reservedPoints: 0,
        rewardedQuestionsCount: 7,
        rewardRules: { easyPoints: 10, mediumPoints: 20, hardPoints: 30 },
        updatedAt: '2026-12-01T00:00:00.000Z',
      },
    });
  }
  if (path === '/wallet/rewards') {
    return Promise.resolve({
      data: [
        {
          id: '00000000-0000-0000-0000-000000000101',
          slug: 'badge-100',
          title: 'Verified Coder Pack',
          description: 'Certificate & badge',
          pointsRequired: 100,
          rewardType: 'CERTIFICATION',
          availability: null,
          requiresManualApproval: false,
          isActive: true,
          canRedeem: true,
          pointsShortfall: 0,
        },
        {
          id: '00000000-0000-0000-0000-000000000102',
          slug: 'voucher-250',
          title: 'Mock Interview Voucher',
          description: '1-on-1 feedback',
          pointsRequired: 250,
          rewardType: 'VOUCHER',
          availability: 10,
          requiresManualApproval: true,
          isActive: true,
          canRedeem: false,
          pointsShortfall: 130,
        },
      ],
    });
  }
  if (path.startsWith('/wallet/transactions')) {
    return Promise.resolve({
      data: [
        {
          id: 'tx-11111111',
          userId: 'u-1',
          type: 'CODING_REWARD',
          points: 10,
          balanceAfter: 120,
          description: 'Solved Two Sum (Easy)',
          relatedQuestionId: 'q-1',
          relatedQuestionTitle: 'Two Sum',
          relatedQuestionSlug: 'two-sum-indices',
          relatedRedemptionId: null,
          idempotencyKey: 'reward:u-1:q-1',
          createdAt: '2026-12-01T00:00:00.000Z',
        },
      ],
      meta: { total: 1, page: 1, totalPages: 1 },
    });
  }
  if (path === '/wallet/redemptions') {
    return Promise.resolve({ data: [] });
  }
  if (path === '/wallet/redeem') {
    return Promise.resolve({
      data: {
        id: 'red-1',
        userId: 'u-1',
        rewardId: '00000000-0000-0000-0000-000000000101',
        rewardTitle: 'Verified Coder Pack',
        pointsReserved: 100,
        status: 'COMPLETED',
        adminNote: null,
        requestedAt: '2026-12-01T00:00:00.000Z',
        processedAt: '2026-12-01T00:00:00.000Z',
      },
    });
  }
  return Promise.resolve({ data: {} });
});

vi.mock('@/lib/api-client', () => ({
  apiFetch: (...args: unknown[]) => apiFetchMock(...args),
}));

describe('WalletClient', () => {
  beforeEach(() => {
    apiFetchMock.mockClear();
  });

  it('displays permanent balance, shortfall state, confirms redemption, and renders transaction history', async () => {
    render(
      <Providers>
        <WalletClient />
      </Providers>,
    );

    expect(await screen.findByText('120')).toBeInTheDocument();
    expect(screen.getByText('150')).toBeInTheDocument();
    expect(screen.getByText(/Need 130 more points to redeem/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Insufficient Points \(130 short\)/i }),
    ).toBeDisabled();

    // Redeem affordable 100-point reward
    fireEvent.click(screen.getByRole('button', { name: 'Redeem Reward' }));
    expect(
      await screen.findByText('Confirm Reward Redemption'),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Confirm Redemption' }));

    await waitFor(() => {
      expect(apiFetchMock).toHaveBeenCalledWith(
        '/wallet/redeem',
        expect.objectContaining({ method: 'POST' }),
      );
    });

    // Switch to Transaction History tab
    fireEvent.click(screen.getByRole('tab', { name: 'Transaction History' }));
    expect(await screen.findByText('Solved Two Sum (Easy)')).toBeInTheDocument();
    expect(screen.getByText('+10')).toBeInTheDocument();
  });
});
