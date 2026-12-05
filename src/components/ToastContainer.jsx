import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useRecoverStore } from '../store/useRecoverStore';

export function ToastContainer() {
  const toasts = useRecoverStore((s) => s.toasts);
  const removeToast = useRecoverStore((s) => s.removeToast);

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed bottom-20 right-4 z-50 flex w-full max-w-sm flex-col gap-2 sm:bottom-5"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const isSuccess = toast.type === 'success';
          const isWarning = toast.type === 'warning';
          const Icon = isSuccess ? CheckCircle2 : isWarning ? AlertTriangle : Info;
          const border = isSuccess
            ? 'border-teal-400/50 bg-slate-900/95 text-teal-100'
            : isWarning
            ? 'border-amber-400/50 bg-slate-900/95 text-amber-100'
            : 'border-white/25 bg-slate-900/95 text-slate-100';

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className={`pointer-events-auto flex items-center gap-3 rounded-2xl border px-4 py-3 shadow-2xl backdrop-blur-xl ${border}`}
              role="status"
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <p className="flex-1 text-sm font-medium text-white">{toast.message}</p>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                aria-label="Dismiss notification"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-200 hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
