import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  text: string;
  variant?: 'success' | 'error' | 'info';
}

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="no-print pointer-events-none fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-5 sm:right-5 z-[90] flex sm:w-full sm:max-w-sm flex-col gap-2"
    >
      {toasts.map((toast) => {
        const variant = toast.variant ?? 'info';
        const Icon = variant === 'success' ? CheckCircle2 : variant === 'error' ? AlertTriangle : Info;
        const accent = variant === 'success' ? 'text-[#34D399]' : variant === 'error' ? 'text-[#FF7D6E]' : 'text-[#B8F45A]';
        const borderAccent = variant === 'success' ? 'border-[#34D399]/30' : variant === 'error' ? 'border-[#FF7D6E]/35' : 'border-white/15';

        return (
          <div
            key={toast.id}
            role="status"
            className={`toast-enter pointer-events-auto flex items-center justify-between gap-2 rounded-xl border ${borderAccent} bg-[#111A2E]/95 backdrop-blur-xl pl-3.5 pr-1.5 py-2 text-xs font-medium text-[#F5F7FF] shadow-[0_20px_44px_-12px_rgba(0,0,0,0.8)]`}
          >
            <div className="flex items-center gap-2.5 min-w-0 py-1">
              <Icon className={`h-4 w-4 shrink-0 ${accent}`} />
              <span className="break-words">{toast.text}</span>
            </div>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => onDismiss(toast.id)}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#A5AEC3] hover:bg-white/[0.06] hover:text-[#F5F7FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F45A] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
