import { useEffect } from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Modal({ isOpen, onClose, title, children, maxWidth = 540 }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    if (isOpen) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          style={{
            position: 'fixed', inset: 0, background: 'var(--color-overlay)',
            zIndex: 'var(--z-modal)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: 'var(--spacing-md)'
          }}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-xl)',
              width: '100%', maxWidth, maxHeight: '90vh', overflowY: 'auto'
            }}
          >
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: 'var(--spacing-lg)', borderBottom: '1px solid var(--color-border)'
            }}>
              <h3 style={{ fontSize: 'var(--text-xl)' }}>{title}</h3>
              <button onClick={onClose} className="icon-btn" aria-label="Close modal">
                <X size={20} />
              </button>
            </div>
            <div style={{ padding: 'var(--spacing-lg)' }}>{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
