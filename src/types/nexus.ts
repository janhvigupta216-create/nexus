export type Severity = 'critical' | 'high' | 'medium' | 'low';

export type InvestigationStatus =
  | 'open'
  | 'investigating'
  | 'contained'
  | 'resolved';

export type ThreatCategory =
  | 'Malware'
  | 'Phishing'
  | 'Ransomware'
  | 'C2 Beacon'
  | 'Credential Access'
  | 'Lateral Movement'
  | 'Data Exfiltration'
  | 'DDoS'
  | 'Zero-Day Exploit';

export type IndicatorType = 'ip' | 'domain' | 'hash' | 'url';

export interface ThreatIndicator {
  type: IndicatorType;
  value: string;
  confidence: number; // 0-100
  firstSeen: string;
  tags: string[];
}

export interface ThreatRecord {
  id: string;
  title: string;
  description: string;
  severity: Severity;
  category: ThreatCategory;
  timestamp: string;
  indicator: ThreatIndicator;
  status: InvestigationStatus;
  sourceCountry: string;
  sourceCountryCode: string;
  targetAsset: string;
  mitreTactic: string;
  mitreTechniqueId: string;
  analystNotes: string[];
  assignedAnalyst: string;
}

export interface SecurityEvent {
  id: string;
  timestamp: string;
  eventType: string;
  severity: Severity;
  sourceIp: string;
  destinationIp: string;
  sourceCountry: string;
  sourceCountryCode: string;
  protocol: NetworkProtocol;
  port: number;
  action: 'Blocked' | 'Alerted' | 'Quarantined' | 'Monitored';
  sensor: string;
  relatedThreatId?: string;
  summary: string;
  bytesTransferred: number;
}

export type RiskClassification =
  | 'Clean'
  | 'Low Risk'
  | 'Suspicious'
  | 'Malicious'
  | 'Critical Threat';

export interface IpThreatHistoryItem {
  date: string;
  category: string;
  severity: Severity;
  summary: string;
}

export interface IpIntelligenceRecord {
  ip: string;
  isSampleDatasetMatch: boolean;
  country: string;
  countryCode: string;
  city: string;
  latitude: number;
  longitude: number;
  isp: string;
  asn: string;
  organization: string;
  riskScore: number; // 0-100
  classification: RiskClassification;
  openPorts: number[];
  tags: string[];
  lastSeen: string;
  threatHistory: IpThreatHistoryItem[];
  reputationSummary: string;
}

export type NetworkProtocol = 'HTTPS' | 'SSH' | 'DNS' | 'TCP' | 'UDP' | 'SMB' | 'RDP';

export interface NetworkConnection {
  id: string;
  sourceIp: string;
  sourcePort: number;
  destinationIp: string;
  destinationPort: number;
  protocol: NetworkProtocol;
  state: 'ESTABLISHED' | 'SYN_RECV' | 'TIME_WAIT' | 'BLOCKED' | 'INSPECTING';
  bandwidthKbps: number;
  latencyMs: number;
  packetsPerSec: number;
  countryCode: string;
  flagged: boolean;
}

export interface NetworkTrafficPoint {
  time: string;
  inboundMbps: number;
  outboundMbps: number;
  blockedPackets: number;
  totalPackets: number;
}

export interface NetworkEventLog {
  id: string;
  timestamp: string;
  protocol: NetworkProtocol;
  source: string;
  destination: string;
  message: string;
  severity: Severity;
  bytes: number;
}

export interface GeoThreatEvent {
  id: string;
  title: string;
  severity: Severity;
  category: ThreatCategory;
  sourceLat: number;
  sourceLng: number;
  sourceCity: string;
  sourceCountry: string;
  sourceCountryCode: string;
  sourceIp: string;
  destLat: number;
  destLng: number;
  destCity: string;
  destCountry: string;
  destAsset: string;
  timestamp: string;
  packets: number;
  status: InvestigationStatus;
}

export type VulnerabilityStatus =
  | 'Open'
  | 'Patched'
  | 'Mitigated'
  | 'Accepted Risk';

export interface VulnerabilityRecord {
  id: string; // e.g., CVE-2025-XXXX (Sample)
  title: string;
  severity: Severity;
  cvssScore: number; // 0.0 - 10.0
  cvssVector: string;
  affectedProduct: string;
  affectedVersion: string;
  affectedHostsCount: number;
  publishedDate: string;
  status: VulnerabilityStatus;
  exploitAvailable: boolean;
  description: string;
  remediation: string[];
  references: string[];
}

export type ReportType =
  | 'Security Summary'
  | 'Threat Investigation'
  | 'Network Activity'
  | 'Vulnerability Assessment';

export interface ReportRecord {
  id: string;
  title: string;
  type: ReportType;
  format: 'PDF' | 'CSV';
  createdAt: string;
  generatedBy: string;
  recordCount: number;
  summary: string;
}

export interface TerminalEntry {
  id: string;
  command: string;
  output: string[];
  status: 'success' | 'error' | 'info';
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  severity: Severity;
  timestamp: string;
  read: boolean;
  route?: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'warning' | 'error' | 'info';
}

export interface SystemServiceStatus {
  name: string;
  status: 'Operational' | 'Degraded' | 'Maintenance';
  uptime: string;
  latencyMs: number;
}

export interface DashboardWidgetConfig {
  kpis: boolean;
  trafficOverview: boolean;
  severityDistribution: boolean;
  activityTimeline: boolean;
  topCountries: boolean;
  recentEvents: boolean;
  systemStatus: boolean;
  healthScore: boolean;
}

export interface UserPreferences {
  displayName: string;
  roleTitle: string;
  compactDensity: boolean;
  accentGlow: boolean;
  reducedMotion: boolean;
  notificationsEnabled: boolean;
  criticalAlertsOnly: boolean;
  soundAlerts: boolean;
  simulationEnabled: boolean;
  simulationIntervalMs: number;
  defaultTimeRange: '1h' | '6h' | '24h' | '7d';
}

export interface TimeSeriesBucket {
  label: string;
  critical: number;
  high: number;
  medium: number;
  low: number;
  total: number;
  inboundMbps: number;
  outboundMbps: number;
}
