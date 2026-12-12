import React from 'react';
import {
  Activity,
  Download,
  FileSpreadsheet,
  FileText,
  Radar,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState } from '@/components/ui/StateDisplay';
import { computeUnifiedMetrics } from '@/engine/simulationEngine';
import { useNexusStore } from '@/store/useNexusStore';
import { ReportType } from '@/types/nexus';
import { downloadCsvFile, downloadPdfReport } from '@/utils/exporters';

interface ReportTemplate {
  type: ReportType;
  title: string;
  description: string;
  icon: React.ReactNode;
}

const TEMPLATES: ReportTemplate[] = [
  {
    type: 'Security Summary',
    title: 'Executive Security Summary',
    description:
      'Consolidated SOC health score, KPI counts, top countries, and active service telemetry.',
    icon: <ShieldCheck className="w-5 h-5 text-nexus-green" />,
  },
  {
    type: 'Threat Investigation',
    title: 'Threat Intelligence & IoC Report',
    description:
      'Full inventory of threat feed records, MITRE ATT&CK techniques, indicators, and analyst status.',
    icon: <ShieldAlert className="w-5 h-5 text-nexus-critical" />,
  },
  {
    type: 'Network Activity',
    title: 'Network Activity & Socket Report',
    description:
      'Bandwidth throughput snapshots, protocol distributions, active socket flows, and firewall logs.',
    icon: <Activity className="w-5 h-5 text-nexus-low" />,
  },
  {
    type: 'Vulnerability Assessment',
    title: 'Sample Vulnerability Assessment',
    description:
      'Sample CVE findings, CVSS v3.1 scores, affected products, and remediation checklists.',
    icon: <Radar className="w-5 h-5 text-nexus-high" />,
  },
];

export const ReportsPage: React.FC = () => {
  const threats = useNexusStore((s) => s.threats);
  const events = useNexusStore((s) => s.events);
  const vulnerabilities = useNexusStore((s) => s.vulnerabilities);
  const connections = useNexusStore((s) => s.connections);
  const trafficHistory = useNexusStore((s) => s.trafficHistory);
  const reportHistory = useNexusStore((s) => s.reportHistory);
  const displayName = useNexusStore((s) => s.preferences.displayName);
  const addReportRecord = useNexusStore((s) => s.addReportRecord);
  const pushToast = useNexusStore((s) => s.pushToast);

  const metrics = computeUnifiedMetrics(threats, events, vulnerabilities);

  const generateReport = (type: ReportType, format: 'PDF' | 'CSV') => {
    const slug = type.toLowerCase().replace(/\s+/g, '-');
    const dateStamp = new Date().toISOString().slice(0, 10);
    const filename = `nexus-${slug}-${dateStamp}.${format.toLowerCase()}`;
    let recordCount = 0;
    let summary = '';

    if (type === 'Security Summary') {
      const rows = events.map((e) => ({
        EventID: e.id,
        Timestamp: e.timestamp,
        Severity: e.severity,
        EventType: e.eventType,
        SourceIP: e.sourceIp,
        DestinationIP: e.destinationIp,
        Protocol: e.protocol,
        Action: e.action,
        Country: e.sourceCountry,
      }));
      recordCount = rows.length;
      summary = `Health Score ${metrics.securityHealthScore}/100 across ${rows.length} security events.`;

      if (format === 'CSV') {
        downloadCsvFile(filename, rows);
      } else {
        downloadPdfReport({
          filename,
          title: 'Executive Security Summary Report',
          subtitle: 'NEXUS Simulated SOC Telemetry Digest',
          generatedBy: displayName,
          sections: [
            {
              heading: 'SOC Posture KPIs',
              lines: [
                `Security Health Score: ${metrics.securityHealthScore}/100`,
                `Total Security Events: ${metrics.totalSecurityEvents}`,
                `Critical Threats (Unresolved): ${metrics.criticalThreats}`,
                `High-Risk Incidents: ${metrics.highRiskIncidents}`,
                `Active Investigations: ${metrics.activeInvestigations}`,
                `Open Sample Vulnerabilities: ${metrics.openVulnerabilities}`,
              ],
            },
            {
              heading: 'Recent Security Events (Top 10)',
              lines: events
                .slice(0, 10)
                .map(
                  (e) =>
                    `${e.id} [${e.severity.toUpperCase()}] ${e.eventType} | ${e.sourceIp} -> ${e.destinationIp} (${e.action})`
                ),
            },
          ],
        });
      }
    } else if (type === 'Threat Investigation') {
      const rows = threats.map((t) => ({
        ThreatID: t.id,
        Title: t.title,
        Severity: t.severity,
        Category: t.category,
        Status: t.status,
        IndicatorType: t.indicator.type,
        IndicatorValue: t.indicator.value,
        Confidence: t.indicator.confidence,
        TargetAsset: t.targetAsset,
        MITRE: t.mitreTechniqueId,
        Timestamp: t.timestamp,
      }));
      recordCount = rows.length;
      summary = `${rows.length} threat intelligence records exported.`;

      if (format === 'CSV') {
        downloadCsvFile(filename, rows);
      } else {
        downloadPdfReport({
          filename,
          title: 'Threat Intelligence & Investigation Report',
          subtitle: 'IoC Feed & Case Disposition',
          generatedBy: displayName,
          sections: [
            {
              heading: 'Threat Feed Summary',
              lines: [
                `Total Tracked Threats: ${threats.length}`,
                `Critical: ${metrics.severityCounts.critical} | High: ${metrics.severityCounts.high} | Medium: ${metrics.severityCounts.medium} | Low: ${metrics.severityCounts.low}`,
              ],
            },
            {
              heading: 'Threat Records',
              lines: threats.map(
                (t) =>
                  `${t.id} [${t.severity.toUpperCase()} / ${t.status}] ${t.title} — IoC: ${t.indicator.value} (${t.mitreTechniqueId})`
              ),
            },
          ],
        });
      }
    } else if (type === 'Network Activity') {
      const rows = connections.map((c) => ({
        FlowID: c.id,
        Source: `${c.sourceIp}:${c.sourcePort}`,
        Destination: `${c.destinationIp}:${c.destinationPort}`,
        Protocol: c.protocol,
        State: c.state,
        BandwidthKbps: c.bandwidthKbps,
        PacketsPerSec: c.packetsPerSec,
        LatencyMs: c.latencyMs,
        Flagged: c.flagged,
      }));
      recordCount = rows.length;
      const latest = trafficHistory[trafficHistory.length - 1];
      summary = `${rows.length} active flows; latest ingress ${latest?.inboundMbps ?? 0} Mbps.`;

      if (format === 'CSV') {
        downloadCsvFile(filename, rows);
      } else {
        downloadPdfReport({
          filename,
          title: 'Network Activity & Socket Telemetry Report',
          subtitle: 'Simulated Bandwidth & Connection Analysis',
          generatedBy: displayName,
          sections: [
            {
              heading: 'Bandwidth Snapshot',
              lines: [
                `Latest Inbound Throughput: ${latest?.inboundMbps ?? 0} Mbps`,
                `Latest Outbound Throughput: ${latest?.outboundMbps ?? 0} Mbps`,
                `Blocked Packets (Last Interval): ${latest?.blockedPackets ?? 0}`,
                `Monitored Flows: ${connections.length}`,
              ],
            },
            {
              heading: 'Active Socket Flows',
              lines: connections.map(
                (c) =>
                  `${c.id} | ${c.protocol} | ${c.sourceIp}:${c.sourcePort} -> ${c.destinationIp}:${c.destinationPort} [${c.state}] ${c.bandwidthKbps} Kbps`
              ),
            },
          ],
        });
      }
    } else {
      const rows = vulnerabilities.map((v) => ({
        CVE_ID: v.id,
        Title: v.title,
        Severity: v.severity,
        CVSS: v.cvssScore,
        AffectedProduct: v.affectedProduct,
        AffectedVersion: v.affectedVersion,
        ExposedHosts: v.affectedHostsCount,
        Status: v.status,
        Published: v.publishedDate,
      }));
      recordCount = rows.length;
      summary = `${rows.length} sample CVE advisories (${metrics.openVulnerabilities} open).`;

      if (format === 'CSV') {
        downloadCsvFile(filename, rows);
      } else {
        downloadPdfReport({
          filename,
          title: 'Sample Vulnerability Assessment Report',
          subtitle: 'Synthetic CVE Inventory & Remediation Guidance',
          generatedBy: displayName,
          sections: [
            {
              heading: 'Exposure Overview',
              lines: [
                `Total Sample Advisories: ${vulnerabilities.length}`,
                `Open Findings: ${metrics.openVulnerabilities}`,
              ],
            },
            {
              heading: 'Vulnerability Details',
              lines: vulnerabilities.map(
                (v) =>
                  `${v.id} (CVSS ${v.cvssScore.toFixed(1)} | ${v.status}) — ${v.affectedProduct}: ${v.remediation[0] ?? 'Apply vendor patch.'}`
              ),
            },
          ],
        });
      }
    }

    addReportRecord({
      id: `RPT-${Date.now().toString().slice(-5)}`,
      title: `${type} (${format})`,
      type,
      format,
      createdAt: new Date().toISOString(),
      generatedBy: displayName,
      recordCount,
      summary,
    });

    pushToast({
      title: `${format} Report Generated`,
      description: `Downloaded ${filename}`,
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Exports"
        description="Generate downloadable PDF executive reports and CSV telemetry exports from live simulated state."
        badge={`${reportHistory.length} ARCHIVED`}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {TEMPLATES.map((tpl) => (
          <Card key={tpl.type}>
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-lg bg-nexus-secondary border border-nexus-border shrink-0">
                {tpl.icon}
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-sm font-semibold text-nexus-text">{tpl.title}</h2>
                <p className="text-xs text-nexus-muted mt-1 leading-relaxed">
                  {tpl.description}
                </p>
                <div className="flex flex-wrap gap-2 mt-4">
                  <button
                    type="button"
                    onClick={() => generateReport(tpl.type, 'PDF')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-nexus-green text-black text-xs font-semibold hover:brightness-110 transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => generateReport(tpl.type, 'CSV')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-nexus-secondary border border-nexus-border hover:border-nexus-green text-xs font-medium text-nexus-text transition-colors"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-nexus-green" />
                    Export CSV
                  </button>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Report History */}
      <Card
        title="Report Generation History"
        subtitle="Export metadata persisted in browser LocalStorage"
      >
        {reportHistory.length === 0 ? (
          <EmptyState
            title="No Reports Generated Yet"
            description="Select any report template above to generate a downloadable PDF or CSV file."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-nexus-border text-[11px] font-mono uppercase tracking-wider text-nexus-muted">
                  <th className="py-2.5 pr-3">Report ID</th>
                  <th className="py-2.5 px-3">Title</th>
                  <th className="py-2.5 px-3">Format</th>
                  <th className="py-2.5 px-3">Records</th>
                  <th className="py-2.5 px-3">Analyst</th>
                  <th className="py-2.5 px-3">Created</th>
                  <th className="py-2.5 pl-3 text-right">Re-Download</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-nexus-border/70 text-xs">
                {reportHistory.map((rpt) => (
                  <tr key={rpt.id} className="hover:bg-nexus-secondary/60">
                    <td className="py-3 pr-3 font-mono text-nexus-green whitespace-nowrap">
                      {rpt.id}
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-medium text-nexus-text flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-nexus-muted" />
                        {rpt.title}
                      </div>
                      <div className="text-[11px] text-nexus-muted mt-0.5">
                        {rpt.summary}
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded bg-nexus-secondary border border-nexus-border">
                        {rpt.format}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono text-nexus-muted whitespace-nowrap">
                      {rpt.recordCount}
                    </td>
                    <td className="py-3 px-3 text-nexus-text whitespace-nowrap">
                      {rpt.generatedBy}
                    </td>
                    <td className="py-3 px-3 font-mono text-nexus-muted whitespace-nowrap">
                      {new Date(rpt.createdAt).toLocaleString()}
                    </td>
                    <td className="py-3 pl-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => generateReport(rpt.type, rpt.format)}
                        className="px-2.5 py-1 text-xs rounded bg-nexus-secondary border border-nexus-border hover:border-nexus-green text-nexus-green"
                      >
                        Export Again
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};
