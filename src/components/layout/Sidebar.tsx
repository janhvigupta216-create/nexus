import React from 'react';
import { NavLink } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Shield, X } from 'lucide-react';
import { NAV_ITEMS } from '@/config/navigation';
import { useNexusStore } from '@/store/useNexusStore';

export const Sidebar: React.FC = () => {
  const collapsed = useNexusStore((s) => s.sidebarCollapsed);
  const setCollapsed = useNexusStore((s) => s.setSidebarCollapsed);
  const mobileMenuOpen = useNexusStore((s) => s.mobileMenuOpen);
  const setMobileMenuOpen = useNexusStore((s) => s.setMobileMenuOpen);
  const simulationRunning = useNexusStore((s) => s.simulationRunning);

  const sections = Array.from(new Set(NAV_ITEMS.map((item) => item.section)));

  const renderNavContent = (isMobile: boolean) => {
    const isCollapsed = isMobile ? false : collapsed;

    return (
      <div className="flex flex-col h-full bg-nexus-sidebar border-r border-nexus-border select-none">
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-nexus-border shrink-0">
          <NavLink
            to="/"
            onClick={() => isMobile && setMobileMenuOpen(false)}
            className="flex items-center gap-2.5 min-w-0"
          >
            <div className="w-8 h-8 rounded-md bg-nexus-secondary border border-nexus-green/40 flex items-center justify-center shrink-0">
              <Shield className="w-4 h-4 text-nexus-green" />
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <div className="text-sm font-bold tracking-widest text-nexus-text">
                  NEXUS
                </div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-nexus-green/80 truncate">
                  Cyber Command
                </div>
              </div>
            )}
          </NavLink>

          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="p-1.5 rounded text-nexus-muted hover:text-nexus-text hover:bg-nexus-secondary"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCollapsed(!collapsed)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="p-1.5 rounded text-nexus-muted hover:text-nexus-text hover:bg-nexus-secondary transition-colors"
            >
              {collapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav
          aria-label="Primary SOC Navigation"
          className="flex-1 overflow-y-auto py-4 px-2.5 space-y-5"
        >
          {sections.map((section) => (
            <div key={section}>
              {!isCollapsed && (
                <div className="px-2.5 mb-1.5 text-[10px] font-mono font-semibold uppercase tracking-widest text-nexus-muted/75">
                  {section}
                </div>
              )}
              <div className="space-y-1">
                {NAV_ITEMS.filter((item) => item.section === section).map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.id}
                      to={item.path}
                      end={item.path === '/'}
                      onClick={() => isMobile && setMobileMenuOpen(false)}
                      title={isCollapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        `group flex items-center gap-3 px-2.5 py-2 rounded-md text-sm font-medium transition-all ${
                          isActive
                            ? 'bg-nexus-green/12 text-nexus-green border border-nexus-green/30'
                            : 'text-nexus-muted hover:text-nexus-text hover:bg-nexus-secondary border border-transparent'
                        } ${isCollapsed ? 'justify-center' : ''}`
                      }
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      {!isCollapsed && <span className="truncate">{item.label}</span>}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom Status Footer */}
        <div className="p-3 border-t border-nexus-border shrink-0">
          {isCollapsed ? (
            <div
              title={simulationRunning ? 'Simulation Active' : 'Simulation Paused'}
              className="flex justify-center"
            >
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  simulationRunning ? 'bg-nexus-green animate-pulse' : 'bg-nexus-muted'
                }`}
              />
            </div>
          ) : (
            <div className="p-2.5 rounded-md bg-nexus-card border border-nexus-border">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-nexus-muted">ENGINE</span>
                <span
                  className={
                    simulationRunning ? 'text-nexus-green' : 'text-nexus-muted'
                  }
                >
                  {simulationRunning ? 'ACTIVE' : 'PAUSED'}
                </span>
              </div>
              <div className="text-[10px] text-nexus-muted/80 mt-1">
                Local client-side telemetry simulation
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop / Tablet Sidebar */}
      <aside
        className={`hidden md:block shrink-0 transition-all duration-200 ${
          collapsed ? 'w-[68px]' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">{renderNavContent(false)}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full">
            {renderNavContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};
