import type { Decision } from '../types';

/** Single source of truth for "why {status}" explanations — reused across
 * the Executive Dashboard, Auditor replay, and Workbench My Activity table. */
export function whyStatus(d: Decision): string {
  const conf = `${d.confidence}% model confidence`;
  switch (d.status) {
    case 'pending':
      return `Awaiting review — ${conf} places this in the human-in-the-loop band for ${d.segment} · ${d.valueBand} value.`;
    case 'approved':
      return d.state === 'auto'
        ? `Auto-approved — ${conf} exceeded the autonomy threshold for ${d.segment} · ${d.valueBand} value, so no human review was required.`
        : `Approved by ${d.assignedTo} — ${conf}, reviewed and confirmed against source evidence.`;
    case 'edited':
      return `Edited by ${d.assignedTo}${d.reasonCode ? ` — ${d.reasonCode}` : ''}. Original AI output required a correction before sign-off.`;
    case 'rejected':
      return `Rejected by ${d.assignedTo}${d.reasonCode ? ` — ${d.reasonCode}` : ''}. ${conf} did not hold up under review.`;
    default:
      return conf;
  }
}

export function timeAgo(iso?: string): string {
  if (!iso) return '—';
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

export function formatIST(iso?: string): string {
  if (!iso || iso === '—') return '—';
  return new Date(iso).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
