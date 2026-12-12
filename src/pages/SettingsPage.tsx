import React, { useState } from 'react';
import {
  Bell,
  Cpu,
  LayoutGrid,
  Palette,
  RotateCcw,
  Save,
  Trash2,
  User,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { useNexusStore } from '@/store/useNexusStore';
import { DashboardWidgetConfig } from '@/types/nexus';

const WIDGET_NAMES: Record<keyof DashboardWidgetConfig, string> = {
  kpis: 'Primary KPI Cards',
  healthScore: 'Security Health Score Gauge',
  trafficOverview: 'Network Traffic Overview Chart',
  severityDistribution: 'Threat Severity Distribution',
  activityTimeline: 'Threat Activity Timeline',
  topCountries: 'Top Source Countries',
  recentEvents: 'Recent Security Events Table',
  systemStatus: 'System Service Status',
};

export const SettingsPage: React.FC = () => {
  const preferences = useNexusStore((s) => s.preferences);
  const widgets = useNexusStore((s) => s.widgets);
  const updatePreferences = useNexusStore((s) => s.updatePreferences);
  const toggleWidget = useNexusStore((s) => s.toggleWidget);
  const resetWidgets = useNexusStore((s) => s.resetWidgets);
  const resetDemoData = useNexusStore((s) => s.resetDemoData);
  const clearLocalHistory = useNexusStore((s) => s.clearLocalHistory);
  const pushToast = useNexusStore((s) => s.pushToast);

  const [displayName, setDisplayName] = useState(preferences.displayName);
  const [roleTitle, setRoleTitle] = useState(preferences.roleTitle);

  const handleSaveIdentity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      pushToast({
        title: 'Display Name Required',
        description: 'Enter a valid analyst name.',
        variant: 'error',
      });
      return;
    }
    updatePreferences({
      displayName: displayName.trim(),
      roleTitle: roleTitle.trim() || 'SOC Analyst',
    });
    pushToast({
      title: 'Profile Preferences Saved',
      description: 'Analyst identity updated in LocalStorage.',
      variant: 'success',
    });
  };

  const handleResetDemo = () => {
    resetDemoData();
    pushToast({
      title: 'Demo Data Reset',
      description: 'Simulated threats, events, network flows, and CVEs restored.',
      variant: 'info',
    });
  };

  const handleClearHistory = () => {
    clearLocalHistory();
    setDisplayName('Alex Mercer');
    setRoleTitle('Lead SOC Analyst (Tier 3)');
    pushToast({
      title: 'LocalStorage History Cleared',
      description: 'Saved preferences, IP history, reports, and terminal log cleared.',
      variant: 'warning',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Command Settings"
        description="Configure analyst profile, visual preferences, simulation cadence, and LocalStorage state."
        badge="LOCALSTORAGE SYNCED"
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Analyst Identity */}
        <Card
          title="Analyst Profile"
          subtitle="Displayed across top navigation and exported PDF reports"
        >
          <form onSubmit={handleSaveIdentity} className="space-y-4">
            <div>
              <label
                htmlFor="display-name-input"
                className="flex items-center gap-1.5 text-xs font-medium text-nexus-muted mb-1.5"
              >
                <User className="w-3.5 h-3.5 text-nexus-green" />
                User Display Name
              </label>
              <input
                id="display-name-input"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={60}
                className="w-full px-3 py-2 text-xs rounded-md bg-nexus-secondary border border-nexus-border text-nexus-text focus:outline-none focus:border-nexus-green"
              />
            </div>

            <div>
              <label
                htmlFor="role-title-input"
                className="block text-xs font-medium text-nexus-muted mb-1.5"
              >
                SOC Role / Title
              </label>
              <input
                id="role-title-input"
                type="text"
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                maxLength={80}
                className="w-full px-3 py-2 text-xs rounded-md bg-nexus-secondary border border-nexus-border text-nexus-text focus:outline-none focus:border-nexus-green"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-nexus-green text-black text-xs font-semibold hover:brightness-110 transition"
            >
              <Save className="w-3.5 h-3.5" />
              Save Profile
            </button>
          </form>
        </Card>

        {/* Theme & Visual Preferences */}
        <Card
          title="Theme & Interface Preferences"
          subtitle="Customize NEXUS dark command surface behavior"
        >
          <div className="space-y-3">
            <label className="flex items-center justify-between p-3 rounded-lg bg-nexus-secondary border border-nexus-border cursor-pointer">
              <div className="flex items-center gap-2.5">
                <Palette className="w-4 h-4 text-nexus-green" />
                <div>
                  <span className="text-xs font-medium text-nexus-text block">
                    Subtle Neon Green Glow Accents
                  </span>
                  <span className="text-[11px] text-nexus-muted">
                    Highlight primary command cards with restrained #A3FF12 glow
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={preferences.accentGlow}
                onChange={(e) =>
                  updatePreferences({ accentGlow: e.target.checked })
                }
                className="h-4 w-4 accent-[#A3FF12]"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-lg bg-nexus-secondary border border-nexus-border cursor-pointer">
              <div>
                <span className="text-xs font-medium text-nexus-text block">
                  Compact Card Density
                </span>
                <span className="text-[11px] text-nexus-muted">
                  Tighter padding for high-density SOC monitor displays
                </span>
              </div>
              <input
                type="checkbox"
                checked={preferences.compactDensity}
                onChange={(e) =>
                  updatePreferences({ compactDensity: e.target.checked })
                }
                className="h-4 w-4 accent-[#A3FF12]"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-lg bg-nexus-secondary border border-nexus-border cursor-pointer">
              <div>
                <span className="text-xs font-medium text-nexus-text block">
                  Reduced Motion
                </span>
                <span className="text-[11px] text-nexus-muted">
                  Disable route transition animations
                </span>
              </div>
              <input
                type="checkbox"
                checked={preferences.reducedMotion}
                onChange={(e) =>
                  updatePreferences({ reducedMotion: e.target.checked })
                }
                className="h-4 w-4 accent-[#A3FF12]"
              />
            </label>
          </div>
        </Card>

        {/* Notification Preferences */}
        <Card
          title="Notification Preferences"
          subtitle="Control alert feed ingestion from the simulation engine"
        >
          <div className="space-y-3">
            <label className="flex items-center justify-between p-3 rounded-lg bg-nexus-secondary border border-nexus-border cursor-pointer">
              <div className="flex items-center gap-2.5">
                <Bell className="w-4 h-4 text-nexus-green" />
                <div>
                  <span className="text-xs font-medium text-nexus-text block">
                    Enable SOC Alert Feed
                  </span>
                  <span className="text-[11px] text-nexus-muted">
                    Push simulated high-priority telemetry into the topbar alert drawer
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={preferences.notificationsEnabled}
                onChange={(e) =>
                  updatePreferences({ notificationsEnabled: e.target.checked })
                }
                className="h-4 w-4 accent-[#A3FF12]"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-lg bg-nexus-secondary border border-nexus-border cursor-pointer">
              <div>
                <span className="text-xs font-medium text-nexus-text block">
                  Critical Severity Alerts Only
                </span>
                <span className="text-[11px] text-nexus-muted">
                  Suppress medium and high alerts from the notification badge
                </span>
              </div>
              <input
                type="checkbox"
                checked={preferences.criticalAlertsOnly}
                onChange={(e) =>
                  updatePreferences({ criticalAlertsOnly: e.target.checked })
                }
                className="h-4 w-4 accent-[#A3FF12]"
              />
            </label>
          </div>
        </Card>

        {/* Data Simulation Settings */}
        <Card
          title="Data Simulation Engine"
          subtitle="Adjust live client-side telemetry cadence"
        >
          <div className="space-y-4">
            <label className="flex items-center justify-between p-3 rounded-lg bg-nexus-secondary border border-nexus-border cursor-pointer">
              <div className="flex items-center gap-2.5">
                <Cpu className="w-4 h-4 text-nexus-green" />
                <div>
                  <span className="text-xs font-medium text-nexus-text block">
                    Continuous Telemetry Simulation
                  </span>
                  <span className="text-[11px] text-nexus-muted">
                    Automatically generate deterministic events and traffic points
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={preferences.simulationEnabled}
                onChange={(e) =>
                  updatePreferences({ simulationEnabled: e.target.checked })
                }
                className="h-4 w-4 accent-[#A3FF12]"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="sim-interval-select"
                  className="block text-xs font-medium text-nexus-muted mb-1.5"
                >
                  Simulation Interval
                </label>
                <select
                  id="sim-interval-select"
                  value={preferences.simulationIntervalMs}
                  onChange={(e) =>
                    updatePreferences({
                      simulationIntervalMs: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 text-xs rounded-md bg-nexus-secondary border border-nexus-border text-nexus-text focus:outline-none focus:border-nexus-green"
                >
                  <option value={2500}>Fast (2.5 seconds)</option>
                  <option value={5000}>Standard (5 seconds)</option>
                  <option value={10000}>Calm (10 seconds)</option>
                  <option value={20000}>Slow (20 seconds)</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="default-range-select"
                  className="block text-xs font-medium text-nexus-muted mb-1.5"
                >
                  Default Dashboard Time Range
                </label>
                <select
                  id="default-range-select"
                  value={preferences.defaultTimeRange}
                  onChange={(e) =>
                    updatePreferences({
                      defaultTimeRange: e.target.value as '1h' | '6h' | '24h' | '7d',
                    })
                  }
                  className="w-full px-3 py-2 text-xs rounded-md bg-nexus-secondary border border-nexus-border text-nexus-text focus:outline-none focus:border-nexus-green"
                >
                  <option value="1h">Last 1 Hour</option>
                  <option value="6h">Last 6 Hours</option>
                  <option value="24h">Last 24 Hours</option>
                  <option value="7d">Last 7 Days</option>
                </select>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Dashboard Preferences */}
      <Card
        title="Dashboard Widget Layout"
        subtitle="Toggle default visible widgets on the SOC Overview page"
        headerAction={
          <button
            type="button"
            onClick={() => {
              resetWidgets();
              pushToast({ title: 'Dashboard Widgets Reset', variant: 'info' });
            }}
            className="inline-flex items-center gap-1 text-xs text-nexus-green hover:underline"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            Reset Layout
          </button>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {(Object.keys(WIDGET_NAMES) as Array<keyof DashboardWidgetConfig>).map(
            (key) => (
              <label
                key={key}
                className="flex items-center justify-between p-3 rounded-lg bg-nexus-secondary border border-nexus-border cursor-pointer hover:border-nexus-green/40"
              >
                <span className="text-xs text-nexus-text">{WIDGET_NAMES[key]}</span>
                <input
                  type="checkbox"
                  checked={widgets[key]}
                  onChange={() => toggleWidget(key)}
                  className="h-4 w-4 accent-[#A3FF12]"
                />
              </label>
            )
          )}
        </div>
      </Card>

      {/* Data Reset Controls */}
      <Card
        title="Data & LocalStorage Management"
        subtitle="Reset simulated datasets or wipe persisted browser history"
      >
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-nexus-secondary border border-nexus-border hover:border-nexus-green text-xs font-semibold text-nexus-text transition-colors"
          >
            <RotateCcw className="w-4 h-4 text-nexus-green" />
            Reset Demo Data
          </button>

          <button
            type="button"
            onClick={handleClearHistory}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-nexus-critical/12 border border-nexus-critical/40 hover:bg-nexus-critical/20 text-xs font-semibold text-nexus-critical transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Clear Local History &amp; Reset Preferences
          </button>
        </div>
      </Card>
    </div>
  );
};
