import { cn } from '@/lib/utils';

interface BrandLogoProps {
  size?: 'sm' | 'md';
  iconOnly?: boolean;
  showTagline?: boolean;
  inverted?: boolean;
  className?: string;
}

export function BrandLogo({
  size = 'md',
  iconOnly = false,
  showTagline = false,
  inverted = false,
  className,
}: BrandLogoProps) {
  const iconSize = size === 'sm' ? 'h-7 w-7' : 'h-8 w-8';
  const textSize = size === 'sm' ? 'text-base' : 'text-[17px]';

  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <svg
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className={cn('shrink-0', iconSize)}
      >
        <rect
          width="32"
          height="32"
          rx="7"
          className="fill-[var(--primary)]"
        />
        {/* Crisp geometric H + code bracket mark */}
        <path
          d="M9.5 8.5V23.5M22.5 8.5V23.5M9.5 16H17.5M18 12.25L21.75 16L18 19.75"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {!iconOnly ? (
        <span className="leading-none">
          <span
            className={cn(
              'block font-bold tracking-[-0.03em]',
              textSize,
              inverted ? 'text-white' : 'text-[var(--text-primary)]',
            )}
          >
            Hyrkode
          </span>
          {showTagline ? (
            <span
              className={cn(
                'mt-0.5 block text-[10px] font-medium',
                inverted ? 'text-neutral-400' : 'text-[var(--text-secondary)]',
              )}
            >
              100% Free Placement Prep
            </span>
          ) : null}
        </span>
      ) : null}
    </span>
  );
}
