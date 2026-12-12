import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Search, ShieldAlert, Radar, Compass, SearchCode, X } from 'lucide-react';
import { NAV_ITEMS } from '@/config/navigation';
import { validateIpv4 } from '@/engine/simulationEngine';
import { useNexusStore } from '@/store/useNexusStore';
import { SeverityBadge } from '@/components/ui/Badge';

export const GlobalSearchModal: React.FC = () => {
  const navigate = useNavigate();
  const open = useNexusStore((s) => s.globalSearchOpen);
  const setOpen = useNexusStore((s) => s.setGlobalSearchOpen);
  const threats = useNexusStore((s) => s.threats);
  const vulnerabilities = useNexusStore((s) => s.vulnerabilities);
  const lookupIp = useNexusStore((s) => s.lookupIp);

  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, setOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matchedNav = NAV_ITEMS.filter(
      (n) =>
        !q ||
        n.label.toLowerCase().includes(q) ||
        n.description.toLowerCase().includes(q)
    ).slice(0, 4);

    const matchedThreats = q
      ? threats
          .filter(
            (t) =>
              t.id.toLowerCase().includes(q) ||
              t.title.toLowerCase().includes(q) ||
              t.indicator.value.toLowerCase().includes(q) ||
              t.category.toLowerCase().includes(q)
          )
          .slice(0, 4)
      : threats.slice(0, 3);

    const matchedVulns = q
      ? vulnerabilities
          .filter(
            (v) =>
              v.id.toLowerCase().includes(q) ||
              v.title.toLowerCase().includes(q) ||
              v.affectedProduct.toLowerCase().includes(q)
          )
          .slice(0, 3)
      : [];

    const ipCheck = validateIpv4(query);

    return { matchedNav, matchedThreats, matchedVulns, validIp: ipCheck.valid ? ipCheck.normalized : null };
  }, [query, threats, vulnerabilities]);

  if (!open) return null;

  const goTo = (path: string) => {
    setOpen(false);
    navigate(path);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Global SOC Search"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-2xl bg-nexus-card border border-nexus-border rounded-xl shadow-nexus-panel overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-nexus-border bg-nexus-sidebar">
          <Search className="w-4 h-4 text-nexus-green shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search modules, threat IDs, IoCs, CVEs, or enter an IPv4 address..."
            className="flex-1 bg-transparent text-sm text-nexus-text placeholder:text-nexus-muted focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close global search"
            className="p-1 rounded text-nexus-muted hover:text-nexus-text"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-3 space-y-4">
          {results.validIp && (
            <div>
              <div className="px-2 pb-1.5 text-[10px] font-mono uppercase tracking-wider text-nexus-green">
                Direct IPv4 Lookup
              </div>
              <button
                type="button"
                onClick={() => {
                  lookupIp(results.validIp!);
                  goTo(`/ip-intelligence?ip=${encodeURIComponent(results.validIp!)}`);
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg bg-nexus-green/10 border border-nexus-green/35 text-left hover:bg-nexus-green/15 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <SearchCode className="w-4 h-4 text-nexus-green" />
                  <div>
                    <div className="text-xs font-semibold text-nexus-text">
                      Investigate IP {results.validIp}
                    </div>
                    <div className="text-[11px] text-nexus-muted">
                      Open in IP Intelligence Explorer (Simulated)
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-nexus-green" />
              </button>
            </div>
          )}

          {results.matchedNav.length > 0 && (
            <div>
              <div className="px-2 pb-1.5 text-[10px] font-mono uppercase tracking-wider text-nexus-muted">
                Command Modules
              </div>
              <div className="space-y-1">
                {results.matchedNav.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => goTo(item.path)}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-nexus-secondary text-left transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <Compass className="w-4 h-4 text-nexus-green" />
                      <div>
                        <div className="text-xs font-medium text-nexus-text">
                          {item.label}
                        </div>
                        <div className="text-[11px] text-nexus-muted">
                          {item.description}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-nexus-muted" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.matchedThreats.length > 0 && (
            <div>
              <div className="px-2 pb-1.5 text-[10px] font-mono uppercase tracking-wider text-nexus-muted">
                Threat Intelligence Records
              </div>
              <div className="space-y-1">
                {results.matchedThreats.map((threat) => (
                  <button
                    key={threat.id}
                    type="button"
                    onClick={() => goTo(`/threats?selected=${encodeURIComponent(threat.id)}`)}
                    className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg hover:bg-nexus-secondary text-left transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <ShieldAlert className="w-4 h-4 text-nexus-high shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-nexus-text truncate">
                          {threat.id} — {threat.title}
                        </div>
                        <div className="text-[11px] font-mono text-nexus-muted truncate">
                          IoC: {threat.indicator.value}
                        </div>
                      </div>
                    </div>
                    <SeverityBadge severity={threat.severity} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.matchedVulns.length > 0 && (
            <div>
              <div className="px-2 pb-1.5 text-[10px] font-mono uppercase tracking-wider text-nexus-muted">
                Sample Vulnerabilities
              </div>
              <div className="space-y-1">
                {results.matchedVulns.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => goTo(`/vulnerabilities?search=${encodeURIComponent(v.id)}`)}
                    className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg hover:bg-nexus-secondary text-left transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Radar className="w-4 h-4 text-nexus-medium shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-nexus-text truncate">
                          {v.id} — {v.affectedProduct}
                        </div>
                        <div className="text-[11px] text-nexus-muted truncate">
                          CVSS {v.cvssScore.toFixed(1)} · {v.status}
                        </div>
                      </div>
                    </div>
                    <SeverityBadge severity={v.severity} />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
