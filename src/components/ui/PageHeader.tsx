import React from 'react';
import { Radio } from 'lucide-react';
import { useNexusStore } from '@/store/useNexusStore';

interface PageHeaderProps {
  title: string;
  description: string;
  badge?: string;
  actions?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  badge,
  actions,
}) => {
  const simulationRunning = useNexusStore((s) => s.simulationRunning);
  const lastUpdated = useNexusStore((s) => s.lastUpdated);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-5 border-b border-nexus-border mb-6">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-nexus-text">
            {title}
          </h1>
          {badge && (
            <span className="px-2 py-0.5 text-[11px] font-mono uppercase tracking-wider rounded bg-nexus-secondary border border-nexus-border text-nexus-green">
              {badge}
            </span>
          )}
          <span
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-mono rounded border ${
              simulationRunning
                ? 'bg-nexus-green/10 border-nexus-green/30 text-nexus-green'
                : 'bg-nexus-secondary border-nexus-border text-nexus-muted'
            }`}
          >
            <Radio className={`w-3 h-3 ${simulationRunning ? 'animate-pulse' : ''}`} />
            {simulationRunning ? 'SIMULATION LIVE' : 'SIMULATION PAUSED'}
          </span>
        </div>
        <p className="text-sm text-nexus-muted mt-1">{description}</p>
        <p className="text-[11px] font-mono text-nexus-muted/80 mt-1">
          Local Telemetry Sync: {new Date(lastUpdated).toLocaleTimeString()}
        </p>
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>
      )}
    </div>
  );
};
