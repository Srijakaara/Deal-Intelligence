import { cn } from '../lib/cn';
import type { DecisionStatus } from '../types';

const STYLES: Record<string, string> = {
  approved: 'bg-success-100 text-success',
  'auto-approved': 'bg-success-100 text-success',
  edited: 'bg-warning-100 text-warning',
  rejected: 'bg-[var(--surface-sunken)] text-[var(--ink-muted)] border border-[var(--border)]',
  pending: 'bg-[var(--surface-sunken)] text-[var(--ink-muted)] border border-[var(--border)]',
  standard: 'bg-[var(--surface-sunken)] text-[var(--ink-muted)] border border-[var(--border)]',
  active: 'bg-success-100 text-success',
  suspended: 'bg-danger-100 text-danger',
  hitl: 'bg-navy-100 text-navy-700',
  auto: 'bg-success-100 text-success',
  exception: 'bg-danger-100 text-danger',
};

const LABELS: Record<string, string> = {
  approved: 'Approved',
  edited: 'Edited',
  rejected: 'Rejected',
  pending: 'Pending',
  'auto-approved': 'Auto-Approved',
  active: 'Active',
  suspended: 'Suspended',
  hitl: 'Pending HITL',
  auto: 'Auto-Approved',
  exception: 'Exception',
};

export function StatusBadge({
  status,
  state,
  className,
}: {
  status: DecisionStatus | string;
  state?: 'auto' | 'hitl' | 'exception';
  className?: string;
}) {
  const key = status === 'approved' && state === 'auto' ? 'auto-approved' : status;
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap',
        STYLES[key] ?? STYLES.standard,
        className
      )}
    >
      {LABELS[key] ?? key}
    </span>
  );
}
