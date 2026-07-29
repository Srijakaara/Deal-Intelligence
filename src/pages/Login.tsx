import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Radar, Eye, EyeOff } from 'lucide-react';
import { useStore } from '../store/useStore';
import type { Role } from '../types';
import { Card } from '../components/Card';

const ROLE_LABEL: Record<Role, string> = {
  operational: 'Operational User',
  auditor: 'Auditor',
  executive: 'Business Executive',
  admin: 'Administrator',
};

const ROLE_EMAIL: Record<Role, string> = {
  operational: 'banker@meridiansecurities.in',
  auditor: 'auditor@meridiansecurities.in',
  executive: 'exec@meridiansecurities.in',
  admin: 'admin@meridiansecurities.in',
};

const ROLE_HOME: Record<Role, string> = {
  operational: '/workbench/signals',
  auditor: '/auditor',
  executive: '/dashboard',
  admin: '/admin',
};

const QUICK_ACCESS: Role[] = ['operational', 'executive', 'auditor', 'admin'];

export function Login() {
  const setRole = useStore((s) => s.setRole);
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [error, setError] = useState('');

  function handleQuickAccess(role: Role) {
    setEmail(ROLE_EMAIL[role]);
    setPassword('demo123');
    setSelectedRole(role);
    setError('');
  }

  function handleSignIn() {
    const role =
      selectedRole ??
      (Object.entries(ROLE_EMAIL).find(([, mail]) => mail.toLowerCase() === email.trim().toLowerCase())?.[0] as Role | undefined);

    if (!role) {
      setError('No matching account found. Pick a quick-access role below to sign in.');
      return;
    }
    setRole(role);
    navigate(ROLE_HOME[role]);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--surface-sunken)] px-4 py-12">
      <Card className="w-full max-w-md p-8">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 shrink-0 rounded-lg bg-navy-600 text-white flex items-center justify-center">
            <Radar size={22} />
          </div>
          <div>
            <p className="text-base font-bold text-[var(--ink)]">Deal Intelligence</p>
            <p className="text-xs text-[var(--ink-muted)]">Intelligent Deal Origination &amp; Advisory</p>
          </div>
        </div>

        <h1 className="mt-6 text-xl font-bold text-[var(--ink)]">Sign in to your account</h1>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">Kaara.Code — Meridian Securities internal platform</p>

        <div className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--ink)]">Email address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setSelectedRole(null);
                setError('');
              }}
              placeholder="you@meridiansecurities.in"
              className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] px-3 text-sm text-[var(--ink)] outline-none focus:border-navy-400"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[var(--ink)]">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] px-3 pr-10 text-sm text-[var(--ink)] outline-none focus:border-navy-400"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink)]"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && <p className="text-xs text-danger">{error}</p>}

          <button
            onClick={handleSignIn}
            className="w-full rounded-lg bg-navy-600 py-2.5 text-sm font-semibold text-white hover:bg-navy-700 transition-colors"
          >
            Sign in
          </button>
        </div>

        <div className="my-6 border-t border-[var(--border)]" />

        <p className="text-center text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
          Quick access — demo accounts
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {QUICK_ACCESS.map((role) => (
            <button
              key={role}
              onClick={() => handleQuickAccess(role)}
              className={`rounded-lg border px-3 py-2.5 text-center text-sm font-medium transition-colors ${
                selectedRole === role
                  ? 'border-navy-400 bg-navy-50 text-navy-700'
                  : 'border-[var(--border)] bg-[var(--surface-sunken)] text-[var(--ink)] hover:border-navy-300'
              }`}
            >
              {ROLE_LABEL[role]}
            </button>
          ))}
        </div>
        <p className="mt-3 text-center text-xs text-[var(--ink-muted)]">
          Click a role to auto-fill credentials, then press Sign in.
        </p>
      </Card>
    </div>
  );
}
