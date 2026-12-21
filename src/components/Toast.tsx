import React from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { ToastMessage, ToastTone } from '../types/game';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: number) => void;
}

const TONE_STYLES: Record<ToastTone, { border: string; icon: React.ReactNode }> = {
  info: {
    border: 'border-[#3aa6ff]/60 bg-[#05142d]/95 text-[#dbeeff]',
    icon: <Info className="h-4 w-4 shrink-0 text-[#60beff]" aria-hidden="true" />,
  },
  success: {
    border: 'border-[#f2c85b]/70 bg-[#171204]/95 text-[#fff1be]',
    icon: <CheckCircle2 className="h-4 w-4 shrink-0 text-[#ffd966]" aria-hidden="true" />,
  },
  warning: {
    border: 'border-[#f59e0b]/70 bg-[#1b1204]/95 text-[#fde68a]',
    icon: <AlertTriangle className="h-4 w-4 shrink-0 text-[#fbbf24]" aria-hidden="true" />,
  },
  error: {
    border: 'border-[#ff6842]/75 bg-[#1e0a09]/95 text-[#ffd2c6]',
    icon: <XCircle className="h-4 w-4 shrink-0 text-[#ff7e5c]" aria-hidden="true" />,
  },
};

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed left-1/2 top-4 z-[60] flex w-[calc(100%-24px)] max-w-[420px] -translate-x-1/2 flex-col gap-2"
      aria-live="polite"
      aria-atomic="true"
    >
      {toasts.map((toast) => {
        const style = TONE_STYLES[toast.tone];
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto anim-toast-enter flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 shadow-[0_14px_30px_rgba(0,0,0,0.75)] backdrop-blur-md ${style.border}`}
          >
            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium leading-snug">
              {style.icon}
              <span>{toast.text}</span>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Tutup notifikasi"
              className="shrink-0 rounded p-0.5 opacity-70 transition-opacity hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
