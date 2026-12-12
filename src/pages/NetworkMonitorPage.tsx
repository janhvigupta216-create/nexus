import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowDownLeft,
  ArrowUpRight,
  Pause,
  Play,
  RotateCcw,
  ShieldBan,
  Wifi,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { SeverityBadge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/StateDisplay';
import { useNexusStore } from '@/store/useNexusStore';
import { NetworkProtocol } from '@/types/nexus';

const STATE_BADGE: Record<string, string> = {
  ESTABLISHED: 'bg-[#57C785]/15 text-[#57C785] border-[#57C785]/35',
  BLOCKED: 'bg-[#FF4545]/15 text-[#FF4545] border-[#FF4545]/35',
  INSPECTING: 'bg-[#FFD166]/15 text-[#FFD166] border-[#FFD166]/35',
  SYN_RECV: 'bg-[#FF9F43]/15 text-[#FF9F43] border-[#FF9F43]/35',
  TIME_WAIT: 'bg-[#89948B]/15 text-[#89948B] border-[#242B25]',
};

export const NetworkMonitorPage: React.FC = () => {
  const connections = useNexusStore((s) => s.connections);
  const trafficHistory = useNexusStore((s) => s.trafficHistory);
  const networkLogs = useNexusStore((s) => s.networkLogs);
  const networkMonitorRunning = useNexusStore((s) => s.networkMonitorRunning);
  const setNetworkMonitorRunning = useNexusStore((s) => s.setNetworkMonitorRunning);
  const resetNetworkMonitor = useNexusStore((s) => s.resetNetworkMonitor);
  const pushToast = useNexusStore((s) => s.pushToast);

  const [protocolFilter, setProtocolFilter] = useState<NetworkProtocol | 'all'>('all');
  const [flaggedOnly, setFlaggedOnly] = useState(false);

  const latestTraffic = trafficHistory[trafficHistory.length - 1] ?? {
    time: '00:00',
    inboundMbps: 0,
    outboundMbps: 0,
    blockedPackets: 0,
    totalPackets: 0,
  };

  const totalBandwidthMbps = useMemo(() => {
    const kbps = connections.reduce((acc, c) => acc + c.bandwidthKbps, 0);
    return (kbps / 1000).toFixed(2);
  }, [connections]);

  const protocolBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    connections.forEach((c) => {
      map.set(c.protocol, (map.get(c.protocol) ?? 0) + c.bandwidthKbps);
    });
    return Array.from(map.entries())
      .map(([protocol, kbps]) => ({
        protocol,
        mbps: Number((kbps / 1000).toFixed(2)),
      }))
      .sort((a, b) => b.mbps - a.mbps);
  }, [connections]);

  const filteredConnections = useMemo(
    () =>
      connections.filter((c) => {
        if (protocolFilter !== 'all' && c.protocol !== protocolFilter) return false;
        if (flaggedOnly && !c.flagged) return false;
        return true;
      }),
    [connections, protocolFilter, flaggedOnly]
  );

  const handleReset = () => {
    resetNetworkMonitor();
    pushToast({
      title: 'Network Monitor Reset',
      description: 'Simulated connections and traffic buffers restored to baseline.',
      variant: 'info',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Network Monitor"
        description="Local simulated packet inspection, socket flow states, and perimeter bandwidth telemetry."
        badge={networkMonitorRunning ? 'STREAMING' : 'PAUSED'}
        actions={
          <>
            <button
              type="button"
              onClick={() => {
                setNetworkMonitorRunning(!networkMonitorRunning);
                pushToast({
                  title: networkMonitorRunning
                    ? 'Network Stream Paused'
                    : 'Network Stream Started',
                  variant: 'info',
                });
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                networkMonitorRunning
                  ? 'bg-nexus-secondary border-nexus-border text-nexus-text hover:border-nexus-green'
                  : 'bg-nexus-green border-nexus-green text-black'
              }`}
            >
              {networkMonitorRunning ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  Pause Stream
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  Start Stream
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-nexus-card border border-nexus-border hover:border-nexus-green text-xs font-medium text-nexus-text transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5 text-nexus-green" />
              Reset
            </button>
          </>
        }
      />

      {/* Top Bandwidth KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card highlight>
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs text-nexus-muted uppercase tracking-wider">
                Incoming Traffic
              </span>
              <p className="text-2xl font-bold font-mono text-nexus-green mt-1.5">
                {latestTraffic.inboundMbps} Mbps
              </p>
              <p className="text-[11px] text-nexus-muted mt-1">
                Simulated perimeter ingress
              </p>
            </div>
            <ArrowDownLeft className="w-5 h-5 text-nexus-green" />
          </div>
        </Card>

        <Card>
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs text-nexus-muted uppercase tracking-wider">
                Outgoing Traffic
              </span>
              <p className="text-2xl font-bold font-mono text-nexus-text mt-1.5">
                {latestTraffic.outboundMbps} Mbps
              </p>
              <p className="text-[11px] text-nexus-muted mt-1">
                Simulated perimeter egress
              </p>
            </div>
            <ArrowUpRight className="w-5 h-5 text-nexus-low" />
          </div>
        </Card>

        <Card>
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs text-nexus-muted uppercase tracking-wider">
                Active Socket Bandwidth
              </span>
              <p className="text-2xl font-bold font-mono text-nexus-text mt-1.5">
                {totalBandwidthMbps} Mbps
              </p>
              <p className="text-[11px] text-nexus-muted mt-1">
                Across {connections.length} monitored flows
              </p>
            </div>
            <Wifi className="w-5 h-5 text-nexus-green" />
          </div>
        </Card>

        <Card>
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs text-nexus-muted uppercase tracking-wider">
                Blocked Packets
              </span>
              <p className="text-2xl font-bold font-mono text-nexus-critical mt-1.5">
                {latestTraffic.blockedPackets.toLocaleString()}
              </p>
              <p className="text-[11px] text-nexus-muted mt-1">
                Of {latestTraffic.totalPackets.toLocaleString()} total packets
              </p>
            </div>
            <ShieldBan className="w-5 h-5 text-nexus-critical" />
          </div>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card
          className="lg:col-span-8"
          title="Bandwidth & Packet Activity"
          subtitle="Real-time simulated inbound/outbound Mbps"
        >
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trafficHistory}>
                <defs>
                  <linearGradient id="netInGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#A3FF12" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#A3FF12" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="netOutGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#57C785" stopOpacity={0.2} />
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
                  fill="url(#netInGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="outboundMbps"
                  name="Outbound Mbps"
                  stroke="#57C785"
                  strokeWidth={2}
                  fill="url(#netOutGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Packet Activity Pulse Visualizer */}
          <div className="mt-4 pt-4 border-t border-nexus-border">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-mono text-nexus-muted flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-nexus-green" />
                Packet Activity Visualization (PPS Load per Flow)
              </span>
              <span className="font-mono text-nexus-green">
                {connections.reduce((s, c) => s + c.packetsPerSec, 0).toLocaleString()} pps
              </span>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {connections.map((conn) => {
                const fillPct = Math.min(100, Math.max(12, Math.round((conn.packetsPerSec / 900) * 100)));
                return (
                  <div
                    key={conn.id}
                    className="p-2 rounded bg-nexus-secondary border border-nexus-border"
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono text-nexus-muted">
                      <span>{conn.protocol}</span>
                      <span>{conn.packetsPerSec}</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-nexus-bg mt-1.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          conn.flagged ? 'bg-nexus-critical' : 'bg-nexus-green'
                        }`}
                        style={{ width: `${fillPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>

        <Card
          className="lg:col-span-4"
          title="Protocol Bandwidth"
          subtitle="Throughput share by protocol (Mbps)"
        >
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={protocolBreakdown} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#242B25" />
                <XAxis type="number" stroke="#89948B" fontSize={11} />
                <YAxis
                  dataKey="protocol"
                  type="category"
                  stroke="#89948B"
                  fontSize={11}
                  width={52}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#101411',
                    borderColor: '#242B25',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="mbps" name="Mbps" radius={[0, 4, 4, 0]}>
                  {protocolBreakdown.map((entry, idx) => (
                    <Cell
                      key={entry.protocol}
                      fill={idx === 0 ? '#A3FF12' : '#57C785'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Simulated Active Connections Table */}
      <Card
        title="Simulated Active Connections"
        subtitle="Real-time socket states and flagged policy flows"
        headerAction={
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={protocolFilter}
              onChange={(e) =>
                setProtocolFilter(e.target.value as NetworkProtocol | 'all')
              }
              aria-label="Filter connections by protocol"
              className="px-2.5 py-1.5 text-xs rounded-md bg-nexus-secondary border border-nexus-border text-nexus-text focus:outline-none focus:border-nexus-green"
            >
              <option value="all">All Protocols</option>
              <option value="HTTPS">HTTPS</option>
              <option value="DNS">DNS</option>
              <option value="SSH">SSH</option>
              <option value="SMB">SMB</option>
              <option value="RDP">RDP</option>
              <option value="TCP">TCP</option>
              <option value="UDP">UDP</option>
            </select>

            <button
              type="button"
              onClick={() => setFlaggedOnly((v) => !v)}
              className={`px-3 py-1.5 text-xs rounded-md border transition-colors ${
                flaggedOnly
                  ? 'bg-nexus-critical/15 border-nexus-critical/40 text-nexus-critical'
                  : 'bg-nexus-secondary border-nexus-border text-nexus-muted hover:text-nexus-text'
              }`}
            >
              {flaggedOnly ? 'Showing Flagged Only' : 'Flagged Only'}
            </button>
          </div>
        }
      >
        {filteredConnections.length === 0 ? (
          <EmptyState
            title="No Matching Connections"
            description="Adjust the protocol filter or flagged toggle to inspect active sockets."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-nexus-border text-[11px] font-mono uppercase tracking-wider text-nexus-muted">
                  <th className="py-2.5 pr-3">Flow ID</th>
                  <th className="py-2.5 px-3">Source</th>
                  <th className="py-2.5 px-3">Destination</th>
                  <th className="py-2.5 px-3">Protocol</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Bandwidth</th>
                  <th className="py-2.5 px-3 text-right">PPS</th>
                  <th className="py-2.5 pl-3 text-right">Latency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-nexus-border/70 text-xs">
                {filteredConnections.map((conn) => (
                  <tr key={conn.id} className="hover:bg-nexus-secondary/60">
                    <td className="py-2.5 pr-3 font-mono text-nexus-green whitespace-nowrap">
                      {conn.id}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-nexus-text whitespace-nowrap">
                      {conn.sourceIp}:{conn.sourcePort}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-nexus-muted whitespace-nowrap">
                      {conn.destinationIp}:{conn.destinationPort}
                    </td>
                    <td className="py-2.5 px-3 font-mono whitespace-nowrap">
                      {conn.protocol}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-0.5 text-[10px] font-mono rounded border ${
                          STATE_BADGE[conn.state] ?? STATE_BADGE.TIME_WAIT
                        }`}
                      >
                        {conn.state}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-nexus-text whitespace-nowrap">
                      {conn.bandwidthKbps.toLocaleString()} Kbps
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-nexus-muted whitespace-nowrap">
                      {conn.packetsPerSec}
                    </td>
                    <td className="py-2.5 pl-3 text-right font-mono text-nexus-muted whitespace-nowrap">
                      {conn.latencyMs} ms
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Network Event Logs */}
      <Card
        title="Network Event Logs"
        subtitle="Simulated firewall & deep-packet inspection syslog stream"
      >
        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
          {networkLogs.map((log) => (
            <div
              key={log.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-md bg-nexus-bg border border-nexus-border text-xs"
            >
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="font-mono text-[11px] text-nexus-muted">
                  {log.timestamp}
                </span>
                <SeverityBadge severity={log.severity} />
                <span className="px-1.5 py-0.5 font-mono text-[10px] rounded bg-nexus-secondary border border-nexus-border text-nexus-green">
                  {log.protocol}
                </span>
                <span className="font-mono text-nexus-text truncate">
                  {log.source} → {log.destination}
                </span>
              </div>
              <span className="text-nexus-muted truncate">{log.message}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
