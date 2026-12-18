import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useUIStore } from '@/store/ui.store';

const TOAST_STYLES = {
  success: {
    icon: CheckCircle2,
    iconColor: 'text-emerald-400',
    iconBg: 'bg-emerald-500/15 ring-1 ring-emerald-500/30',
    border: 'border-emerald-500/35',
    bar: 'bg-emerald-400',
    label: 'Confirmed',
  },
  error: {
    icon: AlertCircle,
    iconColor: 'text-rose-400',
    iconBg: 'bg-rose-500/15 ring-1 ring-rose-500/30',
    border: 'border-rose-500/35',
    bar: 'bg-rose-400',
    label: 'Notice',
  },
  info: {
    icon: Info,
    iconColor: 'text-form-copper',
    iconBg: 'bg-form-copper/15 ring-1 ring-form-copper/35',
    border: 'border-form-copper/35',
    bar: 'bg-form-copper',
    label: 'Update',
  },
};

export const Toast = () => {
  const { toasts, removeToast } = useUIStore();

  return (
    <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[100] flex flex-col items-center gap-2.5 max-w-sm w-[calc(100%-2rem)] pointer-events-none">
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => {
          const style = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
          const IconComponent = style.icon;

          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: -24, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -14, scale: 0.92 }}
              transition={{ type: 'spring', stiffness: 420, damping: 28 }}
              className={`pointer-events-auto relative w-full overflow-hidden rounded-xl bg-[#121215]/95 backdrop-blur-md text-white shadow-2xl border ${style.border}`}
            >
              <div className="flex items-center gap-3 px-4 py-3.5">
                <motion.div
                  initial={{ scale: 0.6, rotate: -15 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 20, delay: 0.05 }}
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${style.iconBg}`}
                >
                  <IconComponent className={`w-4 h-4 ${style.iconColor}`} />
                </motion.div>

                <div className="flex-1 min-w-0">
                  <p className="font-mono text-[9px] uppercase tracking-widest text-white/55 mb-0.5">
                    {toast.title || style.label}
                  </p>
                  <p className="text-xs font-medium text-white/95 leading-snug">
                    {toast.message}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => removeToast(toast.id)}
                  className="p-1 rounded-full text-white/50 hover:text-white hover:bg-white/10 transition-colors shrink-0"
                  aria-label="Dismiss notification"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Smooth auto-dismiss progress bar */}
              <motion.div
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: 4, ease: 'linear' }}
                style={{ transformOrigin: 'left' }}
                className={`h-0.5 w-full ${style.bar} opacity-85`}
              />
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
