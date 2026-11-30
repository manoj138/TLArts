import { createPortal } from 'react-dom';
import {
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Info,
  Loader2,
  X
} from 'lucide-react';

const VARIANT_STYLES = {
  success: {
    border: 'border-emerald-500/45',
    iconBg: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    bar: 'bg-emerald-400',
    Icon: CheckCircle2
  },
  error: {
    border: 'border-rose-500/45',
    iconBg: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
    bar: 'bg-rose-400',
    Icon: AlertCircle
  },
  warning: {
    border: 'border-amber-500/45',
    iconBg: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    bar: 'bg-amber-400',
    Icon: AlertTriangle
  },
  info: {
    border: 'border-[#c5a059]/45',
    iconBg: 'bg-[#c5a059]/15 text-[#e8c985] border-[#c5a059]/30',
    bar: 'bg-gradient-to-r from-[#e8c985] to-[#c5a059]',
    Icon: Info
  },
  loading: {
    border: 'border-[#c5a059]/50',
    iconBg: 'bg-[#c5a059]/15 text-[#e8c985] border-[#c5a059]/30',
    bar: 'bg-[#c5a059]',
    Icon: Loader2
  }
};

function ToastItem({ toast, onDismiss }) {
  const style = VARIANT_STYLES[toast.type] || VARIANT_STYLES.info;
  const { Icon } = style;
  const isLoading = toast.type === 'loading';

  return (
    <div
      role={toast.type === 'error' ? 'alert' : 'status'}
      className={`pointer-events-auto relative overflow-hidden bg-[#101018]/95 backdrop-blur-xl border ${style.border} rounded-2xl p-3.5 sm:p-4 shadow-2xl shadow-black/80 flex items-start gap-3 animate-in slide-in-from-top-3 fade-in duration-200`}
    >
      <div
        className={`w-9 h-9 rounded-xl border ${style.iconBg} flex items-center justify-center shrink-0 mt-0.5`}
      >
        <Icon size={17} className={isLoading ? 'animate-spin' : ''} />
      </div>

      <div className="min-w-0 flex-1 text-left">
        <p className="font-['Space_Grotesk',monospace] text-xs sm:text-[13px] font-semibold text-white leading-snug">
          {toast.title}
        </p>
        {toast.message && (
          <p className="text-[11px] sm:text-xs text-slate-300 mt-0.5 leading-relaxed break-words">
            {toast.message}
          </p>
        )}
      </div>

      {!isLoading && (
        <button
          type="button"
          onClick={() => onDismiss(toast.id)}
          className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          aria-label="Dismiss notification"
        >
          <X size={15} />
        </button>
      )}
    </div>
  );
}

/**
 * Portal-rendered global toast stack sitting above Navbar and Modals.
 */
export default function ToastViewport({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) return null;

  return createPortal(
    <div
      aria-live="polite"
      className="fixed top-3 left-3 right-3 sm:left-auto sm:top-5 sm:right-5 sm:w-96 z-[120] flex flex-col gap-2.5 pointer-events-none"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>,
    document.body
  );
}
