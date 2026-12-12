import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Info,
  Radar,
  Search,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/PageHeader';
import { SeverityBadge, VulnStatusBadge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/StateDisplay';
import { useNexusStore } from '@/store/useNexusStore';
import {
  Severity,
  VulnerabilityRecord,
  VulnerabilityStatus,
} from '@/types/nexus';

export const VulnerabilitiesPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const vulnerabilities = useNexusStore((s) => s.vulnerabilities);
  const updateVulnerabilityStatus = useNexusStore(
    (s) => s.updateVulnerabilityStatus
  );
  const pushToast = useNexusStore((s) => s.pushToast);

  const [query, setQuery] = useState(searchParams.get('search') ?? '');
  const [severityFilter, setSeverityFilter] = useState<Severity | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<VulnerabilityStatus | 'all'>('all');
  const [selectedVuln, setSelectedVuln] = useState<VulnerabilityRecord | null>(
    null
  );

  useEffect(() => {
    const param = searchParams.get('search');
    if (param) setQuery(param);
  }, [searchParams]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vulnerabilities.filter((v) => {
      if (severityFilter !== 'all' && v.severity !== severityFilter) return false;
      if (statusFilter !== 'all' && v.status !== statusFilter) return false;
      if (!q) return true;
      return (
        v.id.toLowerCase().includes(q) ||
        v.title.toLowerCase().includes(q) ||
        v.affectedProduct.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q)
      );
    });
  }, [vulnerabilities, query, severityFilter, statusFilter]);

  const counts = useMemo(
    () => ({
      total: vulnerabilities.length,
      open: vulnerabilities.filter((v) => v.status === 'Open').length,
      critical: vulnerabilities.filter((v) => v.severity === 'critical').length,
      patched: vulnerabilities.filter((v) => v.status === 'Patched').length,
    }),
    [vulnerabilities]
  );

  const handleStatusChange = (id: string, status: VulnerabilityStatus) => {
    updateVulnerabilityStatus(id, status);
    if (selectedVuln?.id === id) {
      setSelectedVuln({ ...selectedVuln, status });
    }
    pushToast({
      title: 'Vulnerability Status Updated',
      description: `${id} marked as ${status}.`,
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Vulnerability Center"
        description="Sample CVE tracking, CVSS v3.1 scoring, asset exposure, and remediation status."
        badge="SAMPLE ADVISORY DATA"
      />

      {/* Sample Vulnerability Disclaimer */}
      <div className="flex items-start gap-3 p-3.5 rounded-lg bg-nexus-card border border-nexus-green/30 text-xs">
        <Info className="w-4 h-4 text-nexus-green shrink-0 mt-0.5" />
        <p className="text-nexus-muted">
          <span className="font-semibold text-nexus-text">
            Sample Vulnerability Dataset:
          </span>{' '}
          The CVE identifiers and advisories below are synthetic sample records for
          demonstration purposes. They are distinct from verified NVD or vendor
          security bulletins.
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <span className="text-xs text-nexus-muted">Tracked Advisories</span>
          <p className="text-2xl font-bold font-mono text-nexus-text mt-1">
            {counts.total}
          </p>
        </Card>
        <Card>
          <span className="text-xs text-nexus-muted">Open Findings</span>
          <p className="text-2xl font-bold font-mono text-nexus-high mt-1">
            {counts.open}
          </p>
        </Card>
        <Card>
          <span className="text-xs text-nexus-muted">Critical CVEs</span>
          <p className="text-2xl font-bold font-mono text-nexus-critical mt-1">
            {counts.critical}
          </p>
        </Card>
        <Card>
          <span className="text-xs text-nexus-muted">Patched</span>
          <p className="text-2xl font-bold font-mono text-nexus-green mt-1">
            {counts.patched}
          </p>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-nexus-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search CVE ID, product, or summary..."
              aria-label="Search vulnerabilities"
              className="w-full pl-9 pr-3 py-2 text-xs rounded-md bg-nexus-secondary border border-nexus-border text-nexus-text placeholder:text-nexus-muted focus:outline-none focus:border-nexus-green"
            />
          </div>

          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value as Severity | 'all')}
            aria-label="Filter vulnerabilities by severity"
            className="px-3 py-2 text-xs rounded-md bg-nexus-secondary border border-nexus-border text-nexus-text focus:outline-none focus:border-nexus-green"
          >
            <option value="all">All Severities</option>
            <option value="critical">Critical (9.0 – 10.0)</option>
            <option value="high">High (7.0 – 8.9)</option>
            <option value="medium">Medium (4.0 – 6.9)</option>
            <option value="low">Low (0.1 – 3.9)</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as VulnerabilityStatus | 'all')
            }
            aria-label="Filter vulnerabilities by remediation status"
            className="px-3 py-2 text-xs rounded-md bg-nexus-secondary border border-nexus-border text-nexus-text focus:outline-none focus:border-nexus-green"
          >
            <option value="all">All Statuses</option>
            <option value="Open">Open</option>
            <option value="Mitigated">Mitigated</option>
            <option value="Patched">Patched</option>
            <option value="Accepted Risk">Accepted Risk</option>
          </select>
        </div>
      </Card>

      {/* Vulnerability Table */}
      <Card
        title="Sample CVE Inventory"
        subtitle="Select a record to inspect CVSS vector, remediation steps, and update status"
      >
        {filtered.length === 0 ? (
          <EmptyState
            title="No Matching Vulnerability Records"
            description="Adjust your search query or severity/status filters."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-nexus-border text-[11px] font-mono uppercase tracking-wider text-nexus-muted">
                  <th className="py-2.5 pr-3">Sample CVE</th>
                  <th className="py-2.5 px-3">Title &amp; Product</th>
                  <th className="py-2.5 px-3">CVSS</th>
                  <th className="py-2.5 px-3">Severity</th>
                  <th className="py-2.5 px-3">Hosts</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 pl-3 text-right">Published</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-nexus-border/70 text-xs">
                {filtered.map((vuln) => (
                  <tr
                    key={vuln.id}
                    onClick={() => setSelectedVuln(vuln)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedVuln(vuln);
                      }
                    }}
                    tabIndex={0}
                    className="hover:bg-nexus-secondary/70 cursor-pointer transition-colors focus:outline-none focus:bg-nexus-secondary"
                  >
                    <td className="py-3 pr-3 font-mono text-nexus-green whitespace-nowrap">
                      {vuln.id}
                    </td>
                    <td className="py-3 px-3 min-w-[240px]">
                      <div className="font-semibold text-nexus-text">{vuln.title}</div>
                      <div className="text-[11px] text-nexus-muted mt-0.5">
                        {vuln.affectedProduct} ({vuln.affectedVersion})
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-nexus-text whitespace-nowrap">
                      {vuln.cvssScore.toFixed(1)}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <SeverityBadge severity={vuln.severity} />
                    </td>
                    <td className="py-3 px-3 font-mono text-nexus-muted whitespace-nowrap">
                      {vuln.affectedHostsCount}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <VulnStatusBadge status={vuln.status} />
                    </td>
                    <td className="py-3 pl-3 text-right font-mono text-nexus-muted whitespace-nowrap">
                      {vuln.publishedDate}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Vulnerability Details Modal */}
      <Modal
        open={Boolean(selectedVuln)}
        onClose={() => setSelectedVuln(null)}
        title={selectedVuln ? `${selectedVuln.id} — ${selectedVuln.affectedProduct}` : ''}
        subtitle={selectedVuln ? selectedVuln.title : ''}
      >
        {selectedVuln && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <SeverityBadge severity={selectedVuln.severity} />
              <VulnStatusBadge status={selectedVuln.status} />
              <span className="px-2 py-0.5 text-xs font-mono rounded bg-nexus-secondary border border-nexus-border text-nexus-text">
                CVSS {selectedVuln.cvssScore.toFixed(1)}
              </span>
              {selectedVuln.exploitAvailable && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-mono rounded bg-nexus-critical/15 border border-nexus-critical/35 text-nexus-critical">
                  <ShieldAlert className="w-3 h-3" />
                  PoC Reported (Sample)
                </span>
              )}
            </div>

            <div className="p-3 rounded-lg bg-nexus-bg border border-nexus-border text-[11px] font-mono text-nexus-muted">
              Vector: {selectedVuln.cvssVector}
            </div>

            <div>
              <h4 className="text-[11px] font-mono uppercase tracking-wider text-nexus-muted mb-1">
                Technical Description
              </h4>
              <p className="text-xs text-nexus-text leading-relaxed p-3 rounded-lg bg-nexus-secondary border border-nexus-border">
                {selectedVuln.description}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-nexus-bg border border-nexus-border">
                <span className="text-nexus-muted block">Affected Version</span>
                <span className="font-mono text-nexus-text mt-0.5 block">
                  {selectedVuln.affectedVersion}
                </span>
              </div>
              <div className="p-3 rounded-lg bg-nexus-bg border border-nexus-border">
                <span className="text-nexus-muted block">Exposed Assets</span>
                <span className="font-mono text-nexus-text mt-0.5 block">
                  {selectedVuln.affectedHostsCount} hosts
                </span>
              </div>
            </div>

            <div>
              <h4 className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-nexus-muted mb-2">
                <Wrench className="w-3.5 h-3.5 text-nexus-green" />
                Remediation Recommendations
              </h4>
              <ul className="space-y-1.5">
                {selectedVuln.remediation.map((step, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-xs text-nexus-text p-2.5 rounded bg-nexus-secondary border border-nexus-border"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-nexus-green shrink-0 mt-0.5" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <span className="block text-[11px] font-mono uppercase tracking-wider text-nexus-muted mb-2">
                Remediation Status Tracking
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(
                  ['Open', 'Mitigated', 'Patched', 'Accepted Risk'] as const
                ).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => handleStatusChange(selectedVuln.id, st)}
                    className={`py-2 px-2 text-xs font-medium rounded-md border transition-colors ${
                      selectedVuln.status === st
                        ? 'bg-nexus-green text-black border-nexus-green font-semibold'
                        : 'bg-nexus-secondary border-nexus-border text-nexus-muted hover:text-nexus-text'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="text-[11px] text-nexus-muted pt-2 border-t border-nexus-border flex items-center gap-1.5">
              <Radar className="w-3.5 h-3.5 text-nexus-green" />
              References: {selectedVuln.references.join(' · ')}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
