import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CalendarDays, FileText, TrendingUp, Radar, Users2 } from 'lucide-react';
import { Card, CardHeading } from '../../components/Card';
import { useStore } from '../../store/useStore';
import { formatIST } from '../../lib/reason';
import { usePillarCases, PillarCaseList } from './PillarQueueList';

const TYPE_ICON = { meeting: CalendarDays, pitch: FileText, 'deal-event': TrendingUp, signal: Radar } as const;

export function RelationshipList() {
  const decisions = useStore((s) => s.decisions);
  const timelines = useStore((s) => s.timelines);
  const [searchParams] = useSearchParams();
  const { filtered, query, setQuery, activeFilters, setActiveFilters } = usePillarCases('relationship');
  const [selectedId, setSelectedId] = useState<string | null>(searchParams.get('id'));

  useEffect(() => {
    const paramId = searchParams.get('id');
    if (paramId) setSelectedId(paramId);
  }, [searchParams]);

  const selected = decisions.find((x) => x.id === selectedId) ?? filtered[0];
  const entries = selected ? timelines.filter((t) => t.entity === selected.company) : [];
  const strengthPct = selected ? 8 + (selected.memorySignalCount ?? 0) % 15 : 0;

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold">Relationship Memory — Deals &amp; Contacts</h1>

      <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-4">
        <PillarCaseList
          cases={filtered}
          query={query}
          onQueryChange={setQuery}
          activeFilters={activeFilters}
          onFilterChange={(label, value) => setActiveFilters((prev) => ({ ...prev, [label]: value }))}
          renderMeta={(d) => (
            <>
              <div>Owner: {d.relationshipOwner}</div>
              <div>+{d.memorySignalCount} new signals this month</div>
            </>
          )}
          selectedId={selected?.id}
          onSelect={setSelectedId}
        />

        <div className="space-y-4">
          {selected ? (
            <>
              <h2 className="text-lg font-bold">{selected.company} — Relationship Timeline</h2>

              <Card>
                <CardHeading>Entity Summary</CardHeading>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                  <div>
                    <div className="text-[var(--ink-muted)]">Segment</div>
                    <div className="font-medium">{selected.segment}</div>
                  </div>
                  <div>
                    <div className="text-[var(--ink-muted)]">Relationship Owner</div>
                    <div className="font-medium">{selected.relationshipOwner}</div>
                  </div>
                  <div>
                    <div className="text-[var(--ink-muted)]">Current Stage</div>
                    <div className="font-medium">{selected.status === 'pending' ? 'Active Review' : 'Resolved'}</div>
                  </div>
                </div>
              </Card>

              <Card className="bg-navy-50 dark:bg-navy-900 border-navy-200 dark:border-navy-700">
                <CardHeading>Compounding Memory</CardHeading>
                <p className="text-sm">
                  This profile has strengthened deal-matching accuracy by <span className="font-semibold text-navy-600">{strengthPct}%</span> this quarter,
                  based on {selected.memorySignalCount} accumulated relationship signals.
                </p>
              </Card>

              <Card>
                <CardHeading>Timeline</CardHeading>
                <ol className="relative border-l border-[var(--border)] ml-2 space-y-5">
                  {entries.map((e) => {
                    const Icon = TYPE_ICON[e.type];
                    return (
                      <li key={e.id} className="ml-4">
                        <span className="absolute -left-[7px] w-3.5 h-3.5 rounded-full bg-navy-500 border-2 border-[var(--surface-raised)]" />
                        <div className="flex items-center gap-2 text-sm font-medium">
                          <Icon size={14} className="text-navy-600" />
                          {e.detail}
                        </div>
                        <div className="text-xs text-[var(--ink-muted)] mt-0.5">{formatIST(e.date)}</div>
                      </li>
                    );
                  })}
                  {entries.length === 0 && <div className="text-sm text-[var(--ink-muted)] ml-4">No timeline entries yet.</div>}
                </ol>
              </Card>
            </>
          ) : (
            <Card className="flex items-center justify-center">
              <div className="flex flex-col items-center gap-3 py-16 text-center">
                <Users2 size={32} className="text-navy-600" />
                <p className="text-sm text-[var(--ink-muted)]">Select an entity from the list to view its relationship timeline.</p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
