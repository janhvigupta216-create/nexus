import React from 'react';
import { InvestigationStatus, RiskClassification, Severity, VulnerabilityStatus } from '@/types/nexus';

const SEVERITY_STYLES: Record<Severity, string> = {
  critical: 'bg-[#FF4545]/15 text-[#FF4545] border-[#FF4545]/35',
  high: 'bg-[#FF9F43]/15 text-[#FF9F43] border-[#FF9F43]/35',
  medium: 'bg-[#FFD166]/15 text-[#FFD166] border-[#FFD166]/35',
  low: 'bg-[#57C785]/15 text-[#57C785] border-[#57C785]/35',
};

const STATUS_STYLES: Record<InvestigationStatus, string> = {
  open: 'bg-[#FF4545]/12 text-[#FF4545] border-[#FF4545]/30',
  investigating: 'bg-[#FF9F43]/12 text-[#FF9F43] border-[#FF9F43]/30',
  contained: 'bg-[#FFD166]/12 text-[#FFD166] border-[#FFD166]/30',
  resolved: 'bg-[#57C785]/12 text-[#57C785] border-[#57C785]/30',
};

const VULN_STATUS_STYLES: Record<VulnerabilityStatus, string> = {
  Open: 'bg-[#FF4545]/12 text-[#FF4545] border-[#FF4545]/30',
  Mitigated: 'bg-[#FFD166]/12 text-[#FFD166] border-[#FFD166]/30',
  Patched: 'bg-[#57C785]/12 text-[#57C785] border-[#57C785]/30',
  'Accepted Risk': 'bg-[#89948B]/15 text-[#89948B] border-[#242B25]',
};

const RISK_STYLES: Record<RiskClassification, string> = {
  'Critical Threat': 'bg-[#FF4545]/15 text-[#FF4545] border-[#FF4545]/35',
  Malicious: 'bg-[#FF9F43]/15 text-[#FF9F43] border-[#FF9F43]/35',
  Suspicious: 'bg-[#FFD166]/15 text-[#FFD166] border-[#FFD166]/35',
  'Low Risk': 'bg-[#57C785]/15 text-[#57C785] border-[#57C785]/35',
  Clean: 'bg-[#A3FF12]/12 text-[#A3FF12] border-[#A3FF12]/30',
};

export const SeverityBadge: React.FC<{ severity: Severity; className?: string }> = ({
  severity,
  className = '',
}) => (
  <span
    className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider rounded border ${SEVERITY_STYLES[severity]} ${className}`}
  >
    <span className="h-1.5 w-1.5 rounded-full bg-current" />
    {severity}
  </span>
);

export const StatusBadge: React.FC<{ status: InvestigationStatus }> = ({ status }) => (
  <span
    className={`inline-flex items-center px-2 py-0.5 text-[11px] font-medium capitalize rounded border ${STATUS_STYLES[status]}`}
  >
    {status}
  </span>
);

export const VulnStatusBadge: React.FC<{ status: VulnerabilityStatus }> = ({ status }) => (
  <span
    className={`inline-flex items-center px-2 py-0.5 text-[11px] font-medium rounded border ${VULN_STATUS_STYLES[status]}`}
  >
    {status}
  </span>
);

export const RiskBadge: React.FC<{ classification: RiskClassification }> = ({
  classification,
}) => (
  <span
    className={`inline-flex items-center px-2.5 py-0.5 text-xs font-semibold rounded border ${RISK_STYLES[classification]}`}
  >
    {classification}
  </span>
);
