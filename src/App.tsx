import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { LoadingSpinner } from '@/components/ui/StateDisplay';

const DashboardPage = lazy(() =>
  import('@/pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const ThreatIntelligencePage = lazy(() =>
  import('@/pages/ThreatIntelligencePage').then((m) => ({
    default: m.ThreatIntelligencePage,
  }))
);
const IpIntelligencePage = lazy(() =>
  import('@/pages/IpIntelligencePage').then((m) => ({
    default: m.IpIntelligencePage,
  }))
);
const NetworkMonitorPage = lazy(() =>
  import('@/pages/NetworkMonitorPage').then((m) => ({
    default: m.NetworkMonitorPage,
  }))
);
const ThreatMapPage = lazy(() =>
  import('@/pages/ThreatMapPage').then((m) => ({ default: m.ThreatMapPage }))
);
const VulnerabilitiesPage = lazy(() =>
  import('@/pages/VulnerabilitiesPage').then((m) => ({
    default: m.VulnerabilitiesPage,
  }))
);
const AnalyticsPage = lazy(() =>
  import('@/pages/AnalyticsPage').then((m) => ({ default: m.AnalyticsPage }))
);
const TerminalPage = lazy(() =>
  import('@/pages/TerminalPage').then((m) => ({ default: m.TerminalPage }))
);
const ReportsPage = lazy(() =>
  import('@/pages/ReportsPage').then((m) => ({ default: m.ReportsPage }))
);
const SettingsPage = lazy(() =>
  import('@/pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AppShell>
        <Suspense fallback={<LoadingSpinner label="Initializing NEXUS module..." />}>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/threats" element={<ThreatIntelligencePage />} />
            <Route path="/ip-intelligence" element={<IpIntelligencePage />} />
            <Route path="/network" element={<NetworkMonitorPage />} />
            <Route path="/threat-map" element={<ThreatMapPage />} />
            <Route path="/vulnerabilities" element={<VulnerabilitiesPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/terminal" element={<TerminalPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </AppShell>
    </BrowserRouter>
  );
};

export default App;
