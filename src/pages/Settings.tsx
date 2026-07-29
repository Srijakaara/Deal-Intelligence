import { useState } from 'react';
import { Card, CardHeading } from '../components/Card';
import { useStore } from '../store/useStore';

export function Settings() {
  const role = useStore((s) => s.role);
  const theme = useStore((s) => s.theme);
  const toggleTheme = useStore((s) => s.toggleTheme);
  const [refreshInterval, setRefreshInterval] = useState('30');

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-xl font-bold">Profile &amp; Settings</h1>

      <Card>
        <CardHeading>Profile</CardHeading>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <div className="text-[var(--ink-muted)]">Name</div>
            <div className="font-medium mt-0.5">Demo Reviewer</div>
          </div>
          <div>
            <div className="text-[var(--ink-muted)]">Role</div>
            <div className="font-medium mt-0.5 capitalize">{role}</div>
          </div>
          <div>
            <div className="text-[var(--ink-muted)]">Organization</div>
            <div className="font-medium mt-0.5">Meridian Securities (Synthetic)</div>
          </div>
          <div>
            <div className="text-[var(--ink-muted)]">Environment</div>
            <div className="font-medium mt-0.5">POC · Prototype</div>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeading>Notification Preferences</CardHeading>
        <label className="flex items-center justify-between text-sm py-2">
          Exception alerts
          <input type="checkbox" defaultChecked className="accent-navy-600 w-4 h-4" />
        </label>
        <label className="flex items-center justify-between text-sm py-2 border-t border-[var(--border)]">
          Weekly digest
          <input type="checkbox" defaultChecked className="accent-navy-600 w-4 h-4" />
        </label>
      </Card>

      <Card>
        <CardHeading>Theme Preference</CardHeading>
        <div className="flex items-center justify-between text-sm">
          <span>Interface theme</span>
          <button
            onClick={toggleTheme}
            className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm font-medium hover:bg-[var(--surface-sunken)] capitalize"
          >
            {theme}
          </button>
        </div>
      </Card>

      <Card>
        <CardHeading>Data Refresh Interval</CardHeading>
        <select
          value={refreshInterval}
          onChange={(e) => setRefreshInterval(e.target.value)}
          className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-sm bg-[var(--surface-raised)]"
        >
          <option value="15">Every 15 seconds</option>
          <option value="30">Every 30 seconds</option>
          <option value="60">Every 60 seconds</option>
        </select>
      </Card>
    </div>
  );
}
