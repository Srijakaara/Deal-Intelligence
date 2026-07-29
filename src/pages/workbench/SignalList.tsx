import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Radar } from 'lucide-react';
import { Card, CardHeading } from '../../components/Card';
import { ConfidenceRing } from '../../components/ConfidenceRing';
import { DecisionActions } from '../../components/DecisionActions';
import { StatusBadge } from '../../components/StatusBadge';
import { useStore } from '../../store/useStore';
import { whyStatus } from '../../lib/reason';
import { usePillarCases, PillarCaseList } from './PillarQueueList';

const FILTERS = [
  { label: 'Event type', options: ['M&A', 'Capital Raise', 'Debt Refinancing', 'IPO Signal'], getValue: (d: { eventType?: string }) => d.eventType ?? '' },
  { label: 'Source', options: ['Regulatory Filing', 'News Wire', 'Earnings Transcript', 'Alt-Data Feed'], getValue: (d: { source?: string }) => d.source ?? '' },
];

export function SignalList() {
  const decisions = useStore((s) => s.decisions);
  const [searchParams] = useSearchParams();
  const { filtered, query, setQuery, activeFilters, setActiveFilters } = usePillarCases('signals', FILTERS);
  const [selectedId, setSelectedId] = useState<string | null>(searchParams.get('id'));

  useEffect(() => {
    const paramId = searchParams.get('id');
    if (paramId) setSelectedId(paramId);
  }, [searchParams]);

  const selected = decisions.find((x) => x.id === selectedId) ?? filtered[0];
  const related = selected ? decisions.filter((x) => x.company === selected.company && x.id !== selected.id).slice(0, 4) : [];

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold">Opportunity Signalling — Signal Queue</h1>

      <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-4">
        <PillarCaseList
          cases={filtered}
          query={query}
          onQueryChange={setQuery}
          filters={FILTERS}
          activeFilters={activeFilters}
          onFilterChange={(label, value) => setActiveFilters((prev) => ({ ...prev, [label]: value }))}
          renderMeta={(d) => (
            <>
              <div>{d.eventType} · {d.source}</div>
              <div>Detected {new Date(d.createdAt).toLocaleDateString('en-IN')}</div>
            </>
          )}
          selectedId={selected?.id}
          onSelect={setSelectedId}
        />

        <div className="space-y-4">
          {selected ? (
            <>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h2 className="text-lg font-bold">
                  {selected.company} — {selected.eventType} Signal
                </h2>
                <StatusBadge status={selected.status} state={selected.state} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeading>Confidence &amp; Model</CardHeading>
                  <div className="flex items-center gap-4">
                    <ConfidenceRing value={selected.confidence} />
                    <div className="text-sm space-y-1">
                      <div>Model: <span className="font-mono-num">{selected.modelVersion}</span></div>
                      <div>Threshold band: <span className="font-medium">{selected.valueBand}</span></div>
                      <div>Segment: <span className="font-medium">{selected.segment}</span></div>
                    </div>
                  </div>
                </Card>
                <Card>
                  <CardHeading>Evidence</CardHeading>
                  <ul className="text-sm space-y-2 text-[var(--ink-muted)]">
                    <li>• Filing cadence shift detected in latest {selected.source} update</li>
                    <li>• Counterparty network change flagged against sector baseline</li>
                    <li>• Transcript language pattern match: {selected.confidence}% similarity to precursor cases</li>
                  </ul>
                </Card>
              </div>

              <Card>
                <CardHeading>Rationale</CardHeading>
                <p className="text-sm">{selected.rationale}</p>
                <p className="text-sm text-[var(--ink-muted)] mt-3 pt-3 border-t border-[var(--border)]">{whyStatus(selected)}</p>
              </Card>

              {related.length > 0 && (
                <Card>
                  <CardHeading>Related History</CardHeading>
                  <ul className="text-sm divide-y divide-[var(--border)]">
                    {related.map((r) => (
                      <li key={r.id} className="py-2 flex items-center justify-between">
                        <span className="capitalize">{r.pillar} — {r.title}</span>
                        <Link to="/workbench/relationship" className="text-navy-600 text-xs hover:underline">
                          View in Relationship Memory
                        </Link>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}

              {selected.status === 'pending' && <DecisionActions decisionId={selected.id} onAfterApprove="/workbench/pitch" />}
            </>
          ) : (
            <Card className="flex items-center justify-center">
              <div className="flex flex-col items-center gap-3 py-16 text-center">
                <Radar size={32} className="text-navy-600" />
                <p className="text-sm text-[var(--ink-muted)]">Select a signal from the list to view its full detail.</p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
