import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';
import { GlobalSearchModal } from '@/components/layout/GlobalSearchModal';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { ToastContainer } from '@/components/ui/ToastContainer';
import { useNexusStore } from '@/store/useNexusStore';

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const simulationRunning = useNexusStore((s) => s.simulationRunning);
  const intervalMs = useNexusStore((s) => s.preferences.simulationIntervalMs);
  const reducedMotion = useNexusStore((s) => s.preferences.reducedMotion);
  const tickSimulation = useNexusStore((s) => s.tickSimulation);

  // Single centralized simulation timer — prevents leaks & duplicate intervals
  useEffect(() => {
    if (!simulationRunning) return undefined;
    const id = window.setInterval(() => {
      tickSimulation();
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [simulationRunning, intervalMs, tickSimulation]);

  return (
    <div className="min-h-screen flex bg-nexus-bg text-nexus-text">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar />
        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1600px] w-full mx-auto">
          <ErrorBoundary key={location.pathname}>
            {reducedMotion ? (
              <div>{children}</div>
            ) : (
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
              >
                {children}
              </motion.div>
            )}
          </ErrorBoundary>
        </main>
      </div>
      <GlobalSearchModal />
      <ToastContainer />
    </div>
  );
};
