import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Providers } from '@/components/providers';
import AdminDashboardPage from '@/app/admin/page';
import { QuestionEditor } from './question-editor';

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin',
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

const apiFetchMock = vi.fn().mockImplementation((path: string) => {
  if (path === '/admin/dashboard') {
    return Promise.resolve({
      data: {
        config: {
          environment: 'development',
          adminAuthEnabled: false,
          devBypassActive: true,
        },
        stats: {
          totalQuestions: 24,
          publishedQuestions: 24,
          draftQuestions: 0,
          pendingReview: 0,
          totalCompanies: 160,
          totalTopics: 15,
          mcqQuestions: 10,
          codingQuestions: 10,
          questionsAddedToday: 0,
        },
        charts: {
          byDifficulty: [{ key: 'BEGINNER', name: 'Easy', count: 14 }],
          byType: [{ key: 'MCQ', name: 'MCQ', count: 10 }],
          byCompany: [{ slug: 'google', name: 'Google', logoUrl: '/logos/companies/google.svg', count: 6 }],
          overTime: [{ date: '2026-12-01', count: 2 }],
        },
        recentQuestions: [],
      },
    });
  }
  if (path.startsWith('/companies?limit=200')) {
    return Promise.resolve({
      data: [
        { id: 'c1', slug: 'google', name: 'Google', industry: 'IT & Software', logoUrl: '/logos/companies/google.svg', brandColor: '#2563EB', aliases: [] },
        { id: 'c2', slug: 'amazon', name: 'Amazon', industry: 'E-commerce', logoUrl: '/logos/companies/amazon.svg', brandColor: '#D97706', aliases: [] },
      ],
    });
  }
  if (path === '/admin/topics') {
    return Promise.resolve({
      data: [
        {
          id: '11111111-1111-4111-8111-111111111111',
          slug: 'arrays',
          name: 'Arrays',
          category: 'Data Structures',
          description: null,
          parentId: null,
          parentName: null,
          icon: null,
          isActive: true,
          displayOrder: 1,
          questionsCount: 5,
          childrenCount: 0,
        },
      ],
    });
  }
  return Promise.resolve({ data: { id: 'q-new' } });
});

vi.mock('@/lib/api-client', () => ({
  apiFetch: (...args: unknown[]) => apiFetchMock(...args),
}));

describe('PrepForge Admin Panel UI', () => {
  it('renders /admin dashboard directly in dev mode with real stats & dev banner', async () => {
    render(
      <Providers>
        <AdminDashboardPage />
      </Providers>,
    );

    await waitFor(() => {
      expect(screen.getByText('Admin Dashboard')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /Development mode.*password-free/i })).toHaveAttribute('href', '/admin/settings');
      expect(screen.getByText('160')).toBeInTheDocument();
      expect(screen.getByText('Questions by Difficulty')).toBeInTheDocument();
    });
  });

  it('shows a recoverable API error instead of inventing zero counts', async () => {
    apiFetchMock.mockRejectedValueOnce(new Error('Offline'));
    render(<Providers><AdminDashboardPage /></Providers>);
    expect(await screen.findByRole('alert')).toHaveTextContent('Dashboard data is unavailable');
    expect(screen.queryByLabelText('Platform statistics')).not.toBeInTheDocument();
    expect(screen.queryByText(/Development mode/i)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    const metrics = await screen.findByLabelText('Platform statistics');
    expect(within(metrics).getByText('160')).toBeInTheDocument();
    expect(within(metrics).getAllByText('0')).toHaveLength(2);
  });

  it('drills into the correct question filters and switches to activity', async () => {
    render(<Providers><AdminDashboardPage /></Providers>);
    expect(await screen.findByRole('link', { name: /MCQ.*10 questions/ })).toHaveAttribute('href', '/admin/questions?format=MCQ');
    expect(screen.getByRole('link', { name: /Google.*6 questions/ })).toHaveAttribute('href', '/admin/questions?company=google');
    expect(screen.getByRole('link', { name: /Easy.*14/ })).toHaveAttribute('href', '/admin/questions?difficulty=BEGINNER');
    fireEvent.click(screen.getByRole('button', { name: 'Last 14 days' }));
    expect(screen.getByRole('heading', { name: 'Questions Added' })).toBeInTheDocument();
  });

  it('supports multi-company tagging with logos, type switching (MCQ -> Coding), and mobile/desktop preview', async () => {
    render(
      <Providers>
        <QuestionEditor />
      </Providers>,
    );

    await waitFor(() => {
      expect(screen.getByText(/Select Companies \(0 of 2 selected\)/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText(/Select Companies \(0 of 2 selected\)/i));
    fireEvent.click(screen.getByRole('button', { name: /Google/i }));
    fireEvent.click(screen.getByRole('button', { name: /Amazon/i }));

    expect(screen.getByLabelText('Selected companies')).toHaveTextContent('Google');
    expect(screen.getByLabelText('Selected companies')).toHaveTextContent('Amazon');

    // Switch Question Type dynamically to Coding
    fireEvent.change(screen.getByLabelText(/Question Type/i), {
      target: { value: 'CODING' },
    });
    expect(screen.getByLabelText('Constraints')).toBeInTheDocument();
    expect(screen.getByText(/Hidden Case/i)).toBeInTheDocument();

    // Open Student Preview Modal and switch Desktop -> Mobile
    fireEvent.click(screen.getByRole('button', { name: /Preview Student View/i }));
    await waitFor(() => {
      expect(screen.getByText('Student View Preview')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Mobile \(375px\)/i }));
    expect(screen.getByText('Submit Solution (Preview Mode)')).toBeInTheDocument();
  });
});
