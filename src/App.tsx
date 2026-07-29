import { Navigate, Route, Routes } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useStore } from './store/useStore';
import { AppShell } from './components/AppShell';
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Settings } from './pages/Settings';
import { Auditor } from './pages/Auditor';
import { Dashboard } from './pages/Dashboard';
import { Admin } from './pages/Admin';
import { SignalList } from './pages/workbench/SignalList';
import { PitchList } from './pages/workbench/PitchList';
import { DiligenceList } from './pages/workbench/DiligenceList';
import { RelationshipList } from './pages/workbench/RelationshipList';
import type { Role } from './types';

function RequireRole({ allowed, children }: { allowed: Role[]; children: ReactNode }) {
  const role = useStore((s) => s.role);
  if (!role) return <Navigate to="/" replace />;
  if (!allowed.includes(role)) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />

      <Route element={<AppShell />}>
        <Route path="settings" element={<Settings />} />

        <Route path="workbench/signals" element={<RequireRole allowed={['operational']}><SignalList /></RequireRole>} />
        <Route path="workbench/pitch" element={<RequireRole allowed={['operational']}><PitchList /></RequireRole>} />
        <Route path="workbench/diligence" element={<RequireRole allowed={['operational']}><DiligenceList /></RequireRole>} />
        <Route path="workbench/relationship" element={<RequireRole allowed={['operational']}><RelationshipList /></RequireRole>} />

        <Route path="auditor" element={<RequireRole allowed={['auditor']}><Auditor /></RequireRole>} />
        <Route path="dashboard" element={<RequireRole allowed={['executive']}><Dashboard /></RequireRole>} />
        <Route path="admin" element={<RequireRole allowed={['admin']}><Admin /></RequireRole>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
