import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FileText } from 'lucide-react';
import { Card, CardHeading } from '../../components/Card';
import { ConfidenceRing } from '../../components/ConfidenceRing';
import { DecisionActions } from '../../components/DecisionActions';
import { StatusBadge } from '../../components/StatusBadge';
import { useStore } from '../../store/useStore';
import { whyStatus } from '../../lib/reason';
import { usePillarCases, PillarCaseList } from './PillarQueueList';

const FILTERS = [
  { label: 'Template', options: ['Sector Standard v3', 'Cross-Border M&A v2', 'Growth Equity v4', 'Restructuring v1'], getValue: (d: { template?: string }) => d.template ?? '' },
];

export function PitchList() {
  const decisions = useStore((s) => s.decisions);
  const [searchParams] = useSearchParams();
  const { filtered, query, setQuery, activeFilters, setActiveFilters } = usePillarCases('pitch', FILTERS);
  const [selectedId, setSelectedId] = useState<string | null>(searchParams.get('id'));

  useEffect(() => {
    const paramId = searchParams.get('id');
    if (paramId) setSelectedId(paramId);
  }, [searchParams]);

  const selected = decisions.find((x) => x.id === selectedId) ?? filtered[0];
  const valuationLow = selected ? 400 + (selected.confidence % 50) * 5 : 0;
  const valuationHigh = valuationLow + 220;

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold">Pitch &amp; Model Automation — Requests</h1>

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
              <div>Template: {d.template}</div>
              <div>Requested {new Date(d.createdAt).toLocaleDateString('en-IN')}</div>
            </>
          )}
          selectedId={selected?.id}
          onSelect={setSelectedId}
        />

        <div className="space-y-4">
          {selected ? (
            <>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h2 className="text-lg font-bold">{selected.company} — Pitch Deck &amp; Model</h2>
                <StatusBadge status={selected.status} state={selected.state} />
              </div>

              <Card>
                <CardHeading>Deck Preview</CardHeading>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                  {['Cover', 'Executive Summary', 'Sector Overview', 'Transaction Rationale', 'Valuation', 'Comparables', 'Timeline', 'Appendix'].map((slide, i) => (
                    <div
                      key={slide}
                      className="aspect-[4/3] rounded-lg border border-[var(--border)] bg-[var(--surface-sunken)] flex items-center justify-center text-[10px] text-center text-[var(--ink-muted)] p-1"
                    >
                      {i + 1}. {slide}
                    </div>
                  ))}
                </div>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeading>Financial Model Preview</CardHeading>
                  <div className="text-sm space-y-1.5">
                    <div>Valuation range: <span className="font-mono-num font-semibold">₹{valuationLow}–{valuationHigh} Cr</span></div>
                    <div>Comps used: {selected.template}</div>
                    <div>Key assumption: 14–18% revenue CAGR, sector-median margin</div>
                  </div>
                </Card>
                <Card>
                  <CardHeading>Confidence &amp; Model Version</CardHeading>
                  <div className="flex items-center gap-4">
                    <ConfidenceRing value={selected.confidence} />
                    <div className="text-sm">
                      <div className="font-mono-num">{selected.modelVersion}</div>
                      <div className="text-[var(--ink-muted)]">Template: {selected.template}</div>
                    </div>
                  </div>
                </Card>
              </div>

              <Card>
                <CardHeading>Rationale / Sources</CardHeading>
                <p className="text-sm">{selected.rationale}</p>
                <p className="text-sm text-[var(--ink-muted)] mt-3 pt-3 border-t border-[var(--border)]">{whyStatus(selected)}</p>
              </Card>

              {selected.status === 'pending' && <DecisionActions decisionId={selected.id} />}
            </>
          ) : (
            <Card className="flex items-center justify-center">
              <div className="flex flex-col items-center gap-3 py-16 text-center">
                <FileText size={32} className="text-navy-600" />
                <p className="text-sm text-[var(--ink-muted)]">Select a pitch request from the list to view its full detail.</p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
