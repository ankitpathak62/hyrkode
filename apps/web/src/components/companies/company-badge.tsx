'use client';

import { useEffect, useState } from 'react';
import { approvedLogo } from '@/lib/approved-logo';
import { cn } from '@/lib/utils';

type BadgeSize = 'xs' | 'sm' | 'md' | 'lg';

const CONTAINER_SIZES: Record<BadgeSize, string> = {
  xs: 'h-7 w-12 rounded-lg p-1 text-[10px]',
  sm: 'h-9 w-14 rounded-lg p-1.5 text-xs',
  md: 'h-12 w-20 rounded-xl px-2.5 py-1.5 text-xs',
  lg: 'h-16 w-28 rounded-xl px-3 py-2 text-sm',
};

export function CompanyBadge({
  name,
  brandColor,
  logoUrl,
  size = 'md',
  priority = false,
  className,
}: {
  name: string;
  brandColor?: string | null;
  logoUrl?: string | null;
  size?: BadgeSize;
  priority?: boolean;
  className?: string;
}) {
  const [src, setSrc] = useState<string | null>(logoUrl ?? null);
  const [retryAttempted, setRetryAttempted] = useState(false);
  const [hasFailed, setHasFailed] = useState(!logoUrl);

  useEffect(() => {
    setSrc(logoUrl ?? null);
    setRetryAttempted(false);
    setHasFailed(!logoUrl);
  }, [logoUrl]);

  if (src && !hasFailed && logoUrl && approvedLogo(logoUrl) && src.split('?')[0] === logoUrl) {
    return (
      <span
        className={cn(
          'inline-flex shrink-0 items-center justify-center overflow-hidden border border-[var(--border)] bg-white shadow-2xs',
          (logoUrl === '/logos/companies/directi.svg' || logoUrl === '/logos/companies/point72.png') && 'bg-slate-900',
          CONTAINER_SIZES[size],
          className,
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={`${name} logo`}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => {
            if (!retryAttempted && logoUrl) {
              setRetryAttempted(true);
              const sep = logoUrl.includes('?') ? '&' : '?';
              setSrc(`${logoUrl}${sep}retry=1`);
            } else {
              setHasFailed(true);
            }
          }}
          className="h-full w-full object-contain"
        />
      </span>
    );
  }

  const hue = Array.from(name.toLowerCase()).reduce((h, letter) => (h * 31 + letter.charCodeAt(0)) % 360, 0);
  const color = brandColor || 'hsl(' + hue + ' 65% 50%)';
  const initials = name
    .split(/\s+/)
    .map((part) => part[0] ?? '')
    .join('')
    .slice(0, 3)
    .toUpperCase();

  return (
    <span
      aria-label={`${name} badge`}
      className={cn(
        'inline-flex shrink-0 items-center justify-center font-bold text-white shadow-sm',
        CONTAINER_SIZES[size],
        size === 'lg' && 'w-16 text-xl',
        className,
      )}
      style={{ background: 'linear-gradient(140deg, color-mix(in srgb, ' + color + ' 72%, #172554), color-mix(in srgb, ' + color + ' 40%, #0f172a))' }}
    >
      {initials || name.slice(0, 2).toUpperCase()}
    </span>
  );
}
