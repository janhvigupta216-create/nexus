import {
  Activity,
  BarChart3,
  FileText,
  Globe2,
  LayoutDashboard,
  Radar,
  SearchCode,
  Settings,
  ShieldAlert,
  Terminal,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface NavItem {
  id: string;
  label: string;
  path: string;
  icon: LucideIcon;
  section: string;
  description: string;
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'overview',
    label: 'Overview',
    path: '/',
    icon: LayoutDashboard,
    section: 'Command',
    description: 'SOC Telemetry & Live Health Posture',
  },
  {
    id: 'threats',
    label: 'Threat Intelligence',
    path: '/threats',
    icon: ShieldAlert,
    section: 'Operations',
    description: 'IoC Feeds & Threat Investigations',
  },
  {
    id: 'ip-intel',
    label: 'IP Intelligence',
    path: '/ip-intelligence',
    icon: SearchCode,
    section: 'Operations',
    description: 'Simulated IPv4 Reputation Explorer',
  },
  {
    id: 'network',
    label: 'Network Monitor',
    path: '/network',
    icon: Activity,
    section: 'Telemetry',
    description: 'Live Simulated Packet & Flow Inspection',
  },
  {
    id: 'map',
    label: 'Global Threat Map',
    path: '/threat-map',
    icon: Globe2,
    section: 'Telemetry',
    description: 'Geospatial Threat Activity Vectors',
  },
  {
    id: 'vulnerabilities',
    label: 'Vulnerabilities',
    path: '/vulnerabilities',
    icon: Radar,
    section: 'Posture',
    description: 'Sample CVE Tracking & Remediation',
  },
  {
    id: 'analytics',
    label: 'Security Analytics',
    path: '/analytics',
    icon: BarChart3,
    section: 'Posture',
    description: 'Historical Trends & Distributions',
  },
  {
    id: 'terminal',
    label: 'Terminal',
    path: '/terminal',
    icon: Terminal,
    section: 'Utilities',
    description: 'Simulated SOC Command Console',
  },
  {
    id: 'reports',
    label: 'Reports',
    path: '/reports',
    icon: FileText,
    section: 'Utilities',
    description: 'PDF & CSV Executive Exports',
  },
  {
    id: 'settings',
    label: 'Settings',
    path: '/settings',
    icon: Settings,
    section: 'System',
    description: 'Simulation, UI & LocalStorage Controls',
  },
];
