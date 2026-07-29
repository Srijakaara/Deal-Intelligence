import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { Card, CardHeading } from '../../components/Card';
import { StatusBadge } from '../../components/StatusBadge';
import { useStore } from '../../store/useStore';
import { cn } from '../../lib/cn';
import { usePillarCases, PillarCaseList } from './PillarQueueList';

const SEVERITY_STYLE: Record<string, string> = {
  High: 'bg-danger-100 text-danger',
  Medium: 'bg-warning-100 text-warning',
  Low: 'bg-[var(--surface-sunken)] text-[var(--ink-muted)] border border-[var(--border)]',
};

export function DiligenceList() {
  const decisions = useStore((s) => s.decisions);
  const redFlags = useStore((s) => s.redFlags);
  const updateRedFlagStatus = useStore((s) => s.updateRedFlagStatus);
  const [searchParams] = useSearchParams();
  const { filtered, query, setQuery, activeFilters, setActiveFilters } = usePillarCases('diligence');
  const [selectedId, setSelectedId] = useState<string | null>(searchParams.get('id'));
  const [selectedDoc, setSelectedDoc] = useState<string | null>(null);

  useEffect(() => {
    const paramId = searchParams.get('id');
    if (paramId) setSelectedId(paramId);
  }, [searchParams]);

  const selected = decisions.find((x) => x.id === selectedId) ?? filtered[0];

  const flags = selected ? redFlags.filter((f) => f.dataRoom === selected.dataRoom) : [];
  const counts = {
    High: flags.filter((f) => f.severity === 'High' && f.status === 'open').length,
    Medium: flags.filter((f) => f.severity === 'Medium' && f.status === 'open').length,
    Low: flags.filter((f) => f.severity === 'Low' && f.status === 'open').length,
  };
  const docs = selected
    ? Array.from({ length: Math.min(selected.docsTotal ?? 0, 12) }, (_, i) => `${selected.company.replace(/\s/g, '_')}_Doc_${i + 1}.pdf`)
    : [];

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold">Diligence Copilot — Active Data Rooms</h1>

      <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-4">
        <PillarCaseList
          cases={filtered}
          query={query}
          onQueryChange={setQuery}
          activeFilters={activeFilters}
          onFilterChange={(label, value) => setActiveFilters((prev) => ({ ...prev, [label]: value }))}
          renderMeta={(d) => (
            <>
              <div>{d.dataRoom}</div>
              <div>{d.docsProcessed}/{d.docsTotal} documents · {d.redFlagsOpen} red flags open</div>
            </>
          )}
          selectedId={selected?.id}
          onSelect={(id) => {
            setSelectedId(id);
            setSelectedDoc(null);
          }}
        />

        <div className="space-y-4">
          {selected ? (
            <>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h2 className="text-lg font-bold">{selected.dataRoom} — Diligence Review</h2>
                <StatusBadge status={selected.status} state={selected.state} />
              </div>

              <Card>
                <CardHeading>Red-Flag Summary</CardHeading>
                <div className="flex gap-4">
                  {(['High', 'Medium', 'Low'] as const).map((sev) => (
                    <div key={sev} className="flex items-center gap-2 text-sm">
                      <span className={cn('rounded-full px-2 py-0.5 text-xs font-semibold', SEVERITY_STYLE[sev])}>{sev}</span>
                      <span className="font-mono-num font-semibold">{counts[sev]}</span>
                    </div>
                  ))}
                </div>
              </Card>

              <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-4">
                <Card className="p-0">
                  <div className="p-4 border-b border-[var(--border)] text-sm font-semibold text-[var(--ink-muted)]">
                    Documents ({selected.docsProcessed}/{selected.docsTotal})
                  </div>
                  <ul className="max-h-72 overflow-y-auto">
                    {docs.map((doc) => (
                      <li
                        key={doc}
                        onClick={() => setSelectedDoc(doc)}
                        className={cn(
                          'px-4 py-2 text-xs cursor-pointer border-b border-[var(--border)] truncate',
                          selectedDoc === doc ? 'bg-navy-100 text-navy-700 font-medium' : 'hover:bg-[var(--surface-sunken)]'
                        )}
                      >
                        {doc}
                      </li>
                    ))}
                  </ul>
                </Card>

                <div className="space-y-4">
                  <Card>
                    <CardHeading>Document Summary</CardHeading>
                    <p className="text-sm text-[var(--ink-muted)]">
                      {selectedDoc
                        ? `AI summary of ${selectedDoc}: standard-form agreement with sector-typical terms; ${counts.High + counts.Medium + counts.Low} clauses flagged across this data room for manual review.`
                        : 'Select a document from the list to view its AI-generated summary.'}
                    </p>
                  </Card>

                  <div className="space-y-3">
                    {flags.map((f) => (
                      <Card key={f.id}>
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div className="min-w-0">
                            <span className={cn('rounded-full px-2 py-0.5 text-xs font-semibold', SEVERITY_STYLE[f.severity])}>
                              {f.severity}
                            </span>
                            <div className="text-sm font-medium mt-2">{f.clause}</div>
                            <button
                              onClick={() => setSelectedDoc(f.sourceDoc)}
                              className="text-xs text-navy-600 hover:underline mt-1 break-all text-left"
                            >
                              {f.sourceDoc}
                            </button>
                            <div className="text-xs text-[var(--ink-muted)] mt-1">Confidence: {f.confidence}%</div>
                          </div>
                          {f.status === 'open' && selected.status === 'pending' ? (
                            <div className="flex flex-wrap gap-2 shrink-0">
                              <button
                                onClick={() => updateRedFlagStatus(f.id, 'confirmed')}
                                className="text-xs rounded-lg border border-[var(--border)] px-2 py-1 hover:bg-[var(--surface-sunken)]"
                              >
                                Confirm
                              </button>
                              <button
                                onClick={() => updateRedFlagStatus(f.id, 'dismissed')}
                                className="text-xs rounded-lg border border-[var(--border)] px-2 py-1 hover:bg-[var(--surface-sunken)]"
                              >
                                Dismiss
                              </button>
                            </div>
                          ) : (
                            <StatusBadge status={f.status} className="shrink-0" />
                          )}
                        </div>
                      </Card>
                    ))}
                    {flags.length === 0 && <div className="text-sm text-[var(--ink-muted)]">No red flags recorded for this data room.</div>}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <Card className="flex items-center justify-center">
              <div className="flex flex-col items-center gap-3 py-16 text-center">
                <ShieldCheck size={32} className="text-navy-600" />
                <p className="text-sm text-[var(--ink-muted)]">Select a data room from the list to view its full detail.</p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
