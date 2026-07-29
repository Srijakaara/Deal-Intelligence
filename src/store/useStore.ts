import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Decision,
  AuditEvent,
  PlatformUser,
  AutonomyRow,
  ReleaseGate,
  RedFlag,
  TimelineEntry,
  Role,
  DecisionStatus,
} from '../types';
import {
  generateDecisions,
  generateAuditLog,
  generatePlatformUsers,
  generateAutonomyRows,
  generateReleaseGates,
  generateRedFlags,
  generateTimelines,
} from '../data/mockData';

const seedDecisions = generateDecisions();

interface StoreState {
  role: Role | null;
  theme: 'light' | 'dark';
  decisions: Decision[];
  auditLog: AuditEvent[];
  users: PlatformUser[];
  autonomyRows: AutonomyRow[];
  releaseGates: ReleaseGate[];
  redFlags: RedFlag[];
  timelines: TimelineEntry[];

  setRole: (role: Role | null) => void;
  toggleTheme: () => void;
  resolveDecision: (id: string, status: DecisionStatus, reasonCode?: string, actor?: string) => void;
  addAuditEvent: (event: Omit<AuditEvent, 'id' | 'timestamp'>) => void;
  addUser: (user: Omit<PlatformUser, 'id' | 'lastLogin' | 'status'>) => { ok: boolean; error?: string };
  toggleUserStatus: (id: string) => void;
  toggleAutonomy: (id: string) => void;
  approveGate: (id: string) => void;
  updateRedFlagStatus: (id: string, status: RedFlag['status']) => void;
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      role: null,
      theme: 'light',
      decisions: seedDecisions,
      auditLog: generateAuditLog(seedDecisions),
      users: generatePlatformUsers(),
      autonomyRows: generateAutonomyRows(),
      releaseGates: generateReleaseGates(),
      redFlags: generateRedFlags(seedDecisions),
      timelines: generateTimelines(seedDecisions),

      setRole: (role) => set({ role }),
      toggleTheme: () => set((s) => ({ theme: s.theme === 'light' ? 'dark' : 'light' })),

      resolveDecision: (id, status, reasonCode, actor = 'You') => {
        set((s) => ({
          decisions: s.decisions.map((d) =>
            d.id === id
              ? { ...d, status, reasonCode, resolvedAt: new Date().toISOString() }
              : d
          ),
        }));
        get().addAuditEvent({
          decisionId: id,
          actor,
          action: status,
          detail: reasonCode ? `Marked ${status} — ${reasonCode}` : `Marked ${status}`,
        });
      },

      addAuditEvent: (event) => {
        const newEvent: AuditEvent = {
          ...event,
          id: `AUD-LIVE-${Date.now()}`,
          timestamp: new Date().toISOString(),
        };
        set((s) => ({ auditLog: [newEvent, ...s.auditLog] }));
      },

      addUser: (user) => {
        const exists = get().users.some((u) => u.email.toLowerCase() === user.email.toLowerCase());
        if (exists) return { ok: false, error: 'A user with this email already exists.' };
        const newUser: PlatformUser = {
          ...user,
          id: `U-${Date.now()}`,
          lastLogin: '—',
          status: 'active',
        };
        set((s) => ({ users: [...s.users, newUser] }));
        get().addAuditEvent({
          decisionId: '',
          actor: 'admin',
          action: 'user-added',
          detail: `Added user ${user.name} (${user.email}) with role ${user.role}`,
        });
        return { ok: true };
      },

      toggleUserStatus: (id) => {
        set((s) => ({
          users: s.users.map((u) =>
            u.id === id ? { ...u, status: u.status === 'active' ? 'suspended' : 'active' } : u
          ),
        }));
        const u = get().users.find((x) => x.id === id);
        get().addAuditEvent({
          decisionId: '',
          actor: 'admin',
          action: 'user-status-change',
          detail: `${u?.name} set to ${u?.status}`,
        });
      },

      toggleAutonomy: (id) => {
        const row = get().autonomyRows.find((r) => r.id === id);
        if (!row || row.locked) return;
        set((s) => ({
          autonomyRows: s.autonomyRows.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)),
        }));
        get().addAuditEvent({
          decisionId: '',
          actor: 'admin',
          action: 'autonomy-toggle',
          detail: `${row.segment} · ${row.valueBand} value autonomy set to ${!row.enabled}`,
        });
      },

      approveGate: (id) => {
        set((s) => ({
          releaseGates: s.releaseGates.map((g) => (g.id === id ? { ...g, status: 'approved' } : g)),
        }));
        const g = get().releaseGates.find((x) => x.id === id);
        get().addAuditEvent({
          decisionId: '',
          actor: 'admin',
          action: 'model-release-approved',
          detail: `${g?.modelName} v${g?.version} promoted to production`,
        });
      },

      updateRedFlagStatus: (id, status) => {
        set((s) => ({
          redFlags: s.redFlags.map((f) => (f.id === id ? { ...f, status } : f)),
        }));
      },
    }),
    {
      name: 'kaara-deal-intel-store-v2',
    }
  )
);
