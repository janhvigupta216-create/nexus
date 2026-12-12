import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  Copy,
  Database,
  Globe2,
  History,
  Info,
  Network,
  SearchCode,
  Trash2,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { RiskBadge, SeverityBadge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/StateDisplay';
import { SAMPLE_IP_DATABASE } from '@/data/mockDatasets';
import { validateIpv4 } from '@/engine/simulationEngine';
import { useNexusStore } from '@/store/useNexusStore';
import { IpIntelligenceRecord } from '@/types/nexus';

const QUICK_SAMPLES = Object.keys(SAMPLE_IP_DATABASE);

export const IpIntelligencePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const lookupIp = useNexusStore((s) => s.lookupIp);
  const ipLookupHistory = useNexusStore((s) => s.ipLookupHistory);
  const clearIpHistory = useNexusStore((s) => s.clearIpHistory);
  const pushToast = useNexusStore((s) => s.pushToast);

  const initialIp = searchParams.get('ip') ?? '185.220.101.44';
  const [ipInput, setIpInput] = useState(initialIp);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [activeRecord, setActiveRecord] = useState<IpIntelligenceRecord | null>(null);
  const [copiedReport, setCopiedReport] = useState(false);

  useEffect(() => {
    const paramIp = searchParams.get('ip') ?? initialIp;
    const check = validateIpv4(paramIp);
    if (check.valid) {
      setIpInput(check.normalized);
      setValidationError(null);
      setActiveRecord(lookupIp(check.normalized));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleInvestigate = (ipToSearch: string) => {
    const check = validateIpv4(ipToSearch);
    if (!check.valid) {
      setValidationError(check.error ?? 'Invalid IPv4 address.');
      return;
    }
    setValidationError(null);
    const result = lookupIp(check.normalized);
    setActiveRecord(result);
    setSearchParams({ ip: check.normalized }, { replace: true });
    pushToast({
      title: 'Simulated IP Analysis Complete',
      description: `${check.normalized} scored ${result.riskScore}/100 (${result.classification}).`,
      variant: result.riskScore >= 65 ? 'warning' : 'info',
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleInvestigate(ipInput);
  };

  const buildReportText = (rec: IpIntelligenceRecord) => {
    return [
      'NEXUS CYBER INTELLIGENCE — SIMULATED IP INVESTIGATION REPORT',
      'Disclaimer: Local mock/simulated telemetry only. Not a live external reputation check.',
      `Target IPv4: ${rec.ip}`,
      `Dataset Source: ${
        rec.isSampleDatasetMatch
          ? 'Curated Local Sample Intelligence DB'
          : 'Deterministic Local Simulation Generator'
      }`,
      `Risk Score: ${rec.riskScore}/100 (${rec.classification})`,
      `Simulated Location: ${rec.city}, ${rec.country} (${rec.latitude.toFixed(
        3
      )}, ${rec.longitude.toFixed(3)})`,
      `Simulated ISP / ASN: ${rec.isp} | ${rec.asn}`,
      `Organization: ${rec.organization}`,
      `Observed Ports: ${rec.openPorts.join(', ')}`,
      `Tags: ${rec.tags.join(', ')}`,
      `Summary: ${rec.reputationSummary}`,
    ].join('\n');
  };

  const handleCopyReport = async () => {
    if (!activeRecord) return;
    try {
      await navigator.clipboard.writeText(buildReportText(activeRecord));
      setCopiedReport(true);
      pushToast({
        title: 'Investigation Report Copied',
        description: `Simulated report for ${activeRecord.ip} copied to clipboard.`,
        variant: 'success',
      });
      window.setTimeout(() => setCopiedReport(false), 1800);
    } catch {
      pushToast({
        title: 'Clipboard Unavailable',
        description: 'Browser blocked clipboard access.',
        variant: 'warning',
      });
    }
  };

  const riskBarColor =
    !activeRecord
      ? '#A3FF12'
      : activeRecord.riskScore >= 85
        ? '#FF4545'
        : activeRecord.riskScore >= 65
          ? '#FF9F43'
          : activeRecord.riskScore >= 40
            ? '#FFD166'
            : '#57C785';

  return (
    <div className="space-y-6">
      <PageHeader
        title="IP Intelligence Explorer"
        description="Validate IPv4 addresses and inspect simulated geolocation, ASN, risk scoring, and threat history."
        badge="LOCAL MOCK DB"
      />

      {/* Explicit Simulation Disclaimer */}
      <div className="flex items-start gap-3 p-4 rounded-lg bg-nexus-card border border-nexus-green/30 text-xs">
        <Info className="w-4 h-4 text-nexus-green shrink-0 mt-0.5" />
        <div className="text-nexus-muted leading-relaxed">
          <span className="font-semibold text-nexus-text">
            Simulated Local Intelligence Only:
          </span>{' '}
          All geolocation, ASN, ISP, and risk scores are generated strictly from the
          local sample database and deterministic simulation logic. This tool does{' '}
          <strong className="text-nexus-text">not</strong> perform live external threat
          reputation or WHOIS network queries.
        </div>
      </div>

      {/* Search & Quick Samples */}
      <Card title="IPv4 Investigation Query" subtitle="Enter any valid IPv4 address or choose a sample indicator">
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <div className="relative">
              <SearchCode className="w-4 h-4 text-nexus-green absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={ipInput}
                onChange={(e) => {
                  setIpInput(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder="Enter IPv4 address (e.g., 185.220.101.44)"
                aria-label="IPv4 address input"
                className="w-full pl-9 pr-4 py-2.5 text-sm font-mono rounded-md bg-nexus-secondary border border-nexus-border text-nexus-text placeholder:text-nexus-muted focus:outline-none focus:border-nexus-green"
              />
            </div>
            {validationError && (
              <p className="flex items-center gap-1.5 text-xs text-nexus-critical mt-2">
                <AlertCircle className="w-3.5 h-3.5" />
                {validationError}
              </p>
            )}
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-md bg-nexus-green text-black text-xs font-semibold hover:brightness-110 transition shrink-0 self-start"
          >
            Analyze IPv4
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t border-nexus-border">
          <span className="text-[11px] font-mono uppercase text-nexus-muted">
            Sample Indicators:
          </span>
          {QUICK_SAMPLES.map((ip) => (
            <button
              key={ip}
              type="button"
              onClick={() => {
                setIpInput(ip);
                handleInvestigate(ip);
              }}
              className={`px-2.5 py-1 rounded text-xs font-mono border transition-colors ${
                activeRecord?.ip === ip
                  ? 'bg-nexus-green/15 border-nexus-green text-nexus-green'
                  : 'bg-nexus-secondary border-nexus-border text-nexus-muted hover:text-nexus-text hover:border-nexus-green/40'
              }`}
            >
              {ip}
            </button>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Main Investigation Results */}
        <div className="lg:col-span-8 space-y-4">
          {!activeRecord ? (
            <Card>
              <EmptyState
                title="No IP Selected"
                description="Enter a valid IPv4 address above to inspect simulated telemetry."
              />
            </Card>
          ) : (
            <>
              <Card
                highlight={activeRecord.riskScore >= 65}
                title={`Simulated Profile: ${activeRecord.ip}`}
                subtitle={
                  activeRecord.isSampleDatasetMatch
                    ? 'Source: Curated Local Sample Dataset'
                    : 'Source: Deterministic Client-Side Simulation'
                }
                headerAction={
                  <div className="flex items-center gap-2">
                    <RiskBadge classification={activeRecord.classification} />
                    <button
                      type="button"
                      onClick={handleCopyReport}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-nexus-secondary border border-nexus-border hover:border-nexus-green text-xs font-medium text-nexus-text transition-colors"
                    >
                      {copiedReport ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-nexus-green" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-nexus-green" />
                          Copy Report
                        </>
                      )}
                    </button>
                  </div>
                }
              >
                {/* Risk Score Bar */}
                <div className="p-4 rounded-lg bg-nexus-secondary border border-nexus-border mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-nexus-muted uppercase tracking-wider">
                      Simulated Risk Score
                    </span>
                    <span className="text-2xl font-bold font-mono text-nexus-text">
                      {activeRecord.riskScore}
                      <span className="text-xs text-nexus-muted font-normal"> / 100</span>
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-nexus-bg overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${activeRecord.riskScore}%`,
                        backgroundColor: riskBarColor,
                      }}
                    />
                  </div>
                  <p className="text-xs text-nexus-muted mt-3">
                    {activeRecord.reputationSummary}
                  </p>
                </div>

                {/* Geo & Network Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-lg bg-nexus-bg border border-nexus-border">
                    <div className="flex items-center gap-1.5 text-nexus-muted mb-1">
                      <Globe2 className="w-3.5 h-3.5 text-nexus-green" />
                      Simulated Geolocation
                    </div>
                    <div className="font-semibold text-nexus-text">
                      {activeRecord.city}, {activeRecord.country} (
                      {activeRecord.countryCode})
                    </div>
                    <div className="font-mono text-[11px] text-nexus-muted mt-0.5">
                      Coords: {activeRecord.latitude.toFixed(4)},{' '}
                      {activeRecord.longitude.toFixed(4)}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-lg bg-nexus-bg border border-nexus-border">
                    <div className="flex items-center gap-1.5 text-nexus-muted mb-1">
                      <Network className="w-3.5 h-3.5 text-nexus-green" />
                      Simulated ISP &amp; ASN
                    </div>
                    <div className="font-semibold text-nexus-text">
                      {activeRecord.isp}
                    </div>
                    <div className="font-mono text-[11px] text-nexus-muted mt-0.5">
                      {activeRecord.asn} · {activeRecord.organization}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-lg bg-nexus-bg border border-nexus-border">
                    <div className="flex items-center gap-1.5 text-nexus-muted mb-1">
                      <Database className="w-3.5 h-3.5 text-nexus-green" />
                      Simulated Open Ports
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {activeRecord.openPorts.map((port) => (
                        <span
                          key={port}
                          className="px-2 py-0.5 rounded bg-nexus-secondary border border-nexus-border font-mono text-nexus-text"
                        >
                          {port}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-lg bg-nexus-bg border border-nexus-border">
                    <div className="text-nexus-muted mb-1">Classification Tags</div>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {activeRecord.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded bg-nexus-green/10 border border-nexus-green/25 text-nexus-green text-[11px]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>

              {/* Threat History */}
              <Card
                title="Simulated Threat History"
                subtitle={`Recorded indicators associated with ${activeRecord.ip}`}
              >
                {activeRecord.threatHistory.length === 0 ? (
                  <p className="text-xs text-nexus-muted py-4">
                    No prior malicious incidents logged in local simulation dataset for this IP.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {activeRecord.threatHistory.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-lg bg-nexus-secondary border border-nexus-border flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <SeverityBadge severity={item.severity} />
                            <span className="text-xs font-semibold text-nexus-text">
                              {item.category}
                            </span>
                          </div>
                          <p className="text-xs text-nexus-muted mt-1">{item.summary}</p>
                        </div>
                        <span className="text-[11px] font-mono text-nexus-muted shrink-0">
                          {item.date}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              {/* Investigation Report Preview */}
              <Card title="Investigation Report Preview" subtitle="Formatted export summary">
                <pre className="p-4 rounded-lg bg-nexus-bg border border-nexus-border text-xs font-mono text-nexus-text overflow-x-auto whitespace-pre-wrap leading-relaxed">
                  {buildReportText(activeRecord)}
                </pre>
              </Card>
            </>
          )}
        </div>

        {/* Lookup History Sidebar */}
        <div className="lg:col-span-4">
          <Card
            title="Lookup History"
            subtitle="Persisted in LocalStorage"
            headerAction={
              ipLookupHistory.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    clearIpHistory();
                    pushToast({
                      title: 'Lookup History Cleared',
                      variant: 'info',
                    });
                  }}
                  className="inline-flex items-center gap-1 text-xs text-nexus-muted hover:text-nexus-critical"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear
                </button>
              )
            }
          >
            {ipLookupHistory.length === 0 ? (
              <div className="py-8 text-center text-xs text-nexus-muted">
                <History className="w-6 h-6 mx-auto mb-2 opacity-60" />
                Recent IPv4 queries will appear here.
              </div>
            ) : (
              <div className="space-y-2">
                {ipLookupHistory.map((item) => (
                  <button
                    key={item.ip}
                    type="button"
                    onClick={() => {
                      setIpInput(item.ip);
                      setActiveRecord(item);
                      setSearchParams({ ip: item.ip }, { replace: true });
                    }}
                    className={`w-full text-left p-3 rounded-lg border transition-colors ${
                      activeRecord?.ip === item.ip
                        ? 'bg-nexus-green/10 border-nexus-green/40'
                        : 'bg-nexus-secondary border-nexus-border hover:border-nexus-green/35'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-nexus-text">
                        {item.ip}
                      </span>
                      <span className="font-mono text-xs text-nexus-green">
                        {item.riskScore}/100
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-nexus-muted mt-1">
                      <span className="truncate">
                        {item.city}, {item.countryCode}
                      </span>
                      <span>{item.classification}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
