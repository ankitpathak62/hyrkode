import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Providers } from '@/components/providers';
import { CompaniesPageClient } from './companies-page-client';
import { CompanyBadge } from './company-badge';
import { CompanyDetailClient } from './company-detail-client';

const mockCard = {
  id: '00000000-0000-0000-0000-000000000001',
  slug: 'tcs',
  name: 'TCS',
  category: 'Service-Based Companies',
  industry: 'IT & Software',
  tagline: 'NQT, Ninja, Digital & Prime hiring tracks',
  brandColor: '#2563EB',
  logoUrl: '/logos/companies/tcs.svg',
  websiteUrl: 'https://www.tcs.com/careers',
  difficulty: 'INTERMEDIATE',
  questionsCount: 9,
  mockTestsCount: 3,
  experiencesCount: 2,
  progressPercent: 25,
  contentType: 'OFFICIAL',
  verificationStatus: 'VERIFIED',
  lastVerifiedAt: '2026-11-15T00:00:00.000Z',
  updatedAt: '2026-11-30T00:00:00.000Z',
};

const apiFetchMock = vi.fn().mockImplementation((path: string) => {
  if (path === '/companies/categories') {
    return Promise.resolve({
      data: [
        { slug: 'all', label: 'All Companies', count: 23 },
        { slug: 'Service-Based Companies', label: 'Service-Based Companies', count: 8 },
      ],
    });
  }
  if (path === '/companies/filters') {
    return Promise.resolve({
      data: {
        totalCompanies: 160,
        categoriesCount: 7,
        categories: [
          { value: 'Service-Based Companies', label: 'Service-Based Companies', count: 12 },
        ],
        companyTypes: [
          { value: 'MNC', label: 'MNC', count: 140 },
          { value: 'Indian Companies', label: 'Indian Companies', count: 18 },
        ],
        businessModels: [
          { value: 'Product-Based', label: 'Product-Based', count: 110 },
          { value: 'Service-Based', label: 'Service-Based', count: 14 },
        ],
        industries: [{ value: 'IT & Software', label: 'IT & Software', count: 90 }],
        hiringTypes: [{ value: 'Fresher Hiring', label: 'Fresher Hiring', count: 80 }],
      },
    });
  }
  if (path.startsWith('/companies/search')) {
    return Promise.resolve({
      data: [
        {
          id: 'c-1',
          slug: 'tcs',
          name: 'TCS',
          category: 'Service-Based Companies',
          industry: 'IT & Software',
          companyType: 'MNC',
          logoUrl: '/logos/companies/tcs.svg',
          brandColor: '#2563EB',
          aliases: ['Tata Consultancy Services'],
          questionsCount: 9,
        },
      ],
    });
  }
  if (path === '/companies/tcs') {
    return Promise.resolve({
      data: {
        ...mockCard,
        overview: 'TCS recruits across Ninja, Digital, and Prime tracks.',
        hiringRoles: ['Ninja Developer', 'Digital Software Engineer'],
        sourceUrl: 'https://www.tcs.com/careers',
        selectionProcess: [
          { step: 1, title: 'Registration & Application', description: 'Apply via NextStep.', label: 'OFFICIAL' },
        ],
        examPatterns: {
          driveName: 'TCS NQT Pattern',
          sourceUrl: 'https://www.tcs.com/careers',
          lastVerifiedAt: '2026-11-15',
          label: 'REPORTED',
          verificationNote: 'Candidate-reported structure.',
          sections: [
            { sectionName: 'Numerical Ability', numQuestions: 20, durationMinutes: 25, questionType: 'MCQ', marks: 20, negativeMarking: 0 },
          ],
        },
        modules: [
          {
            key: 'aptitude',
            title: 'Aptitude Preparation',
            topics: ['Time and Work'],
            practiceCategorySlug: 'aptitude',
            availableQuestions: 2,
            solvedQuestions: 1,
            completionPercent: 50,
          },
        ],
        questions: [],
        mockTests: [
          {
            id: 'mt-1',
            slug: 'tcs-nqt-mock-test',
            title: 'TCS NQT Full Mock Test',
            description: 'Timed mock',
            instructions: 'Read instructions',
            durationMinutes: 30,
            totalQuestions: 5,
            totalMarks: 25,
            negativeMarking: 0,
            difficulty: 'INTERMEDIATE',
            sections: [{ name: 'Numerical', questions: 2 }],
            previousScore: null,
            previousMaxScore: null,
          },
        ],
        interviewExperiences: [
          {
            id: 'exp-1',
            jobRole: 'Digital Software Engineer',
            hiringYear: 2026,
            rounds: ['TCS NQT', 'Technical Interview'],
            summary: 'Asked HashMap and SQL joins.',
            difficultyRating: 'Medium',
            candidateLabel: 'Anonymous Candidate',
            isCandidateSubmitted: true,
            createdAt: '2026-11-30T00:00:00.000Z',
          },
        ],
        preparationProgress: {
          overallPercent: 25,
          aptitudePercent: 50,
          reasoningPercent: 0,
          verbalPercent: 0,
          codingPercent: 0,
          technicalPercent: 0,
          mockTestsCompleted: 0,
          questionsSolved: 1,
          nextRecommendedSlug: null,
        },
        roadmapTemplates: {
          BEGINNER: [{ phase: 'Days 1–4', title: 'Aptitude Basics', focus: 'Percentages' }],
          INTERMEDIATE: [{ phase: 'Days 1–3', title: 'Speed Aptitude', focus: 'Timed drills' }],
          ADVANCED: [{ phase: 'Days 1–2', title: 'Prime Coding', focus: 'Graphs & DP' }],
        },
      },
    });
  }
  return Promise.resolve({
    data: [mockCard],
    meta: { page: 1, limit: 12, total: 1, totalPages: 1 },
  });
});

vi.mock('@/lib/api-client', () => ({
  apiFetch: (...args: unknown[]) => apiFetchMock(...args),
}));

describe('Company Preparation Views', () => {
  it('renders company directory, categories, and switches category tab', async () => {
    render(
      <Providers>
        <CompaniesPageClient />
      </Providers>,
    );

    await waitFor(() => {
      expect(screen.getByText('TCS')).toBeInTheDocument();
      expect(screen.getByText('View Preparation')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('tab', { name: /Service-Based Companies/i }));
    await waitFor(() => {
      expect(apiFetchMock).toHaveBeenCalledWith(
        expect.stringContaining('Service-Based+Companies'),
      );
    });
  });

  it('renders TCS detail page sections including exam pattern, mock test, and experiences', async () => {
    render(
      <Providers>
        <CompanyDetailClient slug="tcs" />
      </Providers>,
    );

    await waitFor(() => {
      expect(screen.getByText('TCS Preparation')).toBeInTheDocument();
      expect(screen.getByText('Numerical Ability')).toBeInTheDocument();
      expect(screen.getByText('TCS NQT Full Mock Test')).toBeInTheDocument();
      expect(screen.getByText(/Candidate-Submitted/i)).toBeInTheDocument();
    });
  });

  it('shows local logos by default and rejects remote or unsafe image paths', () => {
    vi.stubEnv('NEXT_PUBLIC_APPROVED_LOGOS', '');
    const { rerender } = render(<CompanyBadge name="Google" logoUrl="/logos/companies/google.svg" />);
    expect(screen.getByRole('img', { name: 'Google logo' })).toBeInTheDocument();
    for (const path of ['https://example.org/logo.svg','/logos/companies/../../index.svg','/logos/companies/test.html']) {
      rerender(<CompanyBadge name="Google" logoUrl={path} />);
      expect(screen.queryByRole('img', { name: 'Google logo' })).toBeNull();
    }
    vi.unstubAllEnvs();
  });

  it('respects a restricted logo list when one is configured', () => {
    vi.stubEnv('NEXT_PUBLIC_APPROVED_LOGOS', 'google');
    render(<CompanyBadge name="TCS" logoUrl="/logos/companies/tcs.svg" />);
    expect(screen.queryByRole('img', { name: 'TCS logo' })).toBeNull();
    vi.unstubAllEnvs();
  });

  it('renders approved company logo with object-contain and falls back cleanly after retry failure', () => {
    vi.stubEnv('NEXT_PUBLIC_APPROVED_LOGOS', 'tcs');
    render(
      <CompanyBadge
        name="TCS"
        brandColor="#2563EB"
        logoUrl="/logos/companies/tcs.svg"
        size="md"
      />,
    );

    const img = screen.getByRole('img', { name: 'TCS logo' }) as HTMLImageElement;
    expect(img).toHaveAttribute('src', '/logos/companies/tcs.svg');
    expect(img.className).toContain('object-contain');

    // First error triggers retry
    fireEvent.error(img);
    expect(screen.getByRole('img', { name: 'TCS logo' })).toHaveAttribute(
      'src',
      '/logos/companies/tcs.svg?retry=1',
    );

    // Second error falls back cleanly to branded text badge without broken image icon
    fireEvent.error(screen.getByRole('img', { name: 'TCS logo' }));
    expect(screen.queryByRole('img', { name: 'TCS logo' })).toBeNull();
    expect(screen.getByLabelText('TCS badge')).toHaveTextContent('T');
    vi.unstubAllEnvs();
  });

  it('displays 160-directory metrics, multi-filter dropdowns, removable chips, and Clear All', async () => {
    render(
      <Providers>
        <CompaniesPageClient />
      </Providers>,
    );

    await waitFor(() => {
      expect(screen.getByText('160')).toBeInTheDocument();
      expect(screen.getByText('Total Companies')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Company Type/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Company Type/i }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Indian Companies/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Indian Companies/i }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Type: Indian Companies/i })).toBeInTheDocument();
      expect(apiFetchMock).toHaveBeenCalledWith(
        expect.stringContaining('companyType=Indian+Companies'),
      );
    });

    fireEvent.click(screen.getAllByRole('button', { name: /Clear All/i })[0]!);
    await waitFor(() => {
      expect(screen.queryByRole('button', { name: /Type: Indian Companies/i })).toBeNull();
    });
  });
});
