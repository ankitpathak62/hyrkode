import { describe, expect, it } from 'vitest';
import { interviewSchema, questionSchema, reviewSchema } from '@hyrkode/shared';
import { guided } from './guided';

describe('guided interview', () => {
  it.each(['en-IN', 'hi-IN'])('uses the résumé, previous answer and all seven turns in %s', language => {
    const input = interviewSchema.parse({
      role: 'Planner', company: 'Studio', language, level: 'Senior', count: 7,
      resume: 'Built a footbridge', history: [],
    });
    for (let i = 0; i < 7; i++) {
      const { question } = questionSchema.parse(guided(input));
      if (!i) expect(question).toContain('footbridge');
      if (i === 1) expect(question).toContain('concrete');
      input.history.push({ question, answer: 'I chose concrete' });
    }
    expect(reviewSchema.safeParse(guided(input)).success).toBe(true);
  });
});
