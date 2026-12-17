import { describe, expect, it } from 'vitest';
import {
  DifficultyLevel,
  HealthCheckResponseSchema,
  QuestionFormat,
  UserRole,
} from './index';

describe('@prepforge/shared contracts', () => {
  it('validates health check response shape', () => {
    const parsed = HealthCheckResponseSchema.parse({
      status: 'ok',
      service: 'prepforge-api',
      version: '0.1.0',
      timestamp: new Date().toISOString(),
      dependencies: {
        postgres: 'up',
        redis: 'up',
      },
    });
    expect(parsed.status).toBe('ok');
  });

  it('exposes all 15 question formats and 3 difficulty levels', () => {
    expect(Object.keys(QuestionFormat)).toHaveLength(15);
    expect(Object.keys(DifficultyLevel)).toHaveLength(3);
    expect(UserRole.SUPER_ADMIN).toBe('SUPER_ADMIN');
  });
});
