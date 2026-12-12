import React, { useMemo, useState } from 'react';
import { Download, FileSpreadsheet, TrendingDown, TrendingUp } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import {
  buildTimeSeriesBuckets,
  computeUnifiedMetrics,
} from '@/engine/simulationEngine';
import { useNexusStore } from '@/store/useNexusStore';
import { downloadCsvFile, downloadPdfReport } from '@/utils/exporters';

const SEVERITY_COLORS = ['#FF4545', '#FF9F43', '#FFD166', '#57C785'];

export const AnalyticsPage: React.FC = () => {
  const threats = useNexusStore((s) => s.threats);
  const events = useNexusStore((s) => s.events);
  const vulnerabilities = useNexusStore((s) => s.vulnerabilities);
  const displayName = useNexusStore((s) => s.preferences.displayName);
  const addReportRecord = useNexusStore((s) => s.addReportRecord);
  const pushToast = useNexusStore((s) => s.pushToast);

  const [dateRange, setDateRange] = useState<'1h' | '6h' | '24h' | '7d'>('24h');

  const metrics = useMemo(
    () => computeUnifiedMetrics(threats, events, vulnerabilities),
    [threats, events, vulnerabilities]
  );

  const buckets = useMemo(
    () => buildTimeSeriesBuckets(dateRange, events),
    [dateRange, events]
  );

  const historicalComparison = useMemo(
    () =>
      buckets.map((b, idx) => ({
        period: b.label,
        current: b.total,
        previous: Math.max(2, Math.round(b.total * (0.78 + (idx % 3) * 0.14))),
      })),
    [buckets]
  );

  const severityPie = useMemo(
    () => [
      { name: 'Critical', value: metrics.severityCounts.critical },
      { name: 'High', value: metrics.severityCounts.high },
      { name: 'Medium', value: metrics.severityCounts.medium },
      { name: 'Low', value: metrics.severityCounts.low },
    ],
    [metrics.severityCounts]
  );

  const currentTotal = historicalComparison.reduce((s, d) => s + d.current, 0);
  const previousTotal = Math.max(
    1,
    historicalComparison.reduce((s, d) => s + d.previous, 0)
  );
  const deltaPct = Math.round(((currentTotal - previousTotal) / previousTotal) * 100);

  const handleExportCsv = () => {
    const rows = buckets.map((b) => ({
      TimeBucket: b.label,
      Range: dateRange,
      Critical: b.critical,
      High: b.high,
      Medium: b.medium,
      Low: b.low,
      TotalEvents: b.total,
      InboundMbps: b.inboundMbps,
      OutboundMbps: b.outboundMbps,
    }));
    downloadCsvFile(`nexus-analytics-${dateRange}.csv`, rows);
    addReportRecord({
      id: `RPT-${Date.now().toString().slice(-5)}`,
      title: `Security Analytics Export (${dateRange})`,
      type: 'Security Summary',
      format: 'CSV',
      createdAt: new Date().toISOString(),
      generatedBy: displayName,
      recordCount: rows.length,
      summary: `Exported ${rows.length} analytics time buckets for ${dateRange} range.`,
    });
    pushToast({
      title: 'Analytics CSV Exported',
      description: `Saved nexus-analytics-${dateRange}.csv`,
      variant: 'success',
    });
  };

  const handleExportPdf = () => {
    downloadPdfReport({
      filename: `nexus-analytics-${dateRange}.pdf`,
      title: `Security Analytics Report (${dateRange})`,
      subtitle: 'Simulated SOC Trend & Posture Analysis',
      generatedBy: displayName,
      sections: [
        {
          heading: 'Executive Posture Summary',
          lines: [
            `Security Health Score: ${metrics.securityHealthScore}/100`,
            `Total Security Events: ${metrics.totalSecurityEvents}`,
            `Active Investigations: ${metrics.activeInvestigations}`,
            `Period Volume Delta vs Prior Baseline: ${deltaPct >= 0 ? '+' : ''}${deltaPct}%`,
          ],
        },
        {
          heading: 'Protocol Distribution',
          lines: metrics.protocolCounts.map(
            (p) => `${p.protocol}: ${p.count} events (${p.percentage}%)`
          ),
        },
        {
          heading: 'Top Source Countries',
          lines: metrics.topCountries
            .slice(0, 6)
            .map((c) => `${c.country} (${c.code}): ${c.count} events`),
        },
      ],
    });
    addReportRecord({
      id: `RPT-${Date.now().toString().slice(-5)}`,
      title: `Security Analytics PDF (${dateRange})`,
      type: 'Security Summary',
      format: 'PDF',
      createdAt: new Date().toISOString(),
      generatedBy: displayName,
      recordCount: buckets.length,
      summary: `Generated analytics PDF summary for ${dateRange} window.`,
    });
    pushToast({
      title: 'Analytics PDF Downloaded',
      description: `Saved nexus-analytics-${dateRange}.pdf`,
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Security Analytics"
        description="Cross-module trend modeling, protocol breakdowns, and baseline comparisons."
        badge="INTERACTIVE ANALYTICS"
        actions={
          <>
            <div
              role="group"
              aria-label="Analytics date range"
              className="inline-flex rounded-md bg-nexus-card border border-nexus-border p-0.5"
            >
              {(['1h', '6h', '24h', '7d'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setDateRange(r)}
                  className={`px-2.5 py-1 text-xs font-mono rounded transition-colors ${
                    dateRange === r
                      ? 'bg-nexus-green text-black font-semibold'
                      : 'text-nexus-muted hover:text-nexus-text'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-nexus-card border border-nexus-border hover:border-nexus-green text-xs font-medium text-nexus-text"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-nexus-green" />
              Export CSV
            </button>

            <button
              type="button"
              onClick={handleExportPdf}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-nexus-green text-black text-xs font-semibold hover:brightness-110"
            >
              <Download className="w-3.5 h-3.5" />
              Export PDF
            </button>
          </>
        }
      />

      {/* Analytics KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <span className="text-xs text-nexus-muted">Window Event Volume ({dateRange})</span>
          <p className="text-2xl font-bold font-mono text-nexus-text mt-1">
            {currentTotal}
          </p>
        </Card>
        <Card>
          <span className="text-xs text-nexus-muted">Prior Baseline Comparison</span>
          <div className="flex items-center gap-2 mt-1">
            <span
              className={`text-2xl font-bold font-mono ${
                deltaPct > 0 ? 'text-nexus-high' : 'text-nexus-green'
              }`}
            >
              {deltaPct >= 0 ? `+${deltaPct}%` : `${deltaPct}%`}
            </span>
            {deltaPct > 0 ? (
              <TrendingUp className="w-5 h-5 text-nexus-high" />
            ) : (
              <TrendingDown className="w-5 h-5 text-nexus-green" />
            )}
          </div>
        </Card>
        <Card>
          <span className="text-xs text-nexus-muted">Dominant Protocol</span>
          <p className="text-2xl font-bold font-mono text-nexus-green mt-1">
            {metrics.protocolCounts[0]?.protocol ?? 'HTTPS'} (
            {metrics.protocolCounts[0]?.percentage ?? 0}%)
          </p>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card
          className="lg:col-span-7"
          title="Threat & Incident Trends"
          subtitle={`Multi-severity trajectory over ${dateRange}`}
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={buckets}>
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
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line
                  type="monotone"
                  dataKey="critical"
                  name="Critical"
                  stroke="#FF4545"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="high"
                  name="High"
                  stroke="#FF9F43"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="medium"
                  name="Medium"
                  stroke="#FFD166"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="low"
                  name="Low"
                  stroke="#57C785"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card
          className="lg:col-span-5"
          title="Historical Comparison"
          subtitle="Current period vs simulated prior baseline"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={historicalComparison}>
                <CartesianGrid strokeDasharray="3 3" stroke="#242B25" />
                <XAxis dataKey="period" stroke="#89948B" fontSize={11} />
                <YAxis stroke="#89948B" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#101411',
                    borderColor: '#242B25',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar
                  dataKey="current"
                  name="Current Window"
                  fill="#A3FF12"
                  radius={[3, 3, 0, 0]}
                />
                <Bar
                  dataKey="previous"
                  name="Prior Baseline"
                  fill="#2E3B30"
                  radius={[3, 3, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card
          className="lg:col-span-4"
          title="Incident Severity Share"
          subtitle="Unified across active threat feed"
        >
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={severityPie}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={3}
                >
                  {severityPie.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={SEVERITY_COLORS[idx]}
                      stroke="none"
                    />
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
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card
          className="lg:col-span-4"
          title="Protocol Distribution"
          subtitle="Observed security event protocols"
        >
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.protocolCounts}>
                <CartesianGrid strokeDasharray="3 3" stroke="#242B25" />
                <XAxis dataKey="protocol" stroke="#89948B" fontSize={11} />
                <YAxis stroke="#89948B" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#101411',
                    borderColor: '#242B25',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Events" fill="#A3FF12" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card
          className="lg:col-span-4"
          title="Country Distribution"
          subtitle="Events by simulated origin region"
        >
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.topCountries.slice(0, 6)} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#242B25" />
                <XAxis type="number" stroke="#89948B" fontSize={11} />
                <YAxis
                  dataKey="code"
                  type="category"
                  stroke="#89948B"
                  fontSize={11}
                  width={36}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#101411',
                    borderColor: '#242B25',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Events" fill="#57C785" radius={[0, 3, 3, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
};
