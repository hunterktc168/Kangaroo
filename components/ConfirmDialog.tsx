'use client';

import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  destructive?: boolean;
  pending?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  destructive = false,
  pending = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const cancelRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    cancelRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !pending) {
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, pending, onCancel]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
          aria-describedby="confirm-dialog-desc"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
          onClick={() => {
            if (!pending) onCancel();
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 6 }}
            transition={{ duration: 0.16 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md border border-[var(--line)] bg-[var(--surface-elevated)] p-6 text-[var(--text)] shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center border ${
                    destructive
                      ? 'border-red-500/40 bg-red-500/10 text-red-500'
                      : 'border-[var(--accent)]/40 bg-[var(--accent)]/10 text-[var(--accent)]'
                  }`}
                >
                  <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2
                  id="confirm-dialog-title"
                  className="text-lg font-bold tracking-tight"
                >
                  {title}
                </h2>
              </div>

              <button
                type="button"
                onClick={onCancel}
                disabled={pending}
                aria-label="Close confirmation dialog"
                className="inline-flex min-h-10 min-w-10 items-center justify-center text-[var(--muted)] hover:text-[var(--text)] disabled:opacity-50"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p
              id="confirm-dialog-desc"
              className="mt-4 text-sm leading-relaxed text-[var(--muted)]"
            >
              {description}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
              <button
                ref={cancelRef}
                type="button"
                onClick={onCancel}
                disabled={pending}
                className="min-h-11 border border-[var(--line)] bg-[var(--bg)] px-4 text-xs font-semibold text-[var(--text)] hover:border-[var(--accent)] disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={pending}
                className={`min-h-11 px-5 text-xs font-bold transition-colors disabled:opacity-60 ${
                  destructive
                    ? 'bg-red-600 text-white hover:bg-red-700'
                    : 'bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]'
                }`}
              >
                {pending ? 'Working...' : confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
