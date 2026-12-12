import React, { useEffect } from 'react';
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from 'lucide-react';
import { useNexusStore } from '@/store/useNexusStore';
import { ToastMessage } from '@/types/nexus';

const TOAST_ICONS: Record<ToastMessage['variant'], React.ReactNode> = {
  success: <CheckCircle2 className="w-4 h-4 text-nexus-green shrink-0" />,
  info: <Info className="w-4 h-4 text-nexus-low shrink-0" />,
  warning: <AlertTriangle className="w-4 h-4 text-nexus-high shrink-0" />,
  error: <XCircle className="w-4 h-4 text-nexus-critical shrink-0" />,
};

const ToastItem: React.FC<{ toast: ToastMessage }> = ({ toast }) => {
  const dismissToast = useNexusStore((s) => s.dismissToast);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      dismissToast(toast.id);
    }, 3600);
    return () => window.clearTimeout(timer);
  }, [toast.id, dismissToast]);

  return (
    <div
      role="status"
      className="flex items-start gap-2.5 w-80 max-w-[calc(100vw-2rem)] p-3 rounded-lg bg-nexus-card border border-nexus-border shadow-nexus-panel"
    >
      <div className="mt-0.5">{TOAST_ICONS[toast.variant]}</div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-nexus-text">{toast.title}</p>
        {toast.description && (
          <p className="text-[11px] text-nexus-muted mt-0.5">{toast.description}</p>
        )}
      </div>
      <button
        type="button"
        onClick={() => dismissToast(toast.id)}
        aria-label="Dismiss notification"
        className="text-nexus-muted hover:text-nexus-text p-0.5"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

export const ToastContainer: React.FC = () => {
  const toasts = useNexusStore((s) => s.toasts);
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  );
};
