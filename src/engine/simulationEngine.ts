import { z } from 'zod';
import {
  COUNTRY_COORDINATES,
  PROTECTED_ASSETS,
  SAMPLE_IP_DATABASE,
} from '@/data/mockDatasets';
import {
  GeoThreatEvent,
  IpIntelligenceRecord,
  NetworkConnection,
  NetworkEventLog,
  NetworkProtocol,
  NetworkTrafficPoint,
  RiskClassification,
  SecurityEvent,
  Severity,
  ThreatCategory,
  ThreatRecord,
  TimeSeriesBucket,
  VulnerabilityRecord,
} from '@/types/nexus';
import {
  createSeededRng,
  hashStringToSeed,
  pickOne,
  randomInt,
} from '@/utils/prng';

export const ipv4Schema = z
  .string()
  .trim()
  .regex(
    /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/,
    'Enter a valid IPv4 address (e.g., 185.220.101.44)'
  );

export function validateIpv4(ip: string): { valid: boolean; error?: string; normalized: string } {
  const result = ipv4Schema.safeParse(ip);
  if (!result.success) {
    return {
      valid: false,
      error: result.error.issues[0]?.message ?? 'Invalid IPv4 address',
      normalized: ip.trim(),
    };
  }
  return { valid: true, normalized: result.data };
}

/**
 * Simulates IP intelligence lookup using local sample datasets + deterministic fallback.
 * Never claims to query live external threat reputation feeds.
 */
export function lookupSimulatedIpIntelligence(ipInput: string): IpIntelligenceRecord {
  const trimmed = ipInput.trim();
  const sampleHit = SAMPLE_IP_DATABASE[trimmed];
  if (sampleHit) {
    return sampleHit;
  }

  const seed = hashStringToSeed(`nexus-ip-${trimmed}`);
  const rng = createSeededRng(seed);
  const countryCodes = Object.keys(COUNTRY_COORDINATES);
  const code = pickOne(countryCodes, rng);
  const geo = COUNTRY_COORDINATES[code];

  const isPrivate =
    trimmed.startsWith('10.') ||
    trimmed.startsWith('192.168.') ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(trimmed) ||
    trimmed.startsWith('127.');

  const riskScore = isPrivate ? randomInt(2, 18, rng) : randomInt(8, 92, rng);

  let classification: RiskClassification = 'Clean';
  if (riskScore >= 85) classification = 'Critical Threat';
  else if (riskScore >= 65) classification = 'Malicious';
  else if (riskScore >= 40) classification = 'Suspicious';
  else if (riskScore >= 20) classification = 'Low Risk';

  const isps = [
    'TransitCore Telecom (Simulated)',
    'Vanguard Fiber Network (Simulated)',
    'CloudBridge Data Services (Simulated)',
    'Meridian Backbone AS (Simulated)',
    'Apex Hosting Infrastructure (Simulated)',
  ];

  const possiblePorts = [22, 53, 80, 443, 445, 3389, 8080, 8443];
  const openPorts = possiblePorts.filter(() => rng() > 0.62);
  if (openPorts.length === 0) openPorts.push(443);

  const categories = [
    'Automated Scanner',
    'Credential Stuffing',
    'TLS Anomaly',
    'Port Probe',
    'Suspicious Proxy',
  ];

  const severities: Severity[] = ['low', 'medium', 'high', 'critical'];
  const historyCount = riskScore >= 40 ? randomInt(1, 3, rng) : 0;
  const threatHistory = Array.from({ length: historyCount }, (_, idx) => {
    const sevIdx = Math.min(
      severities.length - 1,
      Math.floor((riskScore / 100) * severities.length)
    );
    return {
      date: `2026-12-${String(12 - idx * 2).padStart(2, '0')}`,
      category: pickOne(categories, rng),
      severity: severities[sevIdx],
      summary: `Simulated local telemetry recorded ${pickOne(categories, rng).toLowerCase()} activity involving ${trimmed}.`,
    };
  });

  return {
    ip: trimmed,
    isSampleDatasetMatch: false,
    country: isPrivate ? 'Internal RFC1918 Space' : geo.country,
    countryCode: isPrivate ? 'INT' : code,
    city: isPrivate ? 'Corporate Subnet' : geo.city,
    latitude: geo.lat,
    longitude: geo.lng,
    isp: isPrivate ? 'Private Internal Routing (Simulated)' : pickOne(isps, rng),
    asn: isPrivate ? 'AS65000 (Private)' : `AS${randomInt(12000, 215000, rng)}`,
    organization: isPrivate ? 'NEXUS Internal Segment' : `${geo.city} Edge Transit`,
    riskScore,
    classification,
    openPorts,
    tags: isPrivate
      ? ['RFC1918', 'Internal Segment']
      : riskScore >= 65
        ? ['Simulated High-Risk', 'Perimeter Watchlist']
        : ['Simulated Unverified', 'Standard BGP Peer'],
    lastSeen: new Date().toISOString(),
    threatHistory,
    reputationSummary: isPrivate
      ? 'Address falls inside private RFC1918 space. Telemetry reflects simulated internal asset behavior.'
      : `Synthesized local simulation record for ${trimmed}. Not a live external reputation check.`,
  };
}

const EVENT_TEMPLATES: Array<{
  eventType: string;
  category: ThreatCategory;
  severity: Severity;
  protocol: NetworkProtocol;
  port: number;
  action: SecurityEvent['action'];
  sensor: string;
  summary: string;
}> = [
  {
    eventType: 'Suspicious TLS JA3 Beacon',
    category: 'C2 Beacon',
    severity: 'critical',
    protocol: 'HTTPS',
    port: 443,
    action: 'Blocked',
    sensor: 'EDR-CORE-SENSOR-02',
    summary: 'Simulated outbound TLS handshake matched heuristic C2 beacon timing.',
  },
  {
    eventType: 'SMB Lateral Enumeration Burst',
    category: 'Lateral Movement',
    severity: 'high',
    protocol: 'SMB',
    port: 445,
    action: 'Alerted',
    sensor: 'NET-EAST-TAP-01',
    summary: 'Rapid IPC$ admin share discovery probes detected across internal VLAN.',
  },
  {
    eventType: 'DNS TXT Exfiltration Anomaly',
    category: 'Data Exfiltration',
    severity: 'high',
    protocol: 'DNS',
    port: 53,
    action: 'Blocked',
    sensor: 'DNS-GUARD-CORE',
    summary: 'Unusual base32-encoded DNS subdomain query frequency blocked.',
  },
  {
    eventType: 'WAF SQLi / Path Probe',
    category: 'Zero-Day Exploit',
    severity: 'medium',
    protocol: 'HTTPS',
    port: 443,
    action: 'Blocked',
    sensor: 'WAF-US-EDGE-01',
    summary: 'Automated HTTP parameter fuzzing blocked at application gateway.',
  },
  {
    eventType: 'RDP Brute-Force Attempt',
    category: 'Credential Access',
    severity: 'medium',
    protocol: 'RDP',
    port: 3389,
    action: 'Quarantined',
    sensor: 'BASTION-FW-US',
    summary: 'Repeated NLA authentication failures triggered temporary source block.',
  },
  {
    eventType: 'SSH Credential Spray',
    category: 'Credential Access',
    severity: 'low',
    protocol: 'SSH',
    port: 22,
    action: 'Blocked',
    sensor: 'BASTION-FW-EU',
    summary: 'Automated username enumeration dropped by perimeter ACL.',
  },
];

export function generateSimulatedEvent(tick: number): {
  event: SecurityEvent;
  networkLog: NetworkEventLog;
  geoThreat?: GeoThreatEvent;
  newThreat?: ThreatRecord;
} {
  const rng = createSeededRng(20261212 + tick * 7919);
  const template = pickOne(EVENT_TEMPLATES, rng);
  const countryCodes = Object.keys(COUNTRY_COORDINATES);
  const countryCode = pickOne(countryCodes, rng);
  const geo = COUNTRY_COORDINATES[countryCode];
  const asset = pickOne(PROTECTED_ASSETS, rng);

  const sourceIp = `${randomInt(31, 212, rng)}.${randomInt(10, 240, rng)}.${randomInt(
    1,
    254,
    rng
  )}.${randomInt(2, 250, rng)}`;
  const nowIso = new Date().toISOString();
  const timeShort = nowIso.slice(11, 19);
  const evtId = `EVT-${90422 + tick}`;

  const event: SecurityEvent = {
    id: evtId,
    timestamp: nowIso,
    eventType: template.eventType,
    severity: template.severity,
    sourceIp,
    destinationIp: asset.ip,
    sourceCountry: geo.country,
    sourceCountryCode: countryCode,
    protocol: template.protocol,
    port: template.port,
    action: template.action,
    sensor: template.sensor,
    summary: template.summary,
    bytesTransferred: randomInt(1200, 245000, rng),
  };

  const networkLog: NetworkEventLog = {
    id: `NLOG-${600 + tick}`,
    timestamp: timeShort,
    protocol: template.protocol,
    source: `${sourceIp}:${randomInt(20000, 65000, rng)}`,
    destination: `${asset.ip}:${template.port}`,
    message: `${template.eventType} — ${template.action} by ${template.sensor}`,
    severity: template.severity,
    bytes: event.bytesTransferred,
  };

  let geoThreat: GeoThreatEvent | undefined;
  if (tick % 2 === 0) {
    geoThreat = {
      id: `GEO-SIM-${tick}`,
      title: template.eventType,
      severity: template.severity,
      category: template.category,
      sourceLat: geo.lat + (rng() - 0.5) * 1.4,
      sourceLng: geo.lng + (rng() - 0.5) * 1.4,
      sourceCity: geo.city,
      sourceCountry: geo.country,
      sourceCountryCode: countryCode,
      sourceIp,
      destLat: asset.lat,
      destLng: asset.lng,
      destCity: asset.city,
      destCountry: asset.country,
      destAsset: asset.name,
      timestamp: nowIso,
      packets: randomInt(180, 4800, rng),
      status: template.severity === 'critical' ? 'investigating' : 'open',
    };
  }

  let newThreat: ThreatRecord | undefined;
  if (tick % 4 === 0) {
    const threatId = `THR-2026-${842 + Math.floor(tick / 4)}`;
    event.relatedThreatId = threatId;
    newThreat = {
      id: threatId,
      title: `${template.eventType} (${geo.city} Origin)`,
      description: `${template.summary} Observed targeting ${asset.name} (${asset.ip}).`,
      severity: template.severity,
      category: template.category,
      timestamp: nowIso,
      indicator: {
        type: 'ip',
        value: sourceIp,
        confidence: randomInt(74, 96, rng),
        firstSeen: nowIso,
        tags: [template.protocol.toLowerCase(), 'simulated-feed', countryCode.toLowerCase()],
      },
      status: 'open',
      sourceCountry: geo.country,
      sourceCountryCode: countryCode,
      targetAsset: `${asset.name} (${asset.ip})`,
      mitreTactic:
        template.severity === 'critical' ? 'Command and Control' : 'Initial Access',
      mitreTechniqueId: template.severity === 'critical' ? 'T1071.001' : 'T1190',
      analystNotes: [],
      assignedAnalyst: 'Unassigned',
    };
  }

  return { event, networkLog, geoThreat, newThreat };
}

export function generateNextTrafficPoint(
  tick: number,
  previous?: NetworkTrafficPoint
): NetworkTrafficPoint {
  const rng = createSeededRng(991100 + tick * 313);
  const now = new Date();
  const label = now.toTimeString().slice(0, 8);
  const baseIn = previous ? previous.inboundMbps : 440;
  const baseOut = previous ? previous.outboundMbps : 240;

  const inboundMbps = Math.max(
    180,
    Math.min(820, Math.round(baseIn + (rng() - 0.48) * 65))
  );
  const outboundMbps = Math.max(
    90,
    Math.min(480, Math.round(baseOut + (rng() - 0.48) * 42))
  );
  const blockedPackets = randomInt(320, 1150, rng);
  const totalPackets = inboundMbps * 76 + randomInt(800, 2400, rng);

  return {
    time: label,
    inboundMbps,
    outboundMbps,
    blockedPackets,
    totalPackets,
  };
}

export function mutateConnections(
  connections: NetworkConnection[],
  tick: number
): NetworkConnection[] {
  const rng = createSeededRng(445566 + tick * 97);
  return connections.map((conn) => {
    const deltaBw = Math.round((rng() - 0.5) * conn.bandwidthKbps * 0.25);
    const deltaPps = Math.round((rng() - 0.5) * conn.packetsPerSec * 0.2);
    const deltaLat = randomInt(-4, 5, rng);
    return {
      ...conn,
      bandwidthKbps: Math.max(8, conn.bandwidthKbps + deltaBw),
      packetsPerSec: Math.max(4, conn.packetsPerSec + deltaPps),
      latencyMs: Math.max(2, Math.min(350, conn.latencyMs + deltaLat)),
    };
  });
}

export interface UnifiedSocMetrics {
  totalSecurityEvents: number;
  criticalThreats: number;
  highRiskIncidents: number;
  activeInvestigations: number;
  openVulnerabilities: number;
  securityHealthScore: number;
  severityCounts: Record<Severity, number>;
  topCountries: Array<{ country: string; code: string; count: number }>;
  protocolCounts: Array<{ protocol: string; count: number; percentage: number }>;
}

/**
 * Single source of truth aggregator so Dashboard, Threat Intelligence,
 * Analytics, Map, Terminal, and Reports always display consistent numbers.
 */
export function computeUnifiedMetrics(
  threats: ThreatRecord[],
  events: SecurityEvent[],
  vulnerabilities: VulnerabilityRecord[]
): UnifiedSocMetrics {
  const severityCounts: Record<Severity, number> = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
  };

  threats.forEach((t) => {
    severityCounts[t.severity] += 1;
  });

  const criticalThreats = threats.filter(
    (t) => t.severity === 'critical' && t.status !== 'resolved'
  ).length;

  const highRiskIncidents = threats.filter(
    (t) =>
      (t.severity === 'critical' || t.severity === 'high') &&
      t.status !== 'resolved'
  ).length;

  const activeInvestigations = threats.filter(
    (t) => t.status === 'open' || t.status === 'investigating'
  ).length;

  const openVulnerabilities = vulnerabilities.filter(
    (v) => v.status === 'Open'
  ).length;

  const criticalOpenVulns = vulnerabilities.filter(
    (v) => v.status === 'Open' && v.severity === 'critical'
  ).length;

  // Deterministic health score bounded 42-99 based on active risks
  const penalty =
    criticalThreats * 7 +
    (highRiskIncidents - criticalThreats) * 3 +
    criticalOpenVulns * 6 +
    openVulnerabilities * 2;
  const securityHealthScore = Math.max(42, Math.min(99, 100 - penalty));

  const countryMap = new Map<string, { country: string; code: string; count: number }>();
  events.forEach((e) => {
    const existing = countryMap.get(e.sourceCountryCode);
    if (existing) {
      existing.count += 1;
    } else {
      countryMap.set(e.sourceCountryCode, {
        country: e.sourceCountry,
        code: e.sourceCountryCode,
        count: 1,
      });
    }
  });
  const topCountries = Array.from(countryMap.values()).sort(
    (a, b) => b.count - a.count
  );

  const protoMap = new Map<string, number>();
  events.forEach((e) => {
    protoMap.set(e.protocol, (protoMap.get(e.protocol) ?? 0) + 1);
  });
  const totalEvt = Math.max(1, events.length);
  const protocolCounts = Array.from(protoMap.entries())
    .map(([protocol, count]) => ({
      protocol,
      count,
      percentage: Math.round((count / totalEvt) * 100),
    }))
    .sort((a, b) => b.count - a.count);

  return {
    totalSecurityEvents: events.length,
    criticalThreats,
    highRiskIncidents,
    activeInvestigations,
    openVulnerabilities,
    securityHealthScore,
    severityCounts,
    topCountries,
    protocolCounts,
  };
}

/**
 * Generates deterministic time-series buckets for Dashboard & Analytics charts,
 * anchored to live event/threat counts.
 */
export function buildTimeSeriesBuckets(
  range: '1h' | '6h' | '24h' | '7d',
  events: SecurityEvent[]
): TimeSeriesBucket[] {
  const labelsByRange: Record<typeof range, string[]> = {
    '1h': ['10:05', '10:15', '10:25', '10:35', '10:45', '10:55'],
    '6h': ['05:00', '06:00', '07:00', '08:00', '09:00', '10:00'],
    '24h': ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'],
    '7d': ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  };

  const labels = labelsByRange[range];
  const scale = range === '7d' ? 5 : range === '24h' ? 3 : range === '6h' ? 2 : 1;
  const rng = createSeededRng(hashStringToSeed(`series-${range}-${events.length}`));

  return labels.map((label, idx) => {
    const isLast = idx === labels.length - 1;
    const critBase = isLast
      ? events.filter((e) => e.severity === 'critical').length
      : randomInt(1, 3, rng);
    const highBase = isLast
      ? events.filter((e) => e.severity === 'high').length
      : randomInt(2, 5, rng);
    const medBase = isLast
      ? events.filter((e) => e.severity === 'medium').length
      : randomInt(3, 8, rng);
    const lowBase = isLast
      ? events.filter((e) => e.severity === 'low').length
      : randomInt(2, 6, rng);

    const critical = critBase * (isLast ? 1 : scale);
    const high = highBase * (isLast ? 1 : scale);
    const medium = medBase * (isLast ? 1 : scale);
    const low = lowBase * (isLast ? 1 : scale);

    return {
      label,
      critical,
      high,
      medium,
      low,
      total: critical + high + medium + low,
      inboundMbps: randomInt(280, 560, rng),
      outboundMbps: randomInt(140, 310, rng),
    };
  });
}
