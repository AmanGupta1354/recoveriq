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
          const style = isSuccess
            ? 'border-teal-300 bg-white text-stone-900'
            : isWarning
            ? 'border-amber-300 bg-amber-50 text-stone-900'
            : 'border-stone-300 bg-white text-stone-900';

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className={`pointer-events-auto flex items-center gap-3 rounded-2xl border px-4 py-3 shadow-xl ${style}`}
              role="status"
            >
              <Icon
                className={`h-5 w-5 shrink-0 ${
                  isSuccess ? 'text-teal-700' : isWarning ? 'text-amber-700' : 'text-stone-700'
                }`}
                aria-hidden="true"
              />
              <p className="flex-1 text-sm font-medium text-stone-900">{toast.message}</p>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                aria-label="Dismiss notification"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-stone-500 hover:bg-stone-100"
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
