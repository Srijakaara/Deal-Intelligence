import { useMemo, useState } from 'react';
import { Search, ShieldCheck } from 'lucide-react';
import { Card, CardHeading } from '../components/Card';
import { StatusBadge } from '../components/StatusBadge';
import { ConfidenceRing } from '../components/ConfidenceRing';
import { useStore } from '../store/useStore';
import { whyStatus, timeAgo, formatIST } from '../lib/reason';
import { cn } from '../lib/cn';

export function Auditor() {
  const allDecisions = useStore((s) => s.decisions);
  const auditLog = useStore((s) => s.auditLog);
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const decisions = useMemo(() => allDecisions.filter((d) => d.status !== 'pending'), [allDecisions]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return decisions;
    return decisions.filter(
      (d) => d.id.toLowerCase().includes(q) || d.title.toLowerCase().includes(q) || d.pillar.toLowerCase().includes(q) || d.company.toLowerCase().includes(q)
    );
  }, [decisions, query]);

  const selected = decisions.find((d) => d.id === selectedId) ?? filtered[0];
  const timeline = selected ? auditLog.filter((e) => e.decisionId === selected.id).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()) : [];

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Auditor Console — Case Replay</h1>
      <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-4">
        <Card className="p-0 flex flex-col max-h-[calc(100vh-11rem)]">
          <div className="p-4 border-b border-[var(--border)] flex items-center gap-2">
            <Search size={16} className="text-[var(--ink-muted)]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by id, title, pillar…"
              className="w-full bg-transparent outline-none text-sm"
            />
          </div>
          <ul className="overflow-y-auto flex-1">
            {filtered.map((d) => (
              <li
                key={d.id}
                onClick={() => setSelectedId(d.id)}
                className={cn(
                  'px-4 py-3 cursor-pointer border-b border-[var(--border)]',
                  selected?.id === d.id ? 'bg-navy-100 dark:bg-navy-800' : 'hover:bg-[var(--surface-sunken)]'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono-num text-[var(--ink-muted)]">{d.id}</span>
                  <StatusBadge status={d.status} state={d.state} />
                </div>
                <div className="text-sm font-medium mt-1 truncate">{d.company} — {d.title}</div>
                <div className="text-xs text-[var(--ink-muted)] mt-0.5 truncate">{whyStatus(d)}</div>
              </li>
            ))}
            {filtered.length === 0 && <li className="p-4 text-sm text-[var(--ink-muted)]">No resolved cases match.</li>}
          </ul>
        </Card>

        {selected ? (
          <div className="space-y-4">
            <Card>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <div className="text-xs font-mono-num text-[var(--ink-muted)]">{selected.id}</div>
                  <h2 className="text-lg font-bold">{selected.company} — {selected.title}</h2>
                </div>
                <span className="text-xs font-mono-num bg-navy-100 text-navy-700 rounded-full px-2.5 py-1">{selected.modelVersion}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4">
                <div>
                  <div className="text-xs text-[var(--ink-muted)]">Pillar</div>
                  <div className="font-medium capitalize">{selected.pillar}</div>
                </div>
                <div>
                  <div className="text-xs text-[var(--ink-muted)]">Segment</div>
                  <div className="font-medium">{selected.segment}</div>
                </div>
                <div>
                  <div className="text-xs text-[var(--ink-muted)]">Value Band</div>
                  <div className="font-medium">{selected.valueBand}</div>
                </div>
                <div>
                  <div className="text-xs text-[var(--ink-muted)]">AI Confidence</div>
                  <ConfidenceRing value={selected.confidence} size={40} />
                </div>
              </div>
            </Card>

            <Card>
              <CardHeading>Rationale &amp; Inputs</CardHeading>
              <p className="text-sm">{selected.rationale}</p>
            </Card>

            <Card>
              <CardHeading>Why {selected.status}</CardHeading>
              <p className="text-sm">{whyStatus(selected)}</p>
            </Card>

            <Card>
              <CardHeading>Replay Timeline</CardHeading>
              <ol className="relative border-l border-[var(--border)] ml-2 space-y-4">
                {timeline.map((e) => (
                  <li key={e.id} className="ml-4">
                    <span className="absolute -left-[7px] w-3.5 h-3.5 rounded-full bg-navy-500 border-2 border-dashed border-[var(--surface-raised)]" />
                    <div className="text-sm font-medium capitalize">{e.action} — {e.actor}</div>
                    <div className="text-xs text-[var(--ink-muted)]">{e.detail}</div>
                    <div className="text-xs text-[var(--ink-muted)] mt-0.5">{formatIST(e.timestamp)} · {timeAgo(e.timestamp)}</div>
                  </li>
                ))}
              </ol>
            </Card>
          </div>
        ) : (
          <Card className="flex items-center justify-center">
            <div className="flex flex-col items-center gap-3 py-16 text-center">
              <ShieldCheck size={32} className="text-navy-600" />
              <p className="text-sm text-[var(--ink-muted)]">Select a case from the list to replay its full history.</p>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
