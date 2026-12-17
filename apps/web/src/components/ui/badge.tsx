import { cva, type VariantProps } from 'class-variance-authority';
import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-md px-2.5 py-0.5 text-xs font-medium',
  {
    variants: {
      variant: {
        default: 'border border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--text-primary)]',
        accent: 'bg-[var(--secondary)] text-[var(--secondary-foreground)]',
        success: 'bg-[var(--success-soft)] text-[var(--success)]',
        warning: 'bg-[var(--warning-soft)] text-[var(--warning)]',
        danger: 'bg-[var(--danger-soft)] text-[var(--danger)]',
        outline: 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span data-badge={variant ?? 'default'} className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
