import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Search } from 'lucide-react';
import { StatusBadge } from '../../components/StatusBadge';
import { useStore } from '../../store/useStore';
import { timeAgo } from '../../lib/reason';
import { cn } from '../../lib/cn';
import type { Decision, Pillar } from '../../types';

export function usePillarCases(
  pillar: Pillar,
  filters?: { label: string; options: string[]; getValue: (d: Decision) => string }[]
) {
  const allDecisions = useStore((s) => s.decisions);
  const [query, setQuery] = useState('');
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>({});

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allDecisions.filter((d) => {
      if (d.pillar !== pillar) return false;
      if (q && !(d.id.toLowerCase().includes(q) || d.company.toLowerCase().includes(q) || d.title.toLowerCase().includes(q))) return false;
      return Object.entries(activeFilters).every(([label, value]) => {
        if (!value) return true;
        const f = filters?.find((x) => x.label === label);
        return f ? f.getValue(d) === value : true;
      });
    });
  }, [allDecisions, pillar, query, activeFilters, filters]);

  return { filtered, query, setQuery, activeFilters, setActiveFilters };
}

export function PillarCaseList({
  cases,
  query,
  onQueryChange,
  filters,
  activeFilters,
  onFilterChange,
  renderMeta,
  selectedId,
  onSelect,
}: {
  cases: Decision[];
  query: string;
  onQueryChange: (q: string) => void;
  filters?: { label: string; options: string[]; getValue: (d: Decision) => string }[];
  activeFilters: Record<string, string>;
  onFilterChange: (label: string, value: string) => void;
  renderMeta: (d: Decision) => ReactNode;
  selectedId?: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="flex flex-col gap-3 lg:max-h-[calc(100vh-11rem)]">
      <div className="relative">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
        <input
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search by ID or company"
          className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] pl-9 pr-3 text-sm outline-none focus:border-navy-400"
        />
      </div>

      {filters && filters.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <select
              key={f.label}
              value={activeFilters[f.label] ?? ''}
              onChange={(e) => onFilterChange(f.label, e.target.value)}
              className="rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] px-2 py-1.5 text-xs"
            >
              <option value="">{f.label}: All</option>
              {f.options.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          ))}
        </div>
      )}

      <div className="space-y-2 overflow-y-auto pr-1 lg:flex-1">
        {cases.map((d) => (
          <div
            key={d.id}
            onClick={() => onSelect(d.id)}
            className={cn(
              'rounded-xl border p-3.5 cursor-pointer transition-colors',
              selectedId === d.id ? 'border-navy-400 bg-navy-50 dark:bg-navy-900' : 'border-[var(--border)] bg-[var(--surface-raised)] hover:border-navy-300'
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-mono-num text-[var(--ink-muted)]">{d.id}</span>
              <StatusBadge status={d.status} state={d.state} />
            </div>
            <div className="mt-1 text-sm font-semibold truncate">{d.company}</div>
            <div className="mt-1 text-xs text-[var(--ink-muted)] space-y-0.5">{renderMeta(d)}</div>
            <div className="mt-2 flex items-center justify-between text-xs">
              <span className="font-mono-num font-semibold text-navy-600">{d.confidence}% confidence</span>
              <span className="text-[var(--ink-muted)]">{timeAgo(d.createdAt)}</span>
            </div>
          </div>
        ))}
        {cases.length === 0 && <div className="text-center text-sm text-[var(--ink-muted)] py-12">No cases match the selected filters.</div>}
      </div>
    </div>
  );
}
