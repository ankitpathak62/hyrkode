import type { PracticeQuestionItem } from '@hyrkode/shared';

export function durationLabel(seconds: number | null) {
  if (!seconds) return '—';
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return [mins && mins + 'm', secs && secs + 's'].filter(Boolean).join(' ');
}

export function acceptanceLabel(rate: number | null) {
  return rate == null ? '—' : rate + '%';
}

export function QuestionMetrics({ question }: { question: PracticeQuestionItem }) {
  const { acceptanceRate, averageSolveSec, solveCount } = question;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--muted-foreground)]">
      <span>{acceptanceRate == null ? 'No graded submissions' : acceptanceLabel(acceptanceRate) + ' acceptance'}</span>
      <span>{solveCount.toLocaleString()} {solveCount === 1 ? 'solve' : 'solves'}</span>
      {averageSolveSec != null && <span>{durationLabel(averageSolveSec)} avg. solve time</span>}
    </div>
  );
}
