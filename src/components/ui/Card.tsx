import React from 'react';
import { useNexusStore } from '@/store/useNexusStore';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  highlight?: boolean;
  title?: string;
  subtitle?: string;
  headerAction?: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  highlight = false,
  title,
  subtitle,
  headerAction,
}) => {
  const accentGlow = useNexusStore((s) => s.preferences.accentGlow);
  const compact = useNexusStore((s) => s.preferences.compactDensity);

  return (
    <section
      className={`bg-nexus-card border rounded-lg transition-colors ${
        highlight && accentGlow
          ? 'border-nexus-green/40 shadow-nexus-glow-sm'
          : 'border-nexus-border'
      } ${className}`}
    >
      {(title || headerAction) && (
        <div
          className={`flex flex-wrap items-center justify-between gap-2 border-b border-nexus-border ${
            compact ? 'px-4 py-2.5' : 'px-5 py-3.5'
          }`}
        >
          <div className="min-w-0">
            {title && (
              <h2 className="text-sm font-semibold text-nexus-text tracking-tight truncate">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="text-xs text-nexus-muted mt-0.5 truncate">{subtitle}</p>
            )}
          </div>
          {headerAction && <div className="flex items-center gap-2">{headerAction}</div>}
        </div>
      )}
      <div className={compact ? 'p-4' : 'p-5'}>{children}</div>
    </section>
  );
};
