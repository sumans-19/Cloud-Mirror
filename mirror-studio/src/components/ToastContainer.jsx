import { motion, AnimatePresence } from 'framer-motion';

/**
 * ToastContainer — Floating notifications with Tailwind.
 */
export default function ToastContainer({ toasts, onDismiss }) {
  return (
    <div className="fixed bottom-10 right-4 z-[9999] flex flex-col-reverse gap-2 pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, x: 40, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.95 }}
            transition={{ duration: 0.25 }}
            onClick={() => onDismiss(toast.id)}
            className={`pointer-events-auto flex items-center gap-2 px-4 py-2.5 rounded text-xs font-medium
                        max-w-[360px] backdrop-blur-lg cursor-pointer shadow-[0_4px_20px_rgba(0,0,0,0.5)]
                        border transition-transform hover:scale-[1.02]
                        ${toast.type === 'success' ? 'bg-[rgba(46,160,67,0.15)] border-vsc-success text-vsc-success' : ''}
                        ${toast.type === 'error' ? 'bg-[rgba(244,135,113,0.15)] border-vsc-error text-vsc-error' : ''}
                        ${toast.type === 'info' ? 'bg-[rgba(0,122,204,0.15)] border-vsc-accent text-vsc-info' : ''}
                        ${toast.type === 'warning' ? 'bg-[rgba(204,155,64,0.15)] border-vsc-warning text-vsc-warning' : ''}`}
          >
            <span className="text-sm">
              {toast.type === 'success' && '✓'}
              {toast.type === 'error' && '✗'}
              {toast.type === 'info' && 'ℹ'}
              {toast.type === 'warning' && '⚠'}
            </span>
            <span>{toast.message}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
