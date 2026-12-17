'use client';

import { useEffect, useRef } from 'react';
import { LoaderCircle } from 'lucide-react';

interface PageQuery {
  hasNextPage: boolean;
  isFetching: boolean;
  isFetchNextPageError: boolean;
  fetchNextPage: (options: { cancelRefetch: boolean }) => Promise<unknown>;
}

export function AutoPage({ query }: { query: PageQuery }) {
  const target = useRef<HTMLButtonElement>(null);
  const { hasNextPage, isFetching, isFetchNextPageError, fetchNextPage } = query;
  useEffect(() => {
    if (!target.current || !hasNextPage || isFetching || isFetchNextPageError ||
        typeof IntersectionObserver === 'undefined') return;
    let active = true;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting || !active) return;
      active = false;
      observer.disconnect();
      void fetchNextPage({ cancelRefetch: false });
    }, { rootMargin: '0px 0px 280px' });
    observer.observe(target.current);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [fetchNextPage, hasNextPage, isFetching, isFetchNextPageError]);

  if (!hasNextPage) return null;
  return (
    <button type="button" ref={target} disabled={isFetching} aria-live="polite"
      className="flex w-full cursor-pointer items-center justify-center gap-2 p-4 text-xs font-medium text-[var(--secondary-foreground)]"
      onClick={() => void fetchNextPage({ cancelRefetch: false })}>
      {isFetching ? <><LoaderCircle className="size-4 animate-spin" />Loading more questions…</>
        : isFetchNextPageError ? 'Could not load more questions. Retry' : 'Load more questions'}
    </button>
  );
}
