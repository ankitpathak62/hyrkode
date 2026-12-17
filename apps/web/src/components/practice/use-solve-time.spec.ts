import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useSolveTime } from './use-solve-time';

describe('useSolveTime', () => {
  afterEach(() => vi.restoreAllMocks());

  it('keeps time across retries, excludes hidden intervals and starts over on another question', () => {
    const clock = vi.spyOn(performance, 'now').mockReturnValue(0);
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
    const { result, rerender } = renderHook((slug: string) => useSolveTime(slug), { initialProps: 'first' });
    expect(result.current()).toBeUndefined();
    clock.mockReturnValue(12000);
    expect(result.current()).toBe(12);
    hidden.mockReturnValue(true);
    document.dispatchEvent(new Event('visibilitychange'));
    clock.mockReturnValue(92000);
    expect(result.current()).toBe(12);
    hidden.mockReturnValue(false);
    document.dispatchEvent(new Event('visibilitychange'));
    clock.mockReturnValue(100000);
    expect(result.current()).toBe(20);
    rerender('second');
    expect(result.current()).toBeUndefined();
    clock.mockReturnValue(21800000);
    expect(result.current()).toBeUndefined();
  });
});
