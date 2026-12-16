import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/utils';

type BadgeVariant = 'orange' | 'soft' | 'resolved' | 'neutral';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  dotClassName?: string;
  children: ReactNode;
}

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  orange: 'bg-orange-500 text-white border-orange-500',
  soft: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
  resolved: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  neutral: 'bg-zinc-800 text-zinc-300 border-zinc-700',
};

export function Badge({
  variant = 'neutral',
  dotClassName,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        BADGE_CLASSES[variant],
        className,
      )}
      {...props}
    >
      {dotClassName && <span className={cn('h-1.5 w-1.5 rounded-full', dotClassName)} />}
      {children}
    </span>
  );
}
