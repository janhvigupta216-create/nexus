import { create } from 'zustand';
import { z } from 'zod';
import {
  DEFAULT_PREFERENCES,
  DEFAULT_WIDGETS,
  INITIAL_CONNECTIONS,
  INITIAL_EVENTS,
  INITIAL_GEO_THREATS,
  INITIAL_NETWORK_LOGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_SYSTEM_SERVICES,
  INITIAL_THREATS,
  INITIAL_TRAFFIC_HISTORY,
  INITIAL_VULNERABILITIES,
} from '@/data/mockDatasets';
import {
  generateNextTrafficPoint,
  generateSimulatedEvent,
  lookupSimulatedIpIntelligence,
  mutateConnections,
} from '@/engine/simulationEngine';
import {
  DashboardWidgetConfig,
  GeoThreatEvent,
  InvestigationStatus,
  IpIntelligenceRecord,
  NetworkConnection,
  NetworkEventLog,
  NetworkTrafficPoint,
  NotificationItem,
  ReportRecord,
  SecurityEvent,
  SystemServiceStatus,
  TerminalEntry,
  ThreatRecord,
  ToastMessage,
  UserPreferences,
  VulnerabilityRecord,
  VulnerabilityStatus,
} from '@/types/nexus';
import { clearAllNexusStorage, readStorage, writeStorage } from '@/utils/storage';

const preferencesSchema = z.object({
  displayName: z.string().min(1).max(60),
  roleTitle: z.string().min(1).max(80),
  compactDensity: z.boolean(),
  accentGlow: z.boolean(),
  reducedMotion: z.boolean(),
  notificationsEnabled: z.boolean(),
  criticalAlertsOnly: z.boolean(),
  soundAlerts: z.boolean(),
  simulationEnabled: z.boolean(),
  simulationIntervalMs: z.number().min(2000).max(30000),
  defaultTimeRange: z.enum(['1h', '6h', '24h', '7d']),
});

const widgetsSchema = z.object({
  kpis: z.boolean(),
  trafficOverview: z.boolean(),
  severityDistribution: z.boolean(),
  activityTimeline: z.boolean(),
  topCountries: z.boolean(),
  recentEvents: z.boolean(),
  systemStatus: z.boolean(),
  healthScore: z.boolean(),
});

const ipHistorySchema = z.array(
  z.object({
    ip: z.string(),
    isSampleDatasetMatch: z.boolean(),
    country: z.string(),
    countryCode: z.string(),
    city: z.string(),
    latitude: z.number(),
    longitude: z.number(),
    isp: z.string(),
    asn: z.string(),
    organization: z.string(),
    riskScore: z.number(),
    classification: z.enum([
      'Clean',
      'Low Risk',
      'Suspicious',
      'Malicious',
      'Critical Threat',
    ]),
    openPorts: z.array(z.number()),
    tags: z.array(z.string()),
    lastSeen: z.string(),
    threatHistory: z.array(
      z.object({
        date: z.string(),
        category: z.string(),
        severity: z.enum(['critical', 'high', 'medium', 'low']),
        summary: z.string(),
      })
    ),
    reputationSummary: z.string(),
  })
);

const reportHistorySchema = z.array(
  z.object({
    id: z.string(),
    title: z.string(),
    type: z.enum([
      'Security Summary',
      'Threat Investigation',
      'Network Activity',
      'Vulnerability Assessment',
    ]),
    format: z.enum(['PDF', 'CSV']),
    createdAt: z.string(),
    generatedBy: z.string(),
    recordCount: z.number(),
    summary: z.string(),
  })
);

const terminalHistorySchema = z.array(
  z.object({
    id: z.string(),
    command: z.string(),
    output: z.array(z.string()),
    status: z.enum(['success', 'error', 'info']),
    timestamp: z.string(),
  })
);

const INITIAL_TERMINAL_WELCOME: TerminalEntry[] = [
  {
    id: 'term-init',
    command: 'system status',
    output: [
      'NEXUS CYBER INTELLIGENCE COMMAND CENTER — SIMULATED CONSOLE v1.0',
      'Mode: Client-Side Simulation Engine | Shell execution: Disabled (Safe Mode)',
      'Type "help" to view available SOC inspection commands.',
    ],
    status: 'info',
    timestamp: '10:00:00',
  },
];

interface NexusState {
  // Layout & UI
  sidebarCollapsed: boolean;
  mobileMenuOpen: boolean;
  globalSearchOpen: boolean;
  toasts: ToastMessage[];

  // Preferences & Customization (Persisted)
  preferences: UserPreferences;
  widgets: DashboardWidgetConfig;

  // Core Simulated SOC Telemetry
  tick: number;
  simulationRunning: boolean;
  networkMonitorRunning: boolean;
  lastUpdated: string;
  threats: ThreatRecord[];
  events: SecurityEvent[];
  vulnerabilities: VulnerabilityRecord[];
  connections: NetworkConnection[];
  trafficHistory: NetworkTrafficPoint[];
  networkLogs: NetworkEventLog[];
  geoThreats: GeoThreatEvent[];
  systemServices: SystemServiceStatus[];
  notifications: NotificationItem[];

  // Persisted Histories
  ipLookupHistory: IpIntelligenceRecord[];
  reportHistory: ReportRecord[];
  terminalHistory: TerminalEntry[];

  // Actions
  setSidebarCollapsed: (collapsed: boolean) => void;
  setMobileMenuOpen: (open: boolean) => void;
  setGlobalSearchOpen: (open: boolean) => void;
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;

  tickSimulation: () => void;
  toggleSimulation: () => void;
  setNetworkMonitorRunning: (running: boolean) => void;
  resetNetworkMonitor: () => void;
  refreshSimulationData: () => void;

  updateThreatStatus: (id: string, status: InvestigationStatus) => void;
  addThreatNote: (id: string, note: string) => void;
  updateVulnerabilityStatus: (id: string, status: VulnerabilityStatus) => void;

  lookupIp: (ip: string) => IpIntelligenceRecord;
  clearIpHistory: () => void;

  addReportRecord: (record: ReportRecord) => void;
  appendTerminalEntry: (entry: TerminalEntry) => void;
  clearTerminalHistory: () => void;

  updatePreferences: (partial: Partial<UserPreferences>) => void;
  toggleWidget: (key: keyof DashboardWidgetConfig) => void;
  resetWidgets: () => void;

  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  resetDemoData: () => void;
  clearLocalHistory: () => void;
}

export const useNexusStore = create<NexusState>((set, get) => ({
  sidebarCollapsed: false,
  mobileMenuOpen: false,
  globalSearchOpen: false,
  toasts: [],

  preferences: readStorage('preferences', preferencesSchema, DEFAULT_PREFERENCES),
  widgets: readStorage('widgets', widgetsSchema, DEFAULT_WIDGETS),

  tick: 1,
  simulationRunning: readStorage('preferences', preferencesSchema, DEFAULT_PREFERENCES)
    .simulationEnabled,
  networkMonitorRunning: true,
  lastUpdated: new Date().toISOString(),

  threats: INITIAL_THREATS,
  events: INITIAL_EVENTS,
  vulnerabilities: INITIAL_VULNERABILITIES,
  connections: INITIAL_CONNECTIONS,
  trafficHistory: INITIAL_TRAFFIC_HISTORY,
  networkLogs: INITIAL_NETWORK_LOGS,
  geoThreats: INITIAL_GEO_THREATS,
  systemServices: INITIAL_SYSTEM_SERVICES,
  notifications: INITIAL_NOTIFICATIONS,

  ipLookupHistory: readStorage('ip_history', ipHistorySchema, []),
  reportHistory: readStorage('report_history', reportHistorySchema, []),
  terminalHistory: readStorage(
    'terminal_history',
    terminalHistorySchema,
    INITIAL_TERMINAL_WELCOME
  ),

  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
  setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),
  setGlobalSearchOpen: (open) => set({ globalSearchOpen: open }),

  pushToast: (toast) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    set((state) => ({
      toasts: [...state.toasts.slice(-3), { ...toast, id }],
    }));
  },

  dismissToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),

  tickSimulation: () => {
    const state = get();
    if (!state.simulationRunning) return;

    const nextTick = state.tick + 1;
    const { event, networkLog, geoThreat, newThreat } =
      generateSimulatedEvent(nextTick);

    const nextTraffic = state.networkMonitorRunning
      ? [
          ...state.trafficHistory.slice(-14),
          generateNextTrafficPoint(
            nextTick,
            state.trafficHistory[state.trafficHistory.length - 1]
          ),
        ]
      : state.trafficHistory;

    const nextConnections = state.networkMonitorRunning
      ? mutateConnections(state.connections, nextTick)
      : state.connections;

    const nextLogs = state.networkMonitorRunning
      ? [networkLog, ...state.networkLogs].slice(0, 40)
      : state.networkLogs;

    const nextNotifications = [...state.notifications];
    if (
      state.preferences.notificationsEnabled &&
      (!state.preferences.criticalAlertsOnly || event.severity === 'critical') &&
      event.severity !== 'low' &&
      nextTick % 2 === 0
    ) {
      nextNotifications.unshift({
        id: `NOTIF-${nextTick}`,
        title: event.eventType,
        message: `${event.sourceIp} -> ${event.destinationIp} (${event.action})`,
        severity: event.severity,
        timestamp: event.timestamp.slice(11, 19),
        read: false,
        route: newThreat ? '/threats' : '/',
      });
    }

    set({
      tick: nextTick,
      lastUpdated: new Date().toISOString(),
      events: [event, ...state.events].slice(0, 60),
      threats: newThreat ? [newThreat, ...state.threats].slice(0, 40) : state.threats,
      geoThreats: geoThreat
        ? [geoThreat, ...state.geoThreats].slice(0, 24)
        : state.geoThreats,
      trafficHistory: nextTraffic,
      connections: nextConnections,
      networkLogs: nextLogs,
      notifications: nextNotifications.slice(0, 20),
    });
  },

  toggleSimulation: () =>
    set((state) => {
      const next = !state.simulationRunning;
      const updatedPrefs = { ...state.preferences, simulationEnabled: next };
      writeStorage('preferences', updatedPrefs);
      return {
        simulationRunning: next,
        preferences: updatedPrefs,
      };
    }),

  setNetworkMonitorRunning: (running) => set({ networkMonitorRunning: running }),

  resetNetworkMonitor: () =>
    set({
      connections: INITIAL_CONNECTIONS,
      trafficHistory: INITIAL_TRAFFIC_HISTORY,
      networkLogs: INITIAL_NETWORK_LOGS,
    }),

  refreshSimulationData: () => {
    const state = get();
    const nextTick = state.tick + 1;
    const { event, networkLog, geoThreat, newThreat } =
      generateSimulatedEvent(nextTick);
    const point = generateNextTrafficPoint(
      nextTick,
      state.trafficHistory[state.trafficHistory.length - 1]
    );

    set({
      tick: nextTick,
      lastUpdated: new Date().toISOString(),
      events: [event, ...state.events].slice(0, 60),
      threats: newThreat ? [newThreat, ...state.threats].slice(0, 40) : state.threats,
      geoThreats: geoThreat
        ? [geoThreat, ...state.geoThreats].slice(0, 24)
        : state.geoThreats,
      trafficHistory: [...state.trafficHistory.slice(-14), point],
      connections: mutateConnections(state.connections, nextTick),
      networkLogs: [networkLog, ...state.networkLogs].slice(0, 40),
    });
  },

  updateThreatStatus: (id, status) =>
    set((state) => ({
      threats: state.threats.map((t) =>
        t.id === id ? { ...t, status } : t
      ),
    })),

  addThreatNote: (id, note) =>
    set((state) => ({
      threats: state.threats.map((t) =>
        t.id === id
          ? {
              ...t,
              analystNotes: [
                ...t.analystNotes,
                `[${new Date().toISOString().slice(11, 16)} UTC — ${
                  state.preferences.displayName
                }] ${note}`,
              ],
            }
          : t
      ),
    })),

  updateVulnerabilityStatus: (id, status) =>
    set((state) => ({
      vulnerabilities: state.vulnerabilities.map((v) =>
        v.id === id ? { ...v, status } : v
      ),
    })),

  lookupIp: (ip) => {
    const record = lookupSimulatedIpIntelligence(ip);
    set((state) => {
      const deduped = state.ipLookupHistory.filter((item) => item.ip !== record.ip);
      const next = [record, ...deduped].slice(0, 15);
      writeStorage('ip_history', next);
      return { ipLookupHistory: next };
    });
    return record;
  },

  clearIpHistory: () => {
    writeStorage('ip_history', []);
    set({ ipLookupHistory: [] });
  },

  addReportRecord: (record) =>
    set((state) => {
      const next = [record, ...state.reportHistory].slice(0, 25);
      writeStorage('report_history', next);
      return { reportHistory: next };
    }),

  appendTerminalEntry: (entry) =>
    set((state) => {
      const next = [...state.terminalHistory, entry].slice(-50);
      writeStorage('terminal_history', next);
      return { terminalHistory: next };
    }),

  clearTerminalHistory: () => {
    writeStorage('terminal_history', []);
    set({ terminalHistory: [] });
  },

  updatePreferences: (partial) =>
    set((state) => {
      const updated = { ...state.preferences, ...partial };
      writeStorage('preferences', updated);
      return {
        preferences: updated,
        simulationRunning: updated.simulationEnabled,
      };
    }),

  toggleWidget: (key) =>
    set((state) => {
      const updated = { ...state.widgets, [key]: !state.widgets[key] };
      writeStorage('widgets', updated);
      return { widgets: updated };
    }),

  resetWidgets: () => {
    writeStorage('widgets', DEFAULT_WIDGETS);
    set({ widgets: DEFAULT_WIDGETS });
  },

  markNotificationRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    })),

  markAllNotificationsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    })),

  resetDemoData: () => {
    set({
      tick: 1,
      lastUpdated: new Date().toISOString(),
      threats: INITIAL_THREATS,
      events: INITIAL_EVENTS,
      vulnerabilities: INITIAL_VULNERABILITIES,
      connections: INITIAL_CONNECTIONS,
      trafficHistory: INITIAL_TRAFFIC_HISTORY,
      networkLogs: INITIAL_NETWORK_LOGS,
      geoThreats: INITIAL_GEO_THREATS,
      systemServices: INITIAL_SYSTEM_SERVICES,
      notifications: INITIAL_NOTIFICATIONS,
    });
  },

  clearLocalHistory: () => {
    clearAllNexusStorage();
    set({
      preferences: DEFAULT_PREFERENCES,
      widgets: DEFAULT_WIDGETS,
      simulationRunning: DEFAULT_PREFERENCES.simulationEnabled,
      ipLookupHistory: [],
      reportHistory: [],
      terminalHistory: INITIAL_TERMINAL_WELCOME,
    });
  },
}));
