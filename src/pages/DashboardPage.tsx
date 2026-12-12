import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Filter,
  RefreshCw,
  Search,
  Server,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/PageHeader';
import { SeverityBadge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/StateDisplay';
import {
  buildTimeSeriesBuckets,
  computeUnifiedMetrics,
} from '@/engine/simulationEngine';
import { useNexusStore } from '@/store/useNexusStore';
import { DashboardWidgetConfig, SecurityEvent, Severity } from '@/types/nexus';

const SEVERITY_COLORS: Record<Severity, string> = {
  critical: '#FF4545',
  high: '#FF9F43',
  medium: '#FFD166',
  low: '#57C785',
};

const WIDGET_LABELS: Record<keyof DashboardWidgetConfig, string> = {
  kpis: 'Primary KPI Counters',
  healthScore: 'Security Health Score',
  trafficOverview: 'Network Traffic Overview',
  severityDistribution: 'Threat Severity Distribution',
  activityTimeline: 'Threat Activity Timeline',
  topCountries: 'Top Source Countries',
  recentEvents: 'Recent Security Events',
  systemStatus: 'System Service Status',
};

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();

  const threats = useNexusStore((s) => s.threats);
  const events = useNexusStore((s) => s.events);
  const vulnerabilities = useNexusStore((s) => s.vulnerabilities);
  const trafficHistory = useNexusStore((s) => s.trafficHistory);
  const systemServices = useNexusStore((s) => s.systemServices);
  const defaultTimeRange = useNexusStore((s) => s.preferences.defaultTimeRange);
  const widgets = useNexusStore((s) => s.widgets);
  const toggleWidget = useNexusStore((s) => s.toggleWidget);
  const resetWidgets = useNexusStore((s) => s.resetWidgets);
  const refreshSimulationData = useNexusStore((s) => s.refreshSimulationData);
  const pushToast = useNexusStore((s) => s.pushToast);

  const [timeRange, setTimeRange] = useState<'1h' | '6h' | '24h' | '7d'>(
    defaultTimeRange
  );
  const [severityFilter, setSeverityFilter] = useState<Severity | 'all'>('all');
  const [eventQuery, setEventQuery] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<SecurityEvent | null>(null);
  const [customizeOpen, setCustomizeOpen] = useState(false);

  const metrics = useMemo(
    () => computeUnifiedMetrics(threats, events, vulnerabilities),
    [threats, events, vulnerabilities]
  );

  const timelineBuckets = useMemo(
    () => buildTimeSeriesBuckets(timeRange, events),
    [timeRange, events]
  );

  const severityChartData = useMemo(
    () => [
      { name: 'Critical', value: metrics.severityCounts.critical, color: SEVERITY_COLORS.critical },
      { name: 'High', value: metrics.severityCounts.high, color: SEVERITY_COLORS.high },
      { name: 'Medium', value: metrics.severityCounts.medium, color: SEVERITY_COLORS.medium },
      { name: 'Low', value: metrics.severityCounts.low, color: SEVERITY_COLORS.low },
    ],
    [metrics.severityCounts]
  );

  const filteredEvents = useMemo(() => {
    const q = eventQuery.trim().toLowerCase();
    return events
      .filter((e) => (severityFilter === 'all' ? true : e.severity === severityFilter))
      .filter(
        (e) =>
          !q ||
          e.eventType.toLowerCase().includes(q) ||
          e.sourceIp.toLowerCase().includes(q) ||
          e.destinationIp.toLowerCase().includes(q) ||
          e.sensor.toLowerCase().includes(q) ||
          e.sourceCountry.toLowerCase().includes(q)
      )
      .slice(0, 10);
  }, [events, severityFilter, eventQuery]);

  const handleRefresh = () => {
    refreshSimulationData();
    pushToast({
      title: 'Telemetry Refreshed',
      description: 'Simulated SOC sensors polled for latest activity.',
      variant: 'success',
    });
  };

  const healthColor =
    metrics.securityHealthScore >= 80
      ? '#A3FF12'
      : metrics.securityHealthScore >= 60
        ? '#FFD166'
        : '#FF4545';

  const maxCountryCount = Math.max(
    1,
    metrics.topCountries[0]?.count ?? 1
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="SOC Command Overview"
        description="Unified Security Operations telemetry, threat posture, and simulated sensor health."
        badge="DEMO TELEMETRY"
        actions={
          <>
            <div
              role="group"
              aria-label="Time range selector"
              className="inline-flex rounded-md bg-nexus-card border border-nexus-border p-0.5"
            >
              {(['1h', '6h', '24h', '7d'] as const).map((range) => (
                <button
                  key={range}
                  type="button"
                  onClick={() => setTimeRange(range)}
                  className={`px-2.5 py-1 text-xs font-mono rounded transition-colors ${
                    timeRange === range
                      ? 'bg-nexus-green text-black font-semibold'
                      : 'text-nexus-muted hover:text-nexus-text'
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setCustomizeOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-nexus-card border border-nexus-border hover:border-nexus-green/50 text-xs font-medium text-nexus-text transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-nexus-green" />
              Widgets
            </button>

            <button
              type="button"
              onClick={handleRefresh}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-nexus-green text-black text-xs font-semibold hover:brightness-110 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh Data
            </button>
          </>
        }
      />

      {/* Row 1: Primary KPI Cards */}
      {widgets.kpis && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <Card highlight>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-nexus-muted uppercase tracking-wider">
                  Total Security Events
                </p>
                <p className="text-3xl font-bold font-mono text-nexus-text mt-2">
                  {metrics.totalSecurityEvents.toLocaleString()}
                </p>
                <p className="text-xs text-nexus-green mt-1.5 font-mono">
                  Active telemetry stream ({timeRange})
                </p>
              </div>
              <div className="p-2.5 rounded-lg bg-nexus-green/10 border border-nexus-green/25 text-nexus-green">
                <Activity className="w-5 h-5" />
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-nexus-muted uppercase tracking-wider">
                  Critical Threats
                </p>
                <p className="text-3xl font-bold font-mono text-nexus-critical mt-2">
                  {metrics.criticalThreats}
                </p>
                <p className="text-xs text-nexus-muted mt-1.5">
                  Unresolved severity-1 indicators
                </p>
              </div>
              <div className="p-2.5 rounded-lg bg-nexus-critical/10 border border-nexus-critical/25 text-nexus-critical">
                <ShieldAlert className="w-5 h-5" />
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-nexus-muted uppercase tracking-wider">
                  High-Risk Incidents
                </p>
                <p className="text-3xl font-bold font-mono text-nexus-high mt-2">
                  {metrics.highRiskIncidents}
                </p>
                <p className="text-xs text-nexus-muted mt-1.5">
                  Critical + High active threats
                </p>
              </div>
              <div className="p-2.5 rounded-lg bg-nexus-high/10 border border-nexus-high/25 text-nexus-high">
                <AlertTriangle className="w-5 h-5" />
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-nexus-muted uppercase tracking-wider">
                  Active Investigations
                </p>
                <p className="text-3xl font-bold font-mono text-nexus-text mt-2">
                  {metrics.activeInvestigations}
                </p>
                <p className="text-xs text-nexus-muted mt-1.5">
                  Open &amp; in-progress analyst cases
                </p>
              </div>
              <div className="p-2.5 rounded-lg bg-nexus-secondary border border-nexus-border text-nexus-green">
                <Search className="w-5 h-5" />
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Row 2: Network Traffic + Security Health Score + Severity Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {widgets.trafficOverview && (
          <Card
            className={
              widgets.healthScore || widgets.severityDistribution
                ? 'lg:col-span-6'
                : 'lg:col-span-12'
            }
            title="Network Traffic Overview"
            subtitle="Simulated perimeter ingress & egress throughput (Mbps)"
            headerAction={
              <button
                type="button"
                onClick={() => navigate('/network')}
                className="text-xs text-nexus-green hover:underline inline-flex items-center gap-1"
              >
                Live Monitor <ExternalLink className="w-3 h-3" />
              </button>
            }
          >
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trafficHistory}>
                  <defs>
                    <linearGradient id="dashInGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#A3FF12" stopOpacity={0.32} />
                      <stop offset="95%" stopColor="#A3FF12" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="dashOutGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#57C785" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#57C785" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#242B25" />
                  <XAxis dataKey="time" stroke="#89948B" fontSize={11} />
                  <YAxis stroke="#89948B" fontSize={11} unit="M" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#101411',
                      borderColor: '#242B25',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="inboundMbps"
                    name="Inbound Mbps"
                    stroke="#A3FF12"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#dashInGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="outboundMbps"
                    name="Outbound Mbps"
                    stroke="#57C785"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#dashOutGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        )}

        {widgets.severityDistribution && (
          <Card
            className="lg:col-span-3"
            title="Threat Severity"
            subtitle="Active feed distribution"
          >
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={severityChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={44}
                    outerRadius={68}
                    paddingAngle={3}
                  >
                    {severityChartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#101411',
                      borderColor: '#242B25',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-2">
              {severityChartData.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between px-2.5 py-1.5 rounded bg-nexus-secondary border border-nexus-border text-xs"
                >
                  <span className="flex items-center gap-1.5 text-nexus-muted">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    {item.name}
                  </span>
                  <span className="font-mono font-semibold text-nexus-text">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        )}

        {widgets.healthScore && (
          <Card
            className="lg:col-span-3"
            title="Security Health Score"
            subtitle="Composite posture index"
          >
            <div className="flex flex-col items-center justify-center py-2">
              <div className="relative w-36 h-36 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                  <circle
                    cx="60"
                    cy="60"
                    r="50"
                    fill="none"
                    stroke="#151B16"
                    strokeWidth="10"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="50"
                    fill="none"
                    stroke={healthColor}
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={`${(metrics.securityHealthScore / 100) * 314.16} 314.16`}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold font-mono text-nexus-text">
                    {metrics.securityHealthScore}
                  </span>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-nexus-muted">
                    / 100 Posture
                  </span>
                </div>
              </div>
              <div className="w-full mt-3 space-y-1.5 text-xs">
                <div className="flex items-center justify-between text-nexus-muted">
                  <span>Open Critical CVEs</span>
                  <span className="font-mono text-nexus-text">
                    {
                      vulnerabilities.filter(
                        (v) => v.status === 'Open' && v.severity === 'critical'
                      ).length
                    }
                  </span>
                </div>
                <div className="flex items-center justify-between text-nexus-muted">
                  <span>Unresolved High/Crit</span>
                  <span className="font-mono text-nexus-text">
                    {metrics.highRiskIncidents}
                  </span>
                </div>
              </div>
            </div>
          </Card>
        )}
      </div>

      {/* Row 3: Threat Activity Timeline + Top Countries + System Status */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {widgets.activityTimeline && (
          <Card
            className="lg:col-span-6"
            title={`Threat Activity Timeline (${timeRange})`}
            subtitle="Stacked severity volume across selected window"
          >
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={timelineBuckets}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#242B25" />
                  <XAxis dataKey="label" stroke="#89948B" fontSize={11} />
                  <YAxis stroke="#89948B" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#101411',
                      borderColor: '#242B25',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="critical" stackId="a" name="Critical" fill="#FF4545" />
                  <Bar dataKey="high" stackId="a" name="High" fill="#FF9F43" />
                  <Bar dataKey="medium" stackId="a" name="Medium" fill="#FFD166" />
                  <Bar
                    dataKey="low"
                    stackId="a"
                    name="Low"
                    fill="#57C785"
                    radius={[3, 3, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        )}

        {widgets.topCountries && (
          <Card
            className="lg:col-span-3"
            title="Top Source Countries"
            subtitle="Origin distribution in simulated feed"
          >
            <div className="space-y-3">
              {metrics.topCountries.slice(0, 6).map((item) => {
                const pct = Math.round((item.count / maxCountryCount) * 100);
                return (
                  <div key={item.code}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-nexus-text font-medium flex items-center gap-2">
                        <span className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-nexus-secondary border border-nexus-border text-nexus-green">
                          {item.code}
                        </span>
                        {item.country}
                      </span>
                      <span className="font-mono text-nexus-muted">{item.count}</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-nexus-secondary overflow-hidden">
                      <div
                        className="h-full rounded-full bg-nexus-green transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        )}

        {widgets.systemStatus && (
          <Card
            className="lg:col-span-3"
            title="System Status"
            subtitle="Simulated SOC sensor pipeline"
          >
            <div className="space-y-2.5">
              {systemServices.map((svc) => (
                <div
                  key={svc.name}
                  className="flex items-center justify-between p-2.5 rounded-md bg-nexus-secondary border border-nexus-border"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      {svc.status === 'Operational' ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-nexus-green shrink-0" />
                      ) : (
                        <Server className="w-3.5 h-3.5 text-nexus-high shrink-0" />
                      )}
                      <span className="text-xs font-medium text-nexus-text truncate">
                        {svc.name}
                      </span>
                    </div>
                    <div className="text-[10px] font-mono text-nexus-muted mt-0.5 pl-5">
                      Uptime {svc.uptime} · {svc.latencyMs}ms
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                      svc.status === 'Operational'
                        ? 'text-nexus-green bg-nexus-green/10'
                        : 'text-nexus-high bg-nexus-high/10'
                    }`}
                  >
                    {svc.status}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>

      {/* Row 4: Recent Security Events Table */}
      {widgets.recentEvents && (
        <Card
          title="Recent Security Events"
          subtitle="Click any telemetry row to inspect event metadata and pivot to investigation"
          headerAction={
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-nexus-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={eventQuery}
                  onChange={(e) => setEventQuery(e.target.value)}
                  placeholder="Filter events or IP..."
                  aria-label="Filter recent security events"
                  className="pl-8 pr-3 py-1.5 text-xs rounded-md bg-nexus-secondary border border-nexus-border text-nexus-text placeholder:text-nexus-muted focus:outline-none focus:border-nexus-green"
                />
              </div>
              <div className="flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-nexus-muted" />
                <select
                  value={severityFilter}
                  onChange={(e) =>
                    setSeverityFilter(e.target.value as Severity | 'all')
                  }
                  aria-label="Filter events by severity"
                  className="px-2.5 py-1.5 text-xs rounded-md bg-nexus-secondary border border-nexus-border text-nexus-text focus:outline-none focus:border-nexus-green"
                >
                  <option value="all">All Severities</option>
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
            </div>
          }
        >
          {filteredEvents.length === 0 ? (
            <EmptyState
              title="No matching security events"
              description="Adjust your search query or severity filter to view recent telemetry."
              action={
                <button
                  type="button"
                  onClick={() => {
                    setEventQuery('');
                    setSeverityFilter('all');
                  }}
                  className="px-3 py-1.5 text-xs font-medium rounded bg-nexus-secondary border border-nexus-border hover:border-nexus-green"
                >
                  Clear Filters
                </button>
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-nexus-border text-[11px] font-mono uppercase tracking-wider text-nexus-muted">
                    <th className="py-2.5 pr-3">Event ID</th>
                    <th className="py-2.5 px-3">Severity</th>
                    <th className="py-2.5 px-3">Event Type</th>
                    <th className="py-2.5 px-3">Source IP</th>
                    <th className="py-2.5 px-3">Destination</th>
                    <th className="py-2.5 px-3">Protocol</th>
                    <th className="py-2.5 px-3">Action</th>
                    <th className="py-2.5 pl-3 text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-nexus-border/70 text-xs">
                  {filteredEvents.map((evt) => (
                    <tr
                      key={evt.id}
                      onClick={() => setSelectedEvent(evt)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedEvent(evt);
                        }
                      }}
                      tabIndex={0}
                      className="hover:bg-nexus-secondary/70 cursor-pointer transition-colors focus:outline-none focus:bg-nexus-secondary"
                    >
                      <td className="py-2.5 pr-3 font-mono text-nexus-green whitespace-nowrap">
                        {evt.id}
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <SeverityBadge severity={evt.severity} />
                      </td>
                      <td className="py-2.5 px-3 font-medium text-nexus-text min-w-[180px]">
                        {evt.eventType}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-nexus-muted whitespace-nowrap">
                        {evt.sourceIp} ({evt.sourceCountryCode})
                      </td>
                      <td className="py-2.5 px-3 font-mono text-nexus-muted whitespace-nowrap">
                        {evt.destinationIp}:{evt.port}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-nexus-text whitespace-nowrap">
                        {evt.protocol}
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded bg-nexus-secondary border border-nexus-border text-[11px]">
                          {evt.action}
                        </span>
                      </td>
                      <td className="py-2.5 pl-3 text-right font-mono text-nexus-muted whitespace-nowrap">
                        {evt.timestamp.slice(11, 19)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {/* Event Detail Modal */}
      <Modal
        open={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
        title={selectedEvent ? `${selectedEvent.id} — ${selectedEvent.eventType}` : ''}
        subtitle={
          selectedEvent
            ? `Sensor: ${selectedEvent.sensor} · Captured ${new Date(
                selectedEvent.timestamp
              ).toLocaleString()}`
            : ''
        }
      >
        {selectedEvent && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <SeverityBadge severity={selectedEvent.severity} />
              <span className="px-2 py-0.5 text-xs font-mono rounded bg-nexus-secondary border border-nexus-border">
                Action: {selectedEvent.action}
              </span>
              <span className="px-2 py-0.5 text-xs font-mono rounded bg-nexus-secondary border border-nexus-border">
                {selectedEvent.protocol}/{selectedEvent.port}
              </span>
            </div>

            <div className="p-3.5 rounded-lg bg-nexus-secondary border border-nexus-border text-xs text-nexus-text leading-relaxed">
              {selectedEvent.summary}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-nexus-bg border border-nexus-border">
                <span className="text-nexus-muted block">Source Endpoint</span>
                <span className="font-mono text-nexus-text font-semibold mt-0.5 block">
                  {selectedEvent.sourceIp} ({selectedEvent.sourceCountry})
                </span>
              </div>
              <div className="p-3 rounded-lg bg-nexus-bg border border-nexus-border">
                <span className="text-nexus-muted block">Destination Endpoint</span>
                <span className="font-mono text-nexus-text font-semibold mt-0.5 block">
                  {selectedEvent.destinationIp}:{selectedEvent.port}
                </span>
              </div>
              <div className="p-3 rounded-lg bg-nexus-bg border border-nexus-border">
                <span className="text-nexus-muted block">Sensor Node</span>
                <span className="font-mono text-nexus-text mt-0.5 block">
                  {selectedEvent.sensor}
                </span>
              </div>
              <div className="p-3 rounded-lg bg-nexus-bg border border-nexus-border">
                <span className="text-nexus-muted block">Payload Volume</span>
                <span className="font-mono text-nexus-text mt-0.5 block">
                  {selectedEvent.bytesTransferred.toLocaleString()} bytes
                </span>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-nexus-border">
              <button
                type="button"
                onClick={() => {
                  const ip = selectedEvent.sourceIp;
                  setSelectedEvent(null);
                  navigate(`/ip-intelligence?ip=${encodeURIComponent(ip)}`);
                }}
                className="px-3 py-1.5 text-xs font-medium rounded-md bg-nexus-secondary border border-nexus-border hover:border-nexus-green text-nexus-text transition-colors"
              >
                Inspect Source IP
              </button>
              {selectedEvent.relatedThreatId && (
                <button
                  type="button"
                  onClick={() => {
                    const id = selectedEvent.relatedThreatId!;
                    setSelectedEvent(null);
                    navigate(`/threats?selected=${encodeURIComponent(id)}`);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-nexus-green text-black hover:brightness-110 transition"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Open Related Threat ({selectedEvent.relatedThreatId})
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Customize Widgets Modal */}
      <Modal
        open={customizeOpen}
        onClose={() => setCustomizeOpen(false)}
        title="Customize Dashboard Widgets"
        subtitle="Toggle visible telemetry modules. Changes persist automatically in LocalStorage."
        maxWidthClass="max-w-md"
      >
        <div className="space-y-2.5">
          {(Object.keys(WIDGET_LABELS) as Array<keyof DashboardWidgetConfig>).map(
            (key) => (
              <label
                key={key}
                className="flex items-center justify-between p-3 rounded-lg bg-nexus-secondary border border-nexus-border cursor-pointer hover:border-nexus-green/40 transition-colors"
              >
                <span className="text-xs font-medium text-nexus-text">
                  {WIDGET_LABELS[key]}
                </span>
                <input
                  type="checkbox"
                  checked={widgets[key]}
                  onChange={() => toggleWidget(key)}
                  className="h-4 w-4 accent-[#A3FF12] cursor-pointer"
                />
              </label>
            )
          )}
          <div className="flex justify-between items-center pt-3 border-t border-nexus-border">
            <button
              type="button"
              onClick={resetWidgets}
              className="text-xs text-nexus-muted hover:text-nexus-green"
            >
              Restore Defaults
            </button>
            <button
              type="button"
              onClick={() => setCustomizeOpen(false)}
              className="px-4 py-1.5 text-xs font-semibold rounded-md bg-nexus-green text-black"
            >
              Done
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
