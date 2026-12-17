import { useEffect, useRef } from 'react';

// One timed session per open problem. Retries keep the original clock running.
// Hidden tabs, page loading, and judge execution after submission do not add time.
export function useSolveTime(slug?: string) {
  const read = useRef<() => number | undefined>(() => undefined);
  useEffect(() => {
    if (!slug) return;
    let elapsed = 0;
    let start: number | null = null;
    function visibilityChanged() {
      const now = performance.now();
      if (start !== null) elapsed += now - start;
      start = document.hidden ? null : now;
    }
    visibilityChanged();
    read.current = () => {
      const ms = elapsed + (start === null ? 0 : performance.now() - start);
      const seconds = Math.round(ms / 1000);
      return seconds > 0 && seconds <= 21600 ? seconds : undefined;
    };
    document.addEventListener('visibilitychange', visibilityChanged);
    return () => {
      document.removeEventListener('visibilitychange', visibilityChanged);
      read.current = () => undefined;
    };
  }, [slug]);
  return () => read.current();
}
