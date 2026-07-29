import { useState } from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import { Card, CardHeading } from '../components/Card';
import { StatusBadge } from '../components/StatusBadge';
import { useStore } from '../store/useStore';
import { formatIST } from '../lib/reason';
import { cn } from '../lib/cn';
import type { Role } from '../types';

const ROLE_OPTIONS: Role[] = ['executive', 'operational', 'auditor', 'admin'];
const ROLE_LABEL: Record<Role, string> = {
  operational: 'Operational User', auditor: 'Auditor', executive: 'Executive Sponsor', admin: 'Admin',
};

function UsersRolesTab() {
  const users = useStore((s) => s.users);
  const addUser = useStore((s) => s.addUser);
  const toggleUserStatus = useStore((s) => s.toggleUserStatus);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Role>('operational');
  const [error, setError] = useState<string | null>(null);

  const handleAdd = () => {
    if (!name || !email) {
      setError('Name and email are required.');
      return;
    }
    const result = addUser({ name, email, role });
    if (!result.ok) {
      setError(result.error ?? 'Could not add user.');
      return;
    }
    setName('');
    setEmail('');
    setError(null);
  };

  return (
    <div className="space-y-5">
      <Card>
        <CardHeading>Add User &amp; Assign Role</CardHeading>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            placeholder="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
          />
          <input
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
            className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
          >
            {ROLE_OPTIONS.map((r) => (
              <option key={r} value={r}>{ROLE_LABEL[r]}</option>
            ))}
          </select>
          <button onClick={handleAdd} className="rounded-lg bg-navy-600 text-white text-sm font-semibold px-4 py-2 hover:bg-navy-700">
            Add User
          </button>
        </div>
        {error && <p className="text-xs text-danger mt-2">{error}</p>}
      </Card>

      <Card className="p-0 overflow-hidden">
        <CardHeading className="px-5 pt-5">Platform Users</CardHeading>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[var(--surface-sunken)] text-[var(--ink-muted)] text-xs uppercase">
              <tr>
                <th className="text-left px-5 py-2.5 font-medium">Name / Email</th>
                <th className="text-left px-5 py-2.5 font-medium">Role</th>
                <th className="text-left px-5 py-2.5 font-medium">Last Login (IST)</th>
                <th className="text-left px-5 py-2.5 font-medium">Status</th>
                <th className="text-left px-5 py-2.5 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t border-[var(--border)]">
                  <td className="px-5 py-3">
                    <div className="font-medium">{u.name}</div>
                    <div className="text-xs text-[var(--ink-muted)]">{u.email}</div>
                  </td>
                  <td className="px-5 py-3">{ROLE_LABEL[u.role]}</td>
                  <td className="px-5 py-3 text-[var(--ink-muted)]">{formatIST(u.lastLogin)}</td>
                  <td className="px-5 py-3">
                    <StatusBadge status={u.status} />
                  </td>
                  <td className="px-5 py-3">
                    <button
                      onClick={() => toggleUserStatus(u.id)}
                      className="text-xs rounded-lg border border-[var(--border)] px-2 py-1 hover:bg-[var(--surface-sunken)]"
                    >
                      {u.status === 'active' ? 'Suspend' : 'Reactivate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function AutonomyEnvelopeTab() {
  const rows = useStore((s) => s.autonomyRows);
  const toggleAutonomy = useStore((s) => s.toggleAutonomy);

  return (
    <div className="space-y-4">
      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[var(--surface-sunken)] text-[var(--ink-muted)] text-xs uppercase">
              <tr>
                <th className="text-left px-5 py-2.5 font-medium">Segment · Value Band</th>
                <th className="text-left px-5 py-2.5 font-medium">Confidence Threshold</th>
                <th className="text-left px-5 py-2.5 font-medium">Autonomous Handling</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-[var(--border)]">
                  <td className="px-5 py-3 font-medium">{r.segment} · {r.valueBand} value</td>
                  <td className="px-5 py-3 font-mono-num">{r.threshold}%</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <button
                        disabled={r.locked}
                        onClick={() => toggleAutonomy(r.id)}
                        className={cn(
                          'w-11 h-6 rounded-full relative transition-colors',
                          r.enabled ? 'bg-navy-600' : 'bg-[var(--border)]',
                          r.locked && 'opacity-50 cursor-not-allowed'
                        )}
                      >
                        <span
                          className={cn(
                            'absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform',
                            r.enabled ? 'translate-x-[22px]' : 'translate-x-0.5'
                          )}
                        />
                      </button>
                      {r.locked && (
                        <span className="text-xs text-danger font-medium">
                          Locked to human review — high-value safety gate
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <p className="text-xs text-[var(--ink-muted)]">
        Every toggle change is written to the immutable audit stream, visible in the Auditor Console.
      </p>
    </div>
  );
}

function ReleaseGatesTab() {
  const gates = useStore((s) => s.releaseGates);
  const approveGate = useStore((s) => s.approveGate);

  return (
    <div className="space-y-4">
      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[var(--surface-sunken)] text-[var(--ink-muted)] text-xs uppercase">
              <tr>
                <th className="text-left px-5 py-2.5 font-medium">Model</th>
                <th className="text-left px-5 py-2.5 font-medium">Version</th>
                <th className="text-left px-5 py-2.5 font-medium">Model Card</th>
                <th className="text-left px-5 py-2.5 font-medium">Bias Report</th>
                <th className="text-left px-5 py-2.5 font-medium">Rollback Plan</th>
                <th className="text-left px-5 py-2.5 font-medium">Gate Status</th>
                <th className="text-left px-5 py-2.5 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {gates.map((g) => (
                <tr key={g.id} className="border-t border-[var(--border)]">
                  <td className="px-5 py-3 font-medium capitalize">{g.modelName} <span className="text-xs text-[var(--ink-muted)]">({g.pillar})</span></td>
                  <td className="px-5 py-3 font-mono-num">v{g.version}</td>
                  <td className="px-5 py-3">{g.modelCard === 'pass' ? '✅' : '⚠️'}</td>
                  <td className="px-5 py-3">{g.biasReport === 'pass' ? '✅' : `⚠️ ${g.biasDisparity}% disparity`}</td>
                  <td className="px-5 py-3">{g.rollbackPlan === 'pass' ? '✅' : '⚠️'}</td>
                  <td className="px-5 py-3">
                    <StatusBadge status={g.status === 'approved' ? 'approved' : 'pending'} />
                  </td>
                  <td className="px-5 py-3">
                    {g.status === 'pending' && (
                      <button
                        onClick={() => approveGate(g.id)}
                        className="text-xs rounded-lg bg-navy-600 text-white px-2.5 py-1 hover:bg-navy-700"
                      >
                        Approve
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <p className="text-xs text-[var(--ink-muted)]">
        Every model release requires a signed model card + bias report + rollback plan before production promotion.
      </p>
    </div>
  );
}

export function Admin() {
  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold">Admin Console</h1>
      <Tabs.Root defaultValue="users">
        <Tabs.List className="flex gap-1 border-b border-[var(--border)] mb-5">
          {[
            { value: 'users', label: 'Users & Roles' },
            { value: 'autonomy', label: 'Autonomy Envelope' },
            { value: 'gates', label: 'Release Gates' },
          ].map((t) => (
            <Tabs.Trigger
              key={t.value}
              value={t.value}
              className="px-4 py-2 text-sm font-medium text-[var(--ink-muted)] border-b-2 border-transparent data-[state=active]:border-navy-600 data-[state=active]:text-navy-600 transition-colors"
            >
              {t.label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        <Tabs.Content value="users"><UsersRolesTab /></Tabs.Content>
        <Tabs.Content value="autonomy"><AutonomyEnvelopeTab /></Tabs.Content>
        <Tabs.Content value="gates"><ReleaseGatesTab /></Tabs.Content>
      </Tabs.Root>
    </div>
  );
}
