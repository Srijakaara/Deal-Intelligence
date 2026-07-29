import type { ReactNode } from 'react';
import { cn } from '../lib/cn';

export function Card({
  children,
  className,
  onClick,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-5 shadow-sm',
        onClick && 'cursor-pointer transition-colors hover:border-navy-400',
        className
      )}
    >
      {children}
    </div>
  );
}

export function CardHeading({ children, className }: { children: ReactNode; className?: string }) {
  return <h3 className={cn('text-sm font-semibold text-[var(--ink-muted)] mb-3', className)}>{children}</h3>;
}
