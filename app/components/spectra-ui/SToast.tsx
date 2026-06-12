// app/components/spectra-ui/SToast.tsx
import React from 'react';
import { create } from 'zustand';
import { motion, AnimatePresence } from 'framer-motion';

export interface ToastItem {
  id: string;
  title: string;
  message: string;
  variant: 'info' | 'success' | 'warning' | 'error';
  duration?: number;
}

interface ToastStore {
  toasts: ToastItem[];
  addToast: (toast: Omit<ToastItem, 'id'>) => void;
  removeToast: (id: string) => void;
}

export const useToast = create<ToastStore>((set) => ({
  toasts: [],
  addToast: (toast) => {
    const id = Math.random().toString(36).substring(7);
    const duration = toast.duration || 4000;
    set((state) => ({ toasts: [...state.toasts, { ...toast, id, duration }] }));
    
    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
    }, duration);
  },
  removeToast: (id) => {
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
  }
}));

export const SToastContainer: React.FC = () => {
  const toasts = useToast((state) => state.toasts);
  const removeToast = useToast((state) => state.removeToast);

  return (
    <div className="sp-toast-container">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            className="sp-toast"
            data-variant={toast.variant}
            initial={{ opacity: 0, x: 50, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, y: 15, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            layout
          >
            {/* Icon representation */}
            <div style={{ fontSize: '16px' }}>
              {toast.variant === 'success' && '✓'}
              {toast.variant === 'error' && '✕'}
              {toast.variant === 'warning' && '⚠'}
              {toast.variant === 'info' && 'ℹ'}
            </div>

            <div className="sp-toast-content">
              <span className="sp-toast-title">{toast.title}</span>
              <span className="sp-toast-msg">{toast.message}</span>
            </div>

            <span
              className="sp-toast-close"
              onClick={() => removeToast(toast.id)}
            >
              ✕
            </span>

            {/* Auto dismiss shrink bar */}
            <motion.div
              className="sp-toast-progress"
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: (toast.duration || 4000) / 1000, ease: 'linear' }}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
