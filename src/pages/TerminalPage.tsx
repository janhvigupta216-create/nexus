import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Info, Terminal as TerminalIcon, Trash2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { computeUnifiedMetrics, validateIpv4 } from '@/engine/simulationEngine';
import { useNexusStore } from '@/store/useNexusStore';
import { TerminalEntry } from '@/types/nexus';

const QUICK_COMMANDS = [
  'help',
  'dashboard',
  'threats',
  'network',
  'vulnerabilities',
  'reports',
  'clear',
];

export const TerminalPage: React.FC = () => {
  const navigate = useNavigate();

  const threats = useNexusStore((s) => s.threats);
  const events = useNexusStore((s) => s.events);
  const vulnerabilities = useNexusStore((s) => s.vulnerabilities);
  const connections = useNexusStore((s) => s.connections);
  const trafficHistory = useNexusStore((s) => s.trafficHistory);
  const reportHistory = useNexusStore((s) => s.reportHistory);
  const terminalHistory = useNexusStore((s) => s.terminalHistory);
  const appendTerminalEntry = useNexusStore((s) => s.appendTerminalEntry);
  const clearTerminalHistory = useNexusStore((s) => s.clearTerminalHistory);
  const lookupIp = useNexusStore((s) => s.lookupIp);
  const displayName = useNexusStore((s) => s.preferences.displayName);

  const [input, setInput] = useState('');
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const outputEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const commandHistoryList = terminalHistory.map((e) => e.command);

  useEffect(() => {
    outputEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [terminalHistory]);

  const executeSimulatedCommand = (rawInput: string) => {
    const trimmed = rawInput.trim();
    if (!trimmed) return;

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ');
    const timestamp = new Date().toTimeString().slice(0, 8);

    if (cmd === 'clear') {
      clearTerminalHistory();
      setInput('');
      setHistoryIndex(-1);
      return;
    }

    const metrics = computeUnifiedMetrics(threats, events, vulnerabilities);
    let entry: TerminalEntry;

    switch (cmd) {
      case 'help':
        entry = {
          id: `term-${Date.now()}`,
          command: trimmed,
          status: 'info',
          timestamp,
          output: [
            'NEXUS SIMULATED SOC COMMAND REFERENCE (Safe Client-Side Console):',
            '  help             Show supported simulated SOC commands',
            '  dashboard        Print live SOC KPI summary and security health score',
            '  threats          List top active simulated threat intelligence indicators',
            '  network          Show simulated ingress/egress bandwidth and socket counts',
            '  vulnerabilities  List open sample CVE advisories and CVSS scores',
            '  reports          Display generated PDF/CSV report history count & latest',
            '  ip <ipv4>        Run simulated local lookup on an IPv4 address',
            '  open <route>     Navigate to module (dashboard|threats|network|vulnerabilities|reports)',
            '  clear            Clear terminal output buffer',
          ],
        };
        break;

      case 'dashboard':
        entry = {
          id: `term-${Date.now()}`,
          command: trimmed,
          status: 'success',
          timestamp,
          output: [
            `[SOC DASHBOARD SNAPSHOT — Analyst: ${displayName}]`,
            `  Security Health Score : ${metrics.securityHealthScore}/100`,
            `  Total Security Events : ${metrics.totalSecurityEvents}`,
            `  Critical Threats      : ${metrics.criticalThreats}`,
            `  High-Risk Incidents   : ${metrics.highRiskIncidents}`,
            `  Active Investigations : ${metrics.activeInvestigations}`,
            `  Open Vulnerabilities  : ${metrics.openVulnerabilities}`,
          ],
        };
        break;

      case 'threats':
        entry = {
          id: `term-${Date.now()}`,
          command: trimmed,
          status: 'success',
          timestamp,
          output: [
            `[THREAT INTELLIGENCE FEED — Showing top 5 of ${threats.length}]`,
            ...threats
              .slice(0, 5)
              .map(
                (t) =>
                  `  ${t.id} | ${t.severity.toUpperCase().padEnd(8)} | ${t.status.padEnd(
                    13
                  )} | ${t.indicator.value} — ${t.title}`
              ),
          ],
        };
        break;

      case 'network': {
        const latest = trafficHistory[trafficHistory.length - 1];
        const flaggedCount = connections.filter((c) => c.flagged).length;
        entry = {
          id: `term-${Date.now()}`,
          command: trimmed,
          status: 'success',
          timestamp,
          output: [
            '[NETWORK TELEMETRY SNAPSHOT (SIMULATED)]',
            `  Inbound Throughput  : ${latest?.inboundMbps ?? 0} Mbps`,
            `  Outbound Throughput : ${latest?.outboundMbps ?? 0} Mbps`,
            `  Blocked Packets     : ${latest?.blockedPackets ?? 0}`,
            `  Active Flows        : ${connections.length} (${flaggedCount} flagged)`,
          ],
        };
        break;
      }

      case 'vulnerabilities':
        entry = {
          id: `term-${Date.now()}`,
          command: trimmed,
          status: 'success',
          timestamp,
          output: [
            `[SAMPLE VULNERABILITY CENTER — ${vulnerabilities.length} Advisories]`,
            ...vulnerabilities.map(
              (v) =>
                `  ${v.id} | CVSS ${v.cvssScore.toFixed(1)} | ${v.status.padEnd(
                  13
                )} | ${v.affectedProduct}`
            ),
          ],
        };
        break;

      case 'reports':
        entry = {
          id: `term-${Date.now()}`,
          command: trimmed,
          status: 'success',
          timestamp,
          output:
            reportHistory.length === 0
              ? [
                  '[REPORT ARCHIVE]',
                  '  No reports exported yet. Visit /reports or run "open reports" to generate PDF/CSV.',
                ]
              : [
                  `[REPORT ARCHIVE — ${reportHistory.length} Exported]`,
                  ...reportHistory
                    .slice(0, 5)
                    .map(
                      (r) =>
                        `  ${r.id} | ${r.format.padEnd(3)} | ${r.type} (${r.recordCount} records)`
                    ),
                ],
        };
        break;

      case 'ip': {
        if (!arg) {
          entry = {
            id: `term-${Date.now()}`,
            command: trimmed,
            status: 'error',
            timestamp,
            output: ['Usage: ip <ipv4-address> (e.g., ip 185.220.101.44)'],
          };
          break;
        }
        const check = validateIpv4(arg);
        if (!check.valid) {
          entry = {
            id: `term-${Date.now()}`,
            command: trimmed,
            status: 'error',
            timestamp,
            output: [`Invalid IPv4 address: ${arg}`],
          };
          break;
        }
        const rec = lookupIp(check.normalized);
        entry = {
          id: `term-${Date.now()}`,
          command: trimmed,
          status: 'success',
          timestamp,
          output: [
            `[SIMULATED IP LOOKUP: ${rec.ip}]`,
            `  Classification : ${rec.classification} (Risk ${rec.riskScore}/100)`,
            `  Location       : ${rec.city}, ${rec.country} (${rec.countryCode})`,
            `  ISP / ASN      : ${rec.isp} | ${rec.asn}`,
            '  Note           : Simulated local data only (not a live lookup).',
          ],
        };
        break;
      }

      case 'open': {
        const routeMap: Record<string, string> = {
          dashboard: '/',
          threats: '/threats',
          ip: '/ip-intelligence',
          network: '/network',
          map: '/threat-map',
          vulnerabilities: '/vulnerabilities',
          analytics: '/analytics',
          reports: '/reports',
          settings: '/settings',
        };
        const target = routeMap[arg.toLowerCase()];
        if (!target) {
          entry = {
            id: `term-${Date.now()}`,
            command: trimmed,
            status: 'error',
            timestamp,
            output: [
              `Unknown module "${arg}". Valid targets: ${Object.keys(routeMap).join(', ')}`,
            ],
          };
        } else {
          navigate(target);
          entry = {
            id: `term-${Date.now()}`,
            command: trimmed,
            status: 'info',
            timestamp,
            output: [`Navigated to ${target}`],
          };
        }
        break;
      }

      default:
        entry = {
          id: `term-${Date.now()}`,
          command: trimmed,
          status: 'error',
          timestamp,
          output: [
            `Unsupported command: "${trimmed}".`,
            'This is a simulated SOC console (OS shell execution is disabled). Type "help" for valid commands.',
          ],
        };
        break;
    }

    appendTerminalEntry(entry);
    setInput('');
    setHistoryIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistoryList.length === 0) return;
      const nextIdx =
        historyIndex === -1
          ? commandHistoryList.length - 1
          : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIdx);
      setInput(commandHistoryList[nextIdx] ?? '');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex === -1) return;
      if (historyIndex >= commandHistoryList.length - 1) {
        setHistoryIndex(-1);
        setInput('');
      } else {
        const nextIdx = historyIndex + 1;
        setHistoryIndex(nextIdx);
        setInput(commandHistoryList[nextIdx] ?? '');
      }
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="SOC Command Terminal"
        description="Simulated analyst CLI for inspecting live telemetry and navigating command modules."
        badge="SIMULATED SHELL"
        actions={
          <button
            type="button"
            onClick={clearTerminalHistory}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-nexus-card border border-nexus-border hover:border-nexus-green text-xs font-medium text-nexus-text"
          >
            <Trash2 className="w-3.5 h-3.5 text-nexus-green" />
            Clear Screen
          </button>
        }
      />

      <div className="flex items-start gap-3 p-3.5 rounded-lg bg-nexus-card border border-nexus-green/30 text-xs">
        <Info className="w-4 h-4 text-nexus-green shrink-0 mt-0.5" />
        <p className="text-nexus-muted">
          <span className="font-semibold text-nexus-text">Safe Simulation Mode:</span>{' '}
          Commands execute strictly against client-side NEXUS state. No operating-system
          processes or network sockets are invoked.
        </p>
      </div>

      <Card
        title="Interactive Console"
        subtitle="Use Up/Down arrows for command history"
        headerAction={
          <div className="flex flex-wrap gap-1.5">
            {QUICK_COMMANDS.map((cmd) => (
              <button
                key={cmd}
                type="button"
                onClick={() => {
                  executeSimulatedCommand(cmd);
                  inputRef.current?.focus();
                }}
                className="px-2 py-1 text-[11px] font-mono rounded bg-nexus-secondary border border-nexus-border text-nexus-muted hover:text-nexus-green hover:border-nexus-green/40 transition-colors"
              >
                {cmd}
              </button>
            ))}
          </div>
        }
      >
        <div
          onClick={() => inputRef.current?.focus()}
          className="rounded-lg bg-[#050706] border border-nexus-border p-4 font-mono text-xs min-h-[420px] max-h-[540px] flex flex-col justify-between cursor-text"
        >
          <div className="overflow-y-auto space-y-4 pr-1 mb-4">
            {terminalHistory.length === 0 ? (
              <div className="text-nexus-muted">
                Terminal cleared. Type <span className="text-nexus-green">help</span> to
                list commands.
              </div>
            ) : (
              terminalHistory.map((entry) => (
                <div key={entry.id} className="space-y-1">
                  <div className="flex items-center gap-2 text-nexus-muted">
                    <span className="text-nexus-green">analyst@nexus-soc:~$</span>
                    <span className="text-nexus-text">{entry.command}</span>
                    <span className="ml-auto text-[10px] opacity-60">
                      {entry.timestamp}
                    </span>
                  </div>
                  <div className="pl-2 border-l border-nexus-border space-y-0.5">
                    {entry.output.map((line, idx) => (
                      <div
                        key={idx}
                        className={`whitespace-pre-wrap break-words ${
                          entry.status === 'error'
                            ? 'text-nexus-critical'
                            : entry.status === 'info'
                              ? 'text-nexus-green/90'
                              : 'text-nexus-text/90'
                        }`}
                      >
                        {line}
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
            <div ref={outputEndRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              executeSimulatedCommand(input);
            }}
            className="flex items-center gap-2 pt-3 border-t border-nexus-border"
          >
            <TerminalIcon className="w-3.5 h-3.5 text-nexus-green shrink-0" />
            <span className="text-nexus-green shrink-0">analyst@nexus-soc:~$</span>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Enter command (e.g. help, dashboard, threats, ip 185.220.101.44)..."
              aria-label="Simulated terminal command input"
              autoComplete="off"
              spellCheck={false}
              className="flex-1 bg-transparent text-nexus-text placeholder:text-nexus-muted/60 focus:outline-none"
            />
          </form>
        </div>
      </Card>
    </div>
  );
};
