import { useState } from 'react';
import type { PracticeQuestionDetail } from '@hyrkode/shared';

export function SampleCases({ cases }: {
  cases: NonNullable<PracticeQuestionDetail['sampleCases']>;
}) {
  const [index, setIndex] = useState(0);
  const current = cases[index];
  if (!current) return null;
  return <div className="ws-samples">
    <div aria-label="Sample cases">
      {cases.map((_, i) => <button key={i} aria-pressed={index === i}
        onClick={() => setIndex(i)}>Case {i + 1}</button>)}
    </div>
    <dl>
      <dt>Input</dt>
      <dd>{current.input}</dd>
      <dt>Expected output</dt>
      <dd>{current.output}</dd>
    </dl>
  </div>;
}
