import { useMemo, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell,
} from 'recharts';
import { Card, CardHeading } from '../components/Card';
import { StatusBadge } from '../components/StatusBadge';
import { useStore } from '../store/useStore';
import { whyStatus, timeAgo } from '../lib/reason';
import { cn } from '../lib/cn';
import type { Pillar } from '../types';

const PILLARS: Pillar[] = ['signals', 'pitch', 'diligence', 'relationship'];
const PILLAR_LABEL: Record<Pillar, string> = {
  signals: 'Signalling', pitch: 'Pitch', diligence: 'Diligence', relationship: 'Relationship',
};
const CHART_COLORS = ['#4f46c9', '#0d9488', '#d97706', '#0ca30c', '#9333ea', '#f43f5e'];

export function Dashboard() {
  const decisions = useStore((s) => s.decisions);
  const [pillarFilter, setPillarFilter] = useState<Pillar | null>(null);

  const kpis = [
    { label: 'Deal-Signal Lead Time', value: '6.2 days', target: '≤ 7 days', onTrack: true, pillar: 'signals' as Pillar },
    { label: 'Pitch-Prep Cycle', value: '2.8 days', target: '≤ 3 days', onTrack: true, pillar: 'pitch' as Pillar },
    { label: 'Banker Productivity', value: '+34%', target: '+30%', onTrack: true, pillar: 'pitch' as Pillar },
    { label: 'Deal-Win Rate vs. Pitched', value: '41%', target: '45%', onTrack: false, pillar: 'pitch' as Pillar },
    { label: 'Diligence Review Speed', value: '3.4x', target: '3x baseline', onTrack: true, pillar: 'diligence' as Pillar },
  ];

  const resolved = decisions.filter((d) => d.status !== 'pending');
  const autoResolved = resolved.filter((d) => d.state === 'auto');
  const assisted = resolved.filter((d) => d.state !== 'auto');
  const avgManualMins = 45;
  const avgAutoMins = 3;
  const avgAssistedMins = 14;

  const barData = PILLARS.map((p) => {
    const forPillar = resolved.filter((d) => d.pillar === p);
    return {
      pillar: PILLAR_LABEL[p],
      Approved: forPillar.filter((d) => d.status === 'approved' && d.state !== 'auto').length,
      'Auto-Approved': forPillar.filter((d) => d.status === 'approved' && d.state === 'auto').length,
      Rejected: forPillar.filter((d) => d.status === 'rejected').length,
    };
  });

  const donutData = PILLARS.map((p, i) => ({
    name: PILLAR_LABEL[p],
    value: decisions.filter((d) => d.pillar === p).length,
    pillar: p,
    fill: CHART_COLORS[i],
  }));

  const recentTable = useMemo(() => {
    let list = [...resolved].sort((a, b) => new Date(b.resolvedAt ?? b.createdAt).getTime() - new Date(a.resolvedAt ?? a.createdAt).getTime());
    if (pillarFilter) list = list.filter((d) => d.pillar === pillarFilter);
    return list.slice(0, 8);
  }, [resolved, pillarFilter]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-xl font-bold">Executive Dashboard</h1>
        {pillarFilter && (
          <button
            onClick={() => setPillarFilter(null)}
            className="text-xs rounded-full bg-navy-100 text-navy-700 px-3 py-1 font-medium"
          >
            Filtered: {PILLAR_LABEL[pillarFilter]} ✕
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {kpis.map((k) => (
          <Card key={k.label} onClick={() => setPillarFilter(k.pillar)}>
            <div className="text-xs text-[var(--ink-muted)]">{k.label}</div>
            <div className="text-xl font-bold font-mono-num mt-1">{k.value}</div>
            <div className={cn('text-xs mt-1 font-medium', k.onTrack ? 'text-success' : 'text-danger')}>
              {k.onTrack ? '● On track' : '● Behind'} · target {k.target}
            </div>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeading>Time / Value Saved</CardHeading>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-lg bg-success-100 p-4">
            <div className="text-xs font-semibold text-success">AI Auto-Resolved</div>
            <div className="text-2xl font-bold font-mono-num mt-1">{autoResolved.length}</div>
            <div className="text-xs text-[var(--ink-muted)] mt-1">
              ~{Math.round(autoResolved.length * (avgManualMins - avgAutoMins) / 60)}h saved vs. manual baseline
            </div>
          </div>
          <div className="rounded-lg bg-navy-100 p-4">
            <div className="text-xs font-semibold text-navy-700">AI-Assisted Review</div>
            <div className="text-2xl font-bold font-mono-num mt-1">{assisted.length}</div>
            <div className="text-xs text-[var(--ink-muted)] mt-1">
              ~{Math.round(assisted.length * (avgManualMins - avgAssistedMins) / 60)}h saved vs. manual baseline
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeading>Decisions by Pillar &amp; Outcome</CardHeading>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="pillar" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="Approved" stackId="a" fill="#4f46c9" />
              <Bar dataKey="Auto-Approved" stackId="a" fill="#0ca30c" />
              <Bar dataKey="Rejected" stackId="a" fill="#f43f5e" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <CardHeading>Signal Volume by Pillar</CardHeading>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={donutData}
                dataKey="value"
                nameKey="name"
                innerRadius={55}
                outerRadius={90}
                paddingAngle={2}
                onClick={(d) => setPillarFilter(d.pillar)}
                cursor="pointer"
              >
                {donutData.map((d) => (
                  <Cell key={d.name} fill={d.fill} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <Card className="p-0 overflow-hidden">
        <CardHeading className="px-5 pt-5">Recently Completed Decisions</CardHeading>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[var(--surface-sunken)] text-[var(--ink-muted)] text-xs uppercase">
              <tr>
                <th className="text-left px-5 py-2.5 font-medium">Case</th>
                <th className="text-left px-5 py-2.5 font-medium">Pillar</th>
                <th className="text-left px-5 py-2.5 font-medium">Completed</th>
                <th className="text-left px-5 py-2.5 font-medium">Status</th>
                <th className="text-left px-5 py-2.5 font-medium">Reason</th>
                <th className="text-left px-5 py-2.5 font-medium">AI / Manual · Time</th>
              </tr>
            </thead>
            <tbody>
              {recentTable.map((d) => {
                const aiMins = d.state === 'auto' ? avgAutoMins : avgAssistedMins;
                return (
                  <tr key={d.id} className="border-t border-[var(--border)]">
                    <td className="px-5 py-3 font-medium">{d.company}</td>
                    <td className="px-5 py-3 capitalize">{d.pillar}</td>
                    <td className="px-5 py-3 text-[var(--ink-muted)]">{timeAgo(d.resolvedAt)}</td>
                    <td className="px-5 py-3">
                      <StatusBadge status={d.status} state={d.state} />
                    </td>
                    <td className="px-5 py-3 text-[var(--ink-muted)] max-w-xs truncate">{whyStatus(d)}</td>
                    <td className="px-5 py-3 font-mono-num text-xs">
                      {aiMins}m vs {avgManualMins}m <span className="text-success">(−{avgManualMins - aiMins}m)</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="bg-navy-950 text-white border-navy-800">
        <CardHeading className="text-navy-200">Expected Business Outcome (Projection)</CardHeading>
        <div className="text-3xl font-bold font-mono-num">₹75–120 Cr</div>
        <p className="text-sm text-navy-200 mt-1">
          Projected annual revenue uplift from faster deal sourcing, pitch turnaround, and diligence throughput —
          sourced from PRD / Approach targets, not computed from live data.
        </p>
      </Card>
    </div>
  );
}
