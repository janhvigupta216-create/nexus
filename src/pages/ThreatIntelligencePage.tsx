import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Check,
  Copy,
  FileCode2,
  Filter,
  Globe,
  Hash,
  MessageSquarePlus,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { SeverityBadge, StatusBadge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/StateDisplay';
import { useNexusStore } from '@/store/useNexusStore';
import {
  IndicatorType,
  InvestigationStatus,
  Severity,
  ThreatCategory,
  ThreatRecord,
} from '@/types/nexus';

const INDICATOR_ICON: Record<IndicatorType, React.ReactNode> = {
  ip: <Globe className="w-3.5 h-3.5 text-nexus-green" />,
  domain: <Globe className="w-3.5 h-3.5 text-nexus-medium" />,
  hash: <Hash className="w-3.5 h-3.5 text-nexus-high" />,
  url: <FileCode2 className="w-3.5 h-3.5 text-nexus-low" />,
};

export const ThreatIntelligencePage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const threats = useNexusStore((s) => s.threats);
  const updateThreatStatus = useNexusStore((s) => s.updateThreatStatus);
  const addThreatNote = useNexusStore((s) => s.addThreatNote);
  const pushToast = useNexusStore((s) => s.pushToast);

  const [query, setQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<Severity | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<ThreatCategory | 'all'>('all');
  const [indicatorTypeFilter, setIndicatorTypeFilter] = useState<IndicatorType | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<InvestigationStatus | 'all'>('all');

  const [selectedId, setSelectedId] = useState<string | null>(
    searchParams.get('selected')
  );
  const [noteInput, setNoteInput] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const paramId = searchParams.get('selected');
    if (paramId) {
      setSelectedId(paramId);
    }
  }, [searchParams]);

  const categories = useMemo(
    () => Array.from(new Set(threats.map((t) => t.category))).sort(),
    [threats]
  );

  const indicatorCounts = useMemo(() => {
    return {
      ip: threats.filter((t) => t.indicator.type === 'ip').length,
      domain: threats.filter((t) => t.indicator.type === 'domain').length,
      hash: threats.filter((t) => t.indicator.type === 'hash').length,
    };
  }, [threats]);

  const filteredThreats = useMemo(() => {
    const q = query.trim().toLowerCase();
    return threats.filter((t) => {
      if (severityFilter !== 'all' && t.severity !== severityFilter) return false;
      if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
      if (indicatorTypeFilter !== 'all' && t.indicator.type !== indicatorTypeFilter)
        return false;
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (!q) return true;
      return (
        t.id.toLowerCase().includes(q) ||
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.indicator.value.toLowerCase().includes(q) ||
        t.targetAsset.toLowerCase().includes(q) ||
        t.mitreTechniqueId.toLowerCase().includes(q)
      );
    });
  }, [threats, query, severityFilter, categoryFilter, indicatorTypeFilter, statusFilter]);

  const selectedThreat: ThreatRecord | null = useMemo(
    () => threats.find((t) => t.id === selectedId) ?? null,
    [threats, selectedId]
  );

  const closePanel = () => {
    setSelectedId(null);
    if (searchParams.has('selected')) {
      searchParams.delete('selected');
      setSearchParams(searchParams, { replace: true });
    }
  };

  const handleCopyIndicator = async (value: string, id: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      pushToast({
        title: 'Indicator Copied',
        description: `${value} copied to clipboard.`,
        variant: 'success',
      });
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      pushToast({
        title: 'Clipboard Unavailable',
        description: 'Could not access system clipboard.',
        variant: 'warning',
      });
    }
  };

  const handleStatusChange = (id: string, nextStatus: InvestigationStatus) => {
    updateThreatStatus(id, nextStatus);
    pushToast({
      title: 'Investigation Status Updated',
      description: `${id} marked as ${nextStatus}.`,
      variant: 'success',
    });
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedThreat || !noteInput.trim()) return;
    addThreatNote(selectedThreat.id, noteInput.trim());
    setNoteInput('');
    pushToast({
      title: 'Analyst Note Recorded',
      description: `Added investigation log to ${selectedThreat.id}.`,
      variant: 'info',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Threat Intelligence"
        description="Simulated Indicators of Compromise (IoCs), threat feeds, and case triage workflows."
        badge={`${threats.length} RECORDS`}
      />

      {/* IoC Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() =>
            setIndicatorTypeFilter((prev) => (prev === 'ip' ? 'all' : 'ip'))
          }
          className={`text-left p-4 rounded-lg border transition-colors ${
            indicatorTypeFilter === 'ip'
              ? 'bg-nexus-green/10 border-nexus-green/45'
              : 'bg-nexus-card border-nexus-border hover:border-nexus-green/35'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase text-nexus-muted">
              IP Indicators
            </span>
            <Globe className="w-4 h-4 text-nexus-green" />
          </div>
          <p className="text-2xl font-bold font-mono text-nexus-text mt-1.5">
            {indicatorCounts.ip}
          </p>
          <p className="text-[11px] text-nexus-muted mt-0.5">
            Click to filter IPv4 IoCs
          </p>
        </button>

        <button
          type="button"
          onClick={() =>
            setIndicatorTypeFilter((prev) => (prev === 'domain' ? 'all' : 'domain'))
          }
          className={`text-left p-4 rounded-lg border transition-colors ${
            indicatorTypeFilter === 'domain'
              ? 'bg-nexus-green/10 border-nexus-green/45'
              : 'bg-nexus-card border-nexus-border hover:border-nexus-green/35'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase text-nexus-muted">
              Domain Indicators
            </span>
            <Globe className="w-4 h-4 text-nexus-medium" />
          </div>
          <p className="text-2xl font-bold font-mono text-nexus-text mt-1.5">
            {indicatorCounts.domain}
          </p>
          <p className="text-[11px] text-nexus-muted mt-0.5">
            Click to filter phishing &amp; C2 domains
          </p>
        </button>

        <button
          type="button"
          onClick={() =>
            setIndicatorTypeFilter((prev) => (prev === 'hash' ? 'all' : 'hash'))
          }
          className={`text-left p-4 rounded-lg border transition-colors ${
            indicatorTypeFilter === 'hash'
              ? 'bg-nexus-green/10 border-nexus-green/45'
              : 'bg-nexus-card border-nexus-border hover:border-nexus-green/35'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase text-nexus-muted">
              File Hash Indicators
            </span>
            <Hash className="w-4 h-4 text-nexus-high" />
          </div>
          <p className="text-2xl font-bold font-mono text-nexus-text mt-1.5">
            {indicatorCounts.hash}
          </p>
          <p className="text-[11px] text-nexus-muted mt-0.5">
            Click to filter SHA-256 artifacts
          </p>
        </button>
      </div>

      {/* Filter Bar */}
      <Card>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-nexus-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search threat ID, title, IoC, asset, MITRE..."
              aria-label="Search threat intelligence"
              className="w-full pl-9 pr-3 py-2 text-xs rounded-md bg-nexus-secondary border border-nexus-border text-nexus-text placeholder:text-nexus-muted focus:outline-none focus:border-nexus-green"
            />
          </div>

          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value as Severity | 'all')}
            aria-label="Filter by severity"
            className="px-3 py-2 text-xs rounded-md bg-nexus-secondary border border-nexus-border text-nexus-text focus:outline-none focus:border-nexus-green"
          >
            <option value="all">All Severities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as ThreatCategory | 'all')
            }
            aria-label="Filter by category"
            className="px-3 py-2 text-xs rounded-md bg-nexus-secondary border border-nexus-border text-nexus-text focus:outline-none focus:border-nexus-green"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as InvestigationStatus | 'all')
            }
            aria-label="Filter by investigation status"
            className="px-3 py-2 text-xs rounded-md bg-nexus-secondary border border-nexus-border text-nexus-text focus:outline-none focus:border-nexus-green"
          >
            <option value="all">All Statuses</option>
            <option value="open">Open</option>
            <option value="investigating">Investigating</option>
            <option value="contained">Contained</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>

        {(query ||
          severityFilter !== 'all' ||
          categoryFilter !== 'all' ||
          indicatorTypeFilter !== 'all' ||
          statusFilter !== 'all') && (
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-nexus-border text-xs">
            <span className="text-nexus-muted flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-nexus-green" />
              Showing {filteredThreats.length} of {threats.length} threat records
            </span>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSeverityFilter('all');
                setCategoryFilter('all');
                setIndicatorTypeFilter('all');
                setStatusFilter('all');
              }}
              className="text-nexus-green hover:underline"
            >
              Reset all filters
            </button>
          </div>
        )}
      </Card>

      {/* Threat Feed Table */}
      <Card title="Active Threat Intelligence Feed" subtitle="Select any record to open investigation details">
        {filteredThreats.length === 0 ? (
          <EmptyState
            title="No Threat Records Match Filters"
            description="Try broadening your search terms or clearing active severity and status filters."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-nexus-border text-[11px] font-mono uppercase tracking-wider text-nexus-muted">
                  <th className="py-2.5 pr-3">ID</th>
                  <th className="py-2.5 px-3">Title &amp; Category</th>
                  <th className="py-2.5 px-3">Severity</th>
                  <th className="py-2.5 px-3">Indicator (IoC)</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 pl-3 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-nexus-border/70 text-xs">
                {filteredThreats.map((t) => {
                  const isSelected = selectedThreat?.id === t.id;
                  return (
                    <tr
                      key={t.id}
                      onClick={() => setSelectedId(t.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedId(t.id);
                        }
                      }}
                      tabIndex={0}
                      className={`cursor-pointer transition-colors focus:outline-none ${
                        isSelected
                          ? 'bg-nexus-green/10'
                          : 'hover:bg-nexus-secondary/70'
                      }`}
                    >
                      <td className="py-3 pr-3 font-mono text-nexus-green whitespace-nowrap">
                        {t.id}
                      </td>
                      <td className="py-3 px-3 min-w-[240px]">
                        <div className="font-semibold text-nexus-text">{t.title}</div>
                        <div className="text-[11px] text-nexus-muted mt-0.5">
                          {t.category} · {t.mitreTechniqueId}
                        </div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <SeverityBadge severity={t.severity} />
                      </td>
                      <td className="py-3 px-3 font-mono whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-nexus-bg border border-nexus-border max-w-[220px]">
                          {INDICATOR_ICON[t.indicator.type]}
                          <span className="truncate text-nexus-text">
                            {t.indicator.value}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <StatusBadge status={t.status} />
                      </td>
                      <td className="py-3 pl-3 text-right font-mono text-nexus-muted whitespace-nowrap">
                        {new Date(t.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Slide-over Investigation Side Panel */}
      {selectedThreat && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Threat investigation ${selectedThreat.id}`}
          onClick={closePanel}
        >
          <div
            className="w-full max-w-xl h-full bg-nexus-card border-l border-nexus-border shadow-nexus-panel flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-nexus-border bg-nexus-sidebar">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-nexus-green shrink-0" />
                  <span className="text-xs font-mono text-nexus-green">
                    {selectedThreat.id}
                  </span>
                  <SeverityBadge severity={selectedThreat.severity} />
                </div>
                <h2 className="text-base font-bold text-nexus-text mt-1">
                  {selectedThreat.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={closePanel}
                aria-label="Close investigation panel"
                className="p-1.5 rounded-md text-nexus-muted hover:text-nexus-text hover:bg-nexus-secondary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              <div>
                <h3 className="text-[11px] font-mono uppercase tracking-wider text-nexus-muted mb-1.5">
                  Threat Narrative
                </h3>
                <p className="text-xs text-nexus-text leading-relaxed p-3.5 rounded-lg bg-nexus-secondary border border-nexus-border">
                  {selectedThreat.description}
                </p>
              </div>

              {/* Indicator Box */}
              <div className="p-4 rounded-lg bg-nexus-bg border border-nexus-border space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-nexus-muted">
                    Primary Indicator ({selectedThreat.indicator.type.toUpperCase()})
                  </span>
                  <span className="text-xs font-mono text-nexus-green">
                    Confidence: {selectedThreat.indicator.confidence}%
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 p-2.5 rounded bg-nexus-secondary border border-nexus-border">
                  <code className="text-xs font-mono text-nexus-text break-all">
                    {selectedThreat.indicator.value}
                  </code>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyIndicator(
                        selectedThreat.indicator.value,
                        selectedThreat.id
                      )
                    }
                    className="p-1.5 rounded text-nexus-muted hover:text-nexus-green shrink-0"
                    aria-label="Copy indicator value"
                  >
                    {copiedId === selectedThreat.id ? (
                      <Check className="w-4 h-4 text-nexus-green" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedThreat.indicator.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 text-[10px] font-mono rounded bg-nexus-secondary border border-nexus-border text-nexus-muted"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
                {selectedThreat.indicator.type === 'ip' && (
                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        `/ip-intelligence?ip=${encodeURIComponent(
                          selectedThreat.indicator.value
                        )}`
                      )
                    }
                    className="w-full py-2 text-xs font-semibold rounded-md bg-nexus-green/12 border border-nexus-green/35 text-nexus-green hover:bg-nexus-green/20 transition-colors"
                  >
                    Investigate {selectedThreat.indicator.value} in IP Explorer
                  </button>
                )}
              </div>

              {/* Metadata Grid */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-nexus-secondary border border-nexus-border">
                  <span className="text-nexus-muted block">Target Asset</span>
                  <span className="font-mono text-nexus-text mt-0.5 block">
                    {selectedThreat.targetAsset}
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-nexus-secondary border border-nexus-border">
                  <span className="text-nexus-muted block">Origin Region</span>
                  <span className="text-nexus-text mt-0.5 block">
                    {selectedThreat.sourceCountry} ({selectedThreat.sourceCountryCode})
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-nexus-secondary border border-nexus-border">
                  <span className="text-nexus-muted block">MITRE ATT&amp;CK</span>
                  <span className="font-mono text-nexus-text mt-0.5 block">
                    {selectedThreat.mitreTechniqueId} · {selectedThreat.mitreTactic}
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-nexus-secondary border border-nexus-border">
                  <span className="text-nexus-muted block">Assigned Analyst</span>
                  <span className="text-nexus-text mt-0.5 block">
                    {selectedThreat.assignedAnalyst}
                  </span>
                </div>
              </div>

              {/* Investigation Status Workflow */}
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-nexus-muted mb-2">
                  Investigation Status
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    ['open', 'investigating', 'contained', 'resolved'] as const
                  ).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleStatusChange(selectedThreat.id, st)}
                      className={`py-2 px-2.5 text-xs font-medium capitalize rounded-md border transition-colors ${
                        selectedThreat.status === st
                          ? 'bg-nexus-green text-black border-nexus-green font-semibold'
                          : 'bg-nexus-secondary border-nexus-border text-nexus-muted hover:text-nexus-text'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Analyst Notes */}
              <div>
                <h3 className="text-[11px] font-mono uppercase tracking-wider text-nexus-muted mb-2">
                  Analyst Investigation Log
                </h3>
                <div className="space-y-2 mb-3">
                  {selectedThreat.analystNotes.length === 0 ? (
                    <p className="text-xs text-nexus-muted italic">
                      No analyst notes recorded yet.
                    </p>
                  ) : (
                    selectedThreat.analystNotes.map((note, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded bg-nexus-bg border border-nexus-border text-xs text-nexus-text font-mono"
                      >
                        {note}
                      </div>
                    ))
                  )}
                </div>

                <form onSubmit={handleAddNote} className="flex gap-2">
                  <input
                    type="text"
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="Append analyst finding or containment action..."
                    className="flex-1 px-3 py-2 text-xs rounded-md bg-nexus-secondary border border-nexus-border text-nexus-text placeholder:text-nexus-muted focus:outline-none focus:border-nexus-green"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md bg-nexus-green text-black hover:brightness-110"
                  >
                    <MessageSquarePlus className="w-3.5 h-3.5" />
                    Add
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
