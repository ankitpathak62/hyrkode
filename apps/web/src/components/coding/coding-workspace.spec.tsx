import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DifficultyLevel,
  QuestionFormat,
  SUPPORTED_CODE_LANGUAGE_ORDER,
  type CodeLanguageConfigDto,
  type PracticeQuestionDetail,
} from '@hyrkode/shared';
import { QuestionWorkspace } from '@/components/practice/question-workspace';
import { CodingProblem } from '@/components/practice/coding-problem';
import { Providers } from '@/components/providers';
import { CodingWorkspace } from './coding-workspace';

const pushMock = vi.fn();

vi.mock('next/navigation', () => ({
  usePathname: () => '/practice/two-sum-indices',
  useRouter: () => ({ push: pushMock, replace: vi.fn(), prefetch: vi.fn() }),
}));

let mockAuthUser: {
  id: string;
  email: string;
  username: string;
  fullName: string;
  role: string;
  createdAt: string;
} | null = null;

const SAMPLE_LANGUAGES: CodeLanguageConfigDto[] =
  SUPPORTED_CODE_LANGUAGE_ORDER.map((key, idx) => ({
    key,
    displayName:
      key === 'cpp'
        ? 'C++'
        : key === 'csharp'
          ? 'C#'
          : key === 'javascript'
            ? 'JavaScript'
            : key === 'typescript'
              ? 'TypeScript'
              : key === 'php'
                ? 'PHP'
                : key.charAt(0).toUpperCase() + key.slice(1),
    displayOrder: idx + 1,
    compilerVersion:
      key === 'python'
        ? '3.14.0'
        : key === 'javascript'
          ? 'Node.js 22.08.0'
          : '1.0',
    monacoLanguage: key === 'cpp' ? 'cpp' : key === 'csharp' ? 'csharp' : key,
    fileExtension: key,
    defaultStarterCode: `// default ${key}`,
    isEnabled: true,
    availabilityMessage: null,
    limits: {
      cpuTimeLimitSec: 2,
      wallTimeLimitSec: 5,
      memoryLimitKb: 262144,
      maxSourceBytes: 65536,
      maxStdinBytes: 32768,
    },
  }));

const apiFetchMock = vi.fn().mockImplementation((path: string) => {
  if (path === '/auth/me') {
    if (!mockAuthUser) return Promise.reject(new Error('Unauthorized'));
    return Promise.resolve({ data: mockAuthUser });
  }
  if (path === '/code/languages') {
    return Promise.resolve({ data: SAMPLE_LANGUAGES });
  }
  if (path.startsWith('/code/submissions/history')) {
    return Promise.resolve({ data: [] });
  }
  if (path === '/code/run') {
    return Promise.resolve({
      data: {
        id: 'sub-run-1',
        questionSlug: 'two-sum-indices',
        questionTitle: 'Two Sum',
        language: 'python',
        languageName: 'Python',
        compilerVersion: '3.14.0',
        executionType: 'RUN',
        status: 'ACCEPTED',
        stdout: '[0,1]\n',
        stderr: null,
        compileOutput: null,
        executionTimeSec: 0.04,
        memoryKb: 14000,
        passedCount: 1,
        totalCount: 1,
        testResults: [
          {
            index: 1,
            isSample: true,
            isHidden: false,
            passed: true,
            status: 'ACCEPTED',
            executionTimeSec: 0.04,
            memoryKb: 14000,
            input: '4\n2 7 11 15\n9',
            expectedOutput: '[0,1]',
            actualOutput: '[0,1]',
            stderr: null,
          },
        ],
        createdAt: '2026-12-01T00:00:00.000Z',
        completedAt: '2026-12-01T00:00:01.000Z',
      },
    });
  }
  return Promise.resolve({ data: {} });
});

vi.mock('@/lib/api-client', () => ({
  apiFetch: (...args: unknown[]) => apiFetchMock(...args),
}));

describe('CodingWorkspace (10 Languages + Guest Execution Gate)', () => {
  beforeEach(() => {
    mockAuthUser = null;
    pushMock.mockReset();
    apiFetchMock.mockClear();
    sessionStorage.clear();
  });

  it('keeps one editor and its draft across problem tabs, resize and focus mode', async () => {
    const question: PracticeQuestionDetail = {
      id: 'q-1', slug: 'two-sum-indices', format: QuestionFormat.CODING, title: 'Two Sum',
      categorySlug: 'dsa', topicSlug: 'arrays', topicName: 'Arrays',
      difficulty: DifficultyLevel.BEGINNER, tags: [], companySlugs: [],
      statement: 'Problem text', options: null, shortPreview: null, explanation: null,
      userStatus: 'UNSOLVED', isBookmarked: false, isDailyChallenge: false,
      averageSolveSec: null, lastAttempt: null,
      starterCode: { python: '# starter' }, acceptanceRate: null, solveCount: 0,
      sampleCases: [{ input: 'A', output: 'B' }, { input: 'C', output: 'D' }],
    };
    render(
      <Providers>
        <QuestionWorkspace question={question} problem={<p>Problem text</p>} answer={null}
          solveTime={() => 5} bookmarkPending={false} onBookmark={vi.fn()}>
          {null}
        </QuestionWorkspace>
      </Providers>,
    );
    await screen.findByText('3.14.0');
    const editor = screen.getByLabelText('Solution code editor');
    const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
    click('Code');
    fireEvent.change(editor, { target: { value: 'print(42)' } });
    click('Problem');
    click('Editorial');
    expect(screen.getByText('Editorial locked')).toBeInTheDocument();
    click('Description');
    click('Code');
    click('Case 2');
    expect(screen.getByText('D')).toBeInTheDocument();
    const splitter = screen.getByRole('separator', { name: 'Resize problem panel' });
    fireEvent.keyDown(splitter, { key: 'ArrowRight' });
    expect(splitter).toHaveAttribute('aria-valuenow', '48');
    click('Expand editor');
    click('Collapse test panel');
    click('Show test panel');
    click('Restore split view');
    expect(screen.getByLabelText('Solution code editor')).toBe(editor);
    expect(editor).toHaveValue('print(42)');
    click('Run Code');
    expect(await screen.findByText('Login Required')).toBeInTheDocument();
    expect(apiFetchMock.mock.calls.some(([p]) => p === '/code/run')).toBe(false);
  });

  it('lists all 10 languages in exact order and preserves code across language switches', async () => {
    render(
      <Providers>
        <CodingWorkspace slug="two-sum-indices" />
      </Providers>,
    );

    const selectorBtn = await screen.findByRole('button', {
      name: /Select programming language/i,
    });
    fireEvent.click(selectorBtn);

    const options = screen.getAllByRole('option');
    expect(options).toHaveLength(10);
    expect(options.map((el) => el.textContent)).toEqual([
      expect.stringContaining('C'),
      expect.stringContaining('C++'),
      expect.stringContaining('Java'),
      expect.stringContaining('Python'),
      expect.stringContaining('JavaScript'),
      expect.stringContaining('TypeScript'),
      expect.stringContaining('C#'),
      expect.stringContaining('Go'),
      expect.stringContaining('PHP'),
      expect.stringContaining('Rust'),
    ]);

    // Select Rust, type code, switch to Python, switch back to Rust -> code preserved
    fireEvent.click(options[9]!);
    const editor = screen.getByLabelText('Solution code editor') as HTMLTextAreaElement;
    expect(editor.getAttribute('data-monaco-language')).toBe('rust');
    fireEvent.change(editor, { target: { value: 'fn main() { println!("saved"); }' } });

    fireEvent.click(screen.getByRole('button', { name: /Select programming language/i }));
    fireEvent.click(screen.getAllByRole('option')[3]!);
    expect((screen.getByLabelText('Solution code editor') as HTMLTextAreaElement).getAttribute('data-monaco-language')).toBe('python');

    fireEvent.click(screen.getByRole('button', { name: /Select programming language/i }));
    fireEvent.click(screen.getAllByRole('option')[9]!);
    expect((screen.getByLabelText('Solution code editor') as HTMLTextAreaElement).value).toBe(
      'fn main() { println!("saved"); }',
    );
  });

  it('blocks guest Run Code with LoginRequiredModal, sends zero backend execution calls, and restores draft after login', async () => {
    render(
      <Providers>
        <CodingWorkspace slug="two-sum-indices" />
      </Providers>,
    );

    await screen.findAllByText('3.14.0');
    await waitFor(() => {
      expect(
        screen.getByText(/Log in to run and submit your code/i),
      ).toBeInTheDocument();
    });
    const editor = screen.getByLabelText(
      'Solution code editor',
    ) as HTMLTextAreaElement;
    fireEvent.change(editor, { target: { value: 'print("guest draft code")' } });

    fireEvent.click(screen.getByRole('button', { name: /Run Code/i }));

    expect(await screen.findByText('Login Required')).toBeInTheDocument();
    expect(
      screen.getByText(/100% Free — No payment, subscription, or credit card required/i),
    ).toBeInTheDocument();

    // No network call to /code/run or /code/submit
    expect(
      apiFetchMock.mock.calls.some(
        ([p]) => p === '/code/run' || p === '/code/submit',
      ),
    ).toBe(false);

    // Draft saved in sessionStorage
    const savedRaw = sessionStorage.getItem('pf_guest_draft');
    expect(savedRaw).toContain('guest draft code');

    // Simulate user returning authenticated: draft restores cleanly without auto-executing
    mockAuthUser = {
      id: 'u-1',
      email: 'ankit@example.com',
      username: 'ankit',
      fullName: 'Ankit',
      role: 'STUDENT',
      createdAt: '2026-12-01T00:00:00.000Z',
    };

    render(
      <Providers>
        <CodingWorkspace slug="two-sum-indices" />
      </Providers>,
    );

    await waitFor(() => {
      const editors = screen.getAllByLabelText(
        'Solution code editor',
      ) as HTMLTextAreaElement[];
      expect(editors[1]?.value).toBe('print("guest draft code")');
    });
    expect(
      apiFetchMock.mock.calls.some(([p]) => p === '/code/run'),
    ).toBe(false);
  });

  it('executes code for authenticated user and renders 5 output tabs', async () => {
    mockAuthUser = {
      id: 'u-1',
      email: 'ankit@example.com',
      username: 'ankit',
      fullName: 'Ankit',
      role: 'STUDENT',
      createdAt: '2026-12-01T00:00:00.000Z',
    };

    render(
      <Providers>
        <CodingWorkspace slug="two-sum-indices" />
      </Providers>,
    );

    await screen.findAllByText('3.14.0');
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Run Code/i })).not.toBeDisabled();
    });
    expect(screen.getByRole('tab', { name: 'Test Results' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Output' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Custom Input' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Compilation' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Submission History' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Run Code/i }));

    await waitFor(() => {
      expect(apiFetchMock).toHaveBeenCalledWith(
        '/code/run',
        expect.objectContaining({ method: 'POST' }),
      );
      expect(screen.getByText(/Test Cases Passed: 1 \/ 1/i)).toBeInTheDocument();
    });
  });

  it('opens LoginRequiredModal when guest clicks Submit Solution directly without editing starter code', async () => {
    render(
      <Providers>
        <CodingWorkspace
          slug="two-sum-indices"
          question={
            {
              id: 'q-1',
              slug: 'two-sum-indices',
              title: 'Two Sum',
              starterCode: { python: '// default python' },
            } as never
          }
        />
      </Providers>,
    );

    await screen.findAllByText('3.14.0');
    const submitBtn = screen.getByRole('button', { name: /Submit Solution/i });
    await waitFor(() => expect(submitBtn).not.toBeDisabled());
    fireEvent.click(submitBtn);

    expect(await screen.findByText('Login Required')).toBeInTheDocument();
    expect(
      apiFetchMock.mock.calls.some(([p]) => p === '/code/submit'),
    ).toBe(false);
  });

  it('opens DailyChallengeModal with spinning coin when polled SUBMIT completes today POTD', async () => {
    mockAuthUser = {
      id: 'u-1',
      email: 'ankit@example.com',
      username: 'ankit',
      fullName: 'Ankit',
      role: 'STUDENT',
      createdAt: '2026-12-01T00:00:00.000Z',
    };

    apiFetchMock.mockImplementation((path: string) => {
      if (path === '/auth/me') return Promise.resolve({ data: mockAuthUser });
      if (path === '/code/languages') return Promise.resolve({ data: SAMPLE_LANGUAGES });
      if (path.startsWith('/code/submissions/history')) return Promise.resolve({ data: [] });
      if (path === '/code/submit') {
        return Promise.resolve({
          data: {
            id: 'sub-potd-1',
            questionSlug: 'two-sum-indices',
            questionTitle: 'Two Sum',
            language: 'python',
            languageName: 'Python',
            compilerVersion: '3.14.0',
            executionType: 'SUBMIT',
            status: 'PROCESSING',
            stdout: null,
            stderr: null,
            compileOutput: null,
            executionTimeSec: null,
            memoryKb: null,
            passedCount: 0,
            totalCount: 2,
            testResults: [],
            createdAt: '2026-12-18T00:00:00.000Z',
            completedAt: null,
          },
        });
      }
      if (path === '/code/submissions/sub-potd-1') {
        return Promise.resolve({
          data: {
            id: 'sub-potd-1',
            questionSlug: 'two-sum-indices',
            questionTitle: 'Two Sum',
            language: 'python',
            languageName: 'Python',
            compilerVersion: '3.14.0',
            executionType: 'SUBMIT',
            status: 'ACCEPTED',
            stdout: '[0,1]',
            stderr: null,
            compileOutput: null,
            executionTimeSec: 0.03,
            memoryKb: 12000,
            passedCount: 2,
            totalCount: 2,
            testResults: [],
            createdAt: '2026-12-18T00:00:00.000Z',
            completedAt: '2026-12-18T00:00:01.000Z',
            walletPointsAwarded: 10,
            dailyChallengeCompleted: {
              dateKey: '2026-12-18',
              streakCount: 1,
              coinsAwarded: 10,
              questionTitle: 'Two Sum',
            },
          },
        });
      }
      return Promise.resolve({ data: {} });
    });

    render(
      <Providers>
        <CodingWorkspace
          slug="two-sum-indices"
          question={
            {
              id: 'q-1',
              slug: 'two-sum-indices',
              title: 'Two Sum',
              isDailyChallenge: true,
              starterCode: { python: '# starter' },
            } as never
          }
        />
      </Providers>,
    );

    await screen.findAllByText('3.14.0');
    const editor = screen.getByLabelText('Solution code editor');
    fireEvent.change(editor, { target: { value: 'print("[0,1]")' } });

    const submitBtn = screen.getByRole('button', { name: /Submit Solution/i });
    await waitFor(() => expect(submitBtn).not.toBeDisabled());
    fireEvent.click(submitBtn);

    expect(
      await screen.findByText('Daily Coding Challenge Completed!'),
    ).toBeInTheDocument();
    expect(screen.getByText(/1 Day/)).toBeInTheDocument();
    expect(screen.getByTestId('potd-spinning-coin')).toBeInTheDocument();
    expect(screen.getByText(/\+10 POTD Bonus Coins/)).toBeInTheDocument();
  });

  it('does not render external source or attribution labels in CodingProblem', () => {
    const question: PracticeQuestionDetail = {
      id: 'q-src',
      slug: 'sample-coding',
      format: QuestionFormat.CODING,
      title: 'Sample Coding',
      categorySlug: 'dsa',
      topicSlug: 'arrays',
      topicName: 'Arrays',
      difficulty: DifficultyLevel.BEGINNER,
      tags: [],
      companySlugs: [],
      statement: 'Solve it.',
      options: null,
      shortPreview: null,
      explanation: null,
      userStatus: 'UNSOLVED',
      isBookmarked: false,
      isDailyChallenge: false,
      averageSolveSec: null,
      lastAttempt: null,
      starterCode: { python: '# starter' },
      acceptanceRate: null,
      solveCount: 0,
      sampleCases: null,
      sourceName: 'LeetCode',
      attributionText: 'GFG',
    };
    render(
      <Providers>
        <CodingProblem question={question} />
      </Providers>,
    );
    expect(screen.queryByText('LeetCode')).not.toBeInTheDocument();
    expect(screen.queryByText('GFG')).not.toBeInTheDocument();
  });
});
