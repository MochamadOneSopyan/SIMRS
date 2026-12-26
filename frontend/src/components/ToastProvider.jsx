import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Check } from 'lucide-react';
import { ToastContext } from '../lib/toast';

export default function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);

  const show = useCallback((text, type = 'ok') => {
    clearTimeout(timer.current);
    setToast({ text, type, id: Date.now() });
    timer.current = setTimeout(() => setToast(null), type === 'error' ? 7000 : 4000);
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div role="status" className="fixed inset-x-4 bottom-5 z-50 flex justify-center pointer-events-none">
        <AnimatePresence mode="wait">
          {toast && (
            <motion.p
              key={toast.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className={`flex items-center gap-3 px-5 py-3.5 rounded-full text-[15px] font-semibold ${
                toast.type === 'error' ? 'bg-orange text-[#1A0B00]' : 'bg-ice text-root'
              }`}
            >
              {toast.type === 'error' ? <AlertTriangle className="size-4 shrink-0" /> : <Check className="size-4 shrink-0" />}
              {toast.text}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
