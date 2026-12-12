import React from 'react';
import { AlertTriangle, Inbox, Loader2 } from 'lucide-react';

export const LoadingSpinner: React.FC<{ label?: string }> = ({
  label = 'Loading telemetry...',
}) => (
  <div className="flex flex-col items-center justify-center py-12 text-nexus-muted gap-2.5">
    <Loader2 className="w-6 h-6 text-nexus-green animate-spin" />
    <span className="text-xs font-mono tracking-wide">{label}</span>
  </div>
);

export const EmptyState: React.FC<{
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ title, description, action }) => (
  <div className="flex flex-col items-center justify-center text-center py-12 px-4 border border-dashed border-nexus-border rounded-lg bg-nexus-bg/50">
    <Inbox className="w-8 h-8 text-nexus-muted mb-3" />
    <h3 className="text-sm font-semibold text-nexus-text">{title}</h3>
    <p className="text-xs text-nexus-muted mt-1 max-w-sm">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const ErrorState: React.FC<{
  title?: string;
  message: string;
  onRetry?: () => void;
}> = ({ title = 'Telemetry Error', message, onRetry }) => (
  <div className="flex flex-col items-center justify-center text-center py-10 px-4 border border-nexus-critical/40 rounded-lg bg-nexus-critical/5">
    <AlertTriangle className="w-7 h-7 text-nexus-critical mb-2" />
    <h3 className="text-sm font-semibold text-nexus-text">{title}</h3>
    <p className="text-xs text-nexus-muted mt-1 max-w-md">{message}</p>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 px-3 py-1.5 text-xs font-medium rounded bg-nexus-secondary border border-nexus-border text-nexus-text hover:border-nexus-green transition-colors"
      >
        Retry Module
      </button>
    )}
  </div>
);
