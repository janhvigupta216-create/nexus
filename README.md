# NEXUS — Cyber Intelligence Command Center

NEXUS is a client-side Security Operations Center (SOC) simulation dashboard built with React, TypeScript, Tailwind CSS, Recharts, Leaflet, Zustand, jsPDF, and PapaParse.

> **Simulation Notice:** NEXUS is 100% frontend-based. All threat feeds, IP reputation lookups, network socket telemetry, geospatial attack vectors, and sample CVE advisories are simulated locally using deterministic client-side datasets and browser `localStorage`. It does not connect to external backends, authentication servers, or live threat feeds.

## Modules

1. **Overview (`/`)** — SOC KPIs, network traffic chart, threat severity donut, security health score, threat activity timeline, top countries, system status, recent events table with detail modal, and customizable widgets.
2. **Threat Intelligence (`/threats`)** — Searchable IoC feed (IP, Domain, Hash), severity/category/status filters, slide-over investigation drawer, MITRE ATT&CK metadata, status workflow, and analyst notes.
3. **IP Intelligence Explorer (`/ip-intelligence`)** — Zod-validated IPv4 query input, sample local database + deterministic fallback simulation, geolocation, ASN/ISP, 0–100 risk score, threat history, copyable report, and LocalStorage history.
4. **Network Monitor (`/network`)** — Simulated inbound/outbound bandwidth charts, protocol breakdown, packet-per-second load bars, active socket flow table, syslog stream, and start/pause/reset controls.
5. **Global Threat Map (`/threat-map`)** — Interactive React-Leaflet map with simulated attack arcs, severity markers, destination assets, country filtering, and popups.
6. **Vulnerability Center (`/vulnerabilities`)** — Sample CVE inventory with CVSS v3.1 scores, search/filter controls, remediation checklists, and status tracking.
7. **Security Analytics (`/analytics`)** — Multi-severity trends, historical baseline comparisons, protocol and country charts, and direct CSV/PDF export.
8. **Terminal (`/terminal`)** — Simulated safe SOC console supporting `help`, `dashboard`, `threats`, `network`, `vulnerabilities`, `reports`, `ip <ipv4>`, `open <module>`, and `clear` with arrow-key command history.
9. **Reports (`/reports`)** — Executive PDF (via `jsPDF`) and CSV (via `PapaParse`) generators with LocalStorage report history.
10. **Settings (`/settings`)** — Analyst profile, interface preferences, notification filters, simulation cadence, dashboard layout toggles, demo reset, and LocalStorage cleanup.

## Installation & Execution (Kali Linux / Linux)

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run TypeScript checks
npm run typecheck

# Build production bundle
npm run build

# Preview production build
npm run preview
```
