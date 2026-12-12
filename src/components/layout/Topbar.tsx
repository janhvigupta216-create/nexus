import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronRight,
  Menu,
  Pause,
  Play,
  Search,
  Settings,
  Terminal,
  User,
} from 'lucide-react';
import { NAV_ITEMS } from '@/config/navigation';
import { useNexusStore } from '@/store/useNexusStore';
import { SeverityBadge } from '@/components/ui/Badge';

export const Topbar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const setMobileMenuOpen = useNexusStore((s) => s.setMobileMenuOpen);
  const setGlobalSearchOpen = useNexusStore((s) => s.setGlobalSearchOpen);
  const simulationRunning = useNexusStore((s) => s.simulationRunning);
  const toggleSimulation = useNexusStore((s) => s.toggleSimulation);
  const notifications = useNexusStore((s) => s.notifications);
  const markNotificationRead = useNexusStore((s) => s.markNotificationRead);
  const markAllNotificationsRead = useNexusStore((s) => s.markAllNotificationsRead);
  const preferences = useNexusStore((s) => s.preferences);
  const pushToast = useNexusStore((s) => s.pushToast);

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const currentNav =
    NAV_ITEMS.find((item) => item.path === location.pathname) ?? NAV_ITEMS[0];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setGlobalSearchOpen(true);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [setGlobalSearchOpen]);

  const handleToggleSim = () => {
    toggleSimulation();
    pushToast({
      title: simulationRunning ? 'Simulation Paused' : 'Simulation Resumed',
      description: simulationRunning
        ? 'Automated event & network telemetry paused.'
        : 'Live client-side SOC telemetry resumed.',
      variant: 'info',
    });
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-nexus-sidebar/90 backdrop-blur-md border-b border-nexus-border px-4 sm:px-6 flex items-center justify-between gap-3">
      {/* Left: Mobile menu + Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open navigation menu"
          className="md:hidden p-2 rounded-md text-nexus-muted hover:text-nexus-text hover:bg-nexus-secondary border border-nexus-border"
        >
          <Menu className="w-4 h-4" />
        </button>

        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs sm:text-sm min-w-0"
        >
          <Link
            to="/"
            className="text-nexus-muted hover:text-nexus-green font-mono tracking-wide shrink-0"
          >
            NEXUS
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-nexus-muted shrink-0" />
          <span className="hidden sm:inline text-nexus-muted shrink-0">
            {currentNav.section}
          </span>
          <ChevronRight className="hidden sm:inline w-3.5 h-3.5 text-nexus-muted shrink-0" />
          <span className="font-semibold text-nexus-text truncate">
            {currentNav.label}
          </span>
        </nav>
      </div>

      {/* Right: Search, Sim Toggle, Notifications, Profile */}
      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {/* Global Search Trigger */}
        <button
          type="button"
          onClick={() => setGlobalSearchOpen(true)}
          className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-md bg-nexus-card border border-nexus-border hover:border-nexus-green/50 text-xs text-nexus-muted hover:text-nexus-text transition-colors"
          aria-label="Open global search"
        >
          <Search className="w-3.5 h-3.5 text-nexus-green" />
          <span className="hidden md:inline">Search threats, IPs, CVEs...</span>
          <kbd className="hidden lg:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-nexus-secondary border border-nexus-border rounded text-nexus-muted">
            Ctrl K
          </kbd>
        </button>

        {/* Simulation Play/Pause */}
        <button
          type="button"
          onClick={handleToggleSim}
          aria-label={simulationRunning ? 'Pause simulation' : 'Resume simulation'}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-medium transition-colors ${
            simulationRunning
              ? 'bg-nexus-green/10 border-nexus-green/35 text-nexus-green hover:bg-nexus-green/15'
              : 'bg-nexus-card border-nexus-border text-nexus-muted hover:text-nexus-text'
          }`}
        >
          {simulationRunning ? (
            <>
              <Pause className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Live</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Paused</span>
            </>
          )}
        </button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((v) => !v)}
            aria-label="Toggle notifications panel"
            className="relative p-2 rounded-md bg-nexus-card border border-nexus-border hover:border-nexus-green/40 text-nexus-muted hover:text-nexus-text transition-colors"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-nexus-green text-black text-[10px] font-bold flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-lg bg-nexus-card border border-nexus-border shadow-nexus-panel overflow-hidden z-50">
              <div className="flex items-center justify-between px-4 py-3 border-b border-nexus-border bg-nexus-sidebar">
                <span className="text-xs font-semibold text-nexus-text">
                  SOC Alert Feed ({unreadCount} unread)
                </span>
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  className="text-[11px] text-nexus-green hover:underline"
                >
                  Mark all read
                </button>
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-nexus-border">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-nexus-muted">
                    No alerts in feed.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        markNotificationRead(n.id);
                        setNotifOpen(false);
                        if (n.route) navigate(n.route);
                      }}
                      className={`w-full text-left px-4 py-3 hover:bg-nexus-secondary/70 transition-colors ${
                        !n.read ? 'bg-nexus-green/[0.03]' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <SeverityBadge severity={n.severity} />
                        <span className="text-[10px] font-mono text-nexus-muted">
                          {n.timestamp}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-nexus-text mt-1.5">
                        {n.title}
                      </p>
                      <p className="text-[11px] text-nexus-muted mt-0.5 line-clamp-2">
                        {n.message}
                      </p>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Menu */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => setProfileOpen((v) => !v)}
            aria-label="Open analyst profile menu"
            className="flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-md bg-nexus-card border border-nexus-border hover:border-nexus-green/40 transition-colors"
          >
            <div className="w-6 h-6 rounded bg-nexus-green/15 border border-nexus-green/40 flex items-center justify-center text-nexus-green">
              <User className="w-3.5 h-3.5" />
            </div>
            <span className="hidden md:inline text-xs font-medium text-nexus-text max-w-[120px] truncate">
              {preferences.displayName}
            </span>
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-60 rounded-lg bg-nexus-card border border-nexus-border shadow-nexus-panel overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-nexus-border bg-nexus-sidebar">
                <p className="text-xs font-semibold text-nexus-text truncate">
                  {preferences.displayName}
                </p>
                <p className="text-[11px] text-nexus-muted truncate mt-0.5">
                  {preferences.roleTitle}
                </p>
              </div>
              <div className="p-1.5 space-y-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate('/terminal');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-nexus-text hover:bg-nexus-secondary rounded"
                >
                  <Terminal className="w-3.5 h-3.5 text-nexus-green" />
                  SOC Terminal Console
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate('/settings');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-nexus-text hover:bg-nexus-secondary rounded"
                >
                  <Settings className="w-3.5 h-3.5 text-nexus-green" />
                  Preferences & Data Controls
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
