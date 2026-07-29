import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Home, Radar, FileText, ShieldCheck, Users2,
  Gauge, ShieldAlert, Settings, Sun, Moon, Bell, LogOut, Menu, X,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import type { Role } from '../types';
import { cn } from '../lib/cn';

const NAV: Record<Role, { to: string; label: string; icon: typeof Radar; end?: boolean }[]> = {
  operational: [
    { to: '/', label: 'Home', icon: Home, end: true },
    { to: '/workbench/signals', label: 'Opportunity Signalling', icon: Radar },
    { to: '/workbench/pitch', label: 'Pitch & Model Automation', icon: FileText },
    { to: '/workbench/diligence', label: 'Diligence Copilot', icon: ShieldCheck },
    { to: '/workbench/relationship', label: 'Relationship Memory', icon: Users2 },
  ],
  auditor: [
    { to: '/', label: 'Home', icon: Home, end: true },
    { to: '/auditor', label: 'Auditor Console', icon: ShieldAlert },
  ],
  executive: [
    { to: '/', label: 'Home', icon: Home, end: true },
    { to: '/dashboard', label: 'Executive Dashboard', icon: Gauge },
  ],
  admin: [
    { to: '/', label: 'Home', icon: Home, end: true },
    { to: '/admin', label: 'Admin Console', icon: Settings },
  ],
};

const ROLE_LABEL: Record<Role, string> = {
  operational: 'Operational User',
  auditor: 'Auditor / Domain Lead',
  executive: 'Executive Sponsor',
  admin: 'Admin / IT Platform',
};

export function AppShell() {
  const role = useStore((s) => s.role);
  const theme = useStore((s) => s.theme);
  const toggleTheme = useStore((s) => s.toggleTheme);
  const setRole = useStore((s) => s.setRole);
  const navigate = useNavigate();
  const location = useLocation();
  const [navOpen, setNavOpen] = useState(false);

  if (!role) return <Outlet />;

  const items = NAV[role];

  const sidebarContent = (
    <>
      <div className="px-5 py-5 border-b border-[var(--border)] flex items-center justify-between gap-2">
        <Link
          to={items[0]?.to ?? '/'}
          onClick={() => setNavOpen(false)}
          className="flex items-center gap-2 font-bold text-navy-600 dark:text-navy-300 min-w-0"
        >
          <div className="w-8 h-8 shrink-0 rounded-lg bg-navy-600 text-white flex items-center justify-center">
            <Radar size={18} />
          </div>
          <span className="truncate">Deal Intelligence</span>
        </Link>
        <button
          onClick={() => setNavOpen(false)}
          className="lg:hidden text-[var(--ink-muted)] shrink-0"
          aria-label="Close navigation"
        >
          <X size={20} />
        </button>
      </div>
      <span className="mx-5 mt-3 inline-block w-fit text-[11px] font-semibold uppercase tracking-wide text-navy-600 bg-navy-100 rounded px-2 py-0.5">
        POC · Meridian Securities
      </span>
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {items.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end ?? (to === '/workbench' || to === '/auditor' || to === '/dashboard' || to === '/admin')}
            onClick={() => setNavOpen(false)}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-navy-600 text-white'
                  : 'text-[var(--ink-muted)] hover:bg-[var(--surface-sunken)] hover:text-[var(--ink)]'
              )
            }
          >
            <Icon size={18} className="shrink-0" />
            <span className="truncate">{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="px-3 py-4 border-t border-[var(--border)]">
        <NavLink
          to="/settings"
          onClick={() => setNavOpen(false)}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
              isActive ? 'bg-navy-600 text-white' : 'text-[var(--ink-muted)] hover:bg-[var(--surface-sunken)]'
            )
          }
        >
          <Settings size={18} className="shrink-0" />
          Profile &amp; Settings
        </NavLink>
        <button
          onClick={() => {
            setNavOpen(false);
            setRole(null);
            navigate('/');
          }}
          className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[var(--ink-muted)] hover:bg-[var(--surface-sunken)] hover:text-danger transition-colors"
        >
          <LogOut size={18} className="shrink-0" />
          Switch Role
        </button>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen" data-theme={theme}>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 border-r border-[var(--border)] bg-[var(--surface)] flex-col">
        {sidebarContent}
      </aside>

      {/* Mobile drawer + backdrop */}
      {navOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setNavOpen(false)}
          aria-hidden="true"
        />
      )}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] flex flex-col border-r border-[var(--border)] bg-[var(--surface)] transition-transform duration-200 lg:hidden',
          navOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {sidebarContent}
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 shrink-0 border-b border-[var(--border)] bg-[var(--surface)] flex items-center justify-between px-3 sm:px-6 gap-2 sm:gap-4">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <button
              onClick={() => setNavOpen(true)}
              className="lg:hidden text-[var(--ink-muted)] shrink-0"
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </button>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              className="relative text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors"
              aria-label="Notifications"
            >
              <Bell size={18} />
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-danger" />
            </button>
            <button
              onClick={toggleTheme}
              className="text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <div className="flex items-center gap-2 pl-2 sm:pl-3 border-l border-[var(--border)]">
              <div className="w-8 h-8 shrink-0 rounded-full bg-navy-100 text-navy-700 flex items-center justify-center text-xs font-bold">
                {ROLE_LABEL[role].split(' ').map((w) => w[0]).slice(0, 2).join('')}
              </div>
              <span className="text-sm font-medium hidden md:inline">{ROLE_LABEL[role]}</span>
            </div>
          </div>
        </header>

        <main key={location.pathname} className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 bg-[var(--surface-sunken)]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
