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
  const panelRef = useRef<HTMLDivElement | null>(null);
  const cancelRef = useRef<HTMLButtonElement | null>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const onCancelRef = useRef(onCancel);
  const pendingRef = useRef(pending);

  useEffect(() => {
    onCancelRef.current = onCancel;
  }, [onCancel]);

  useEffect(() => {
    pendingRef.current = pending;
  }, [pending]);

  useEffect(() => {
    if (!open) return;

    restoreFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    cancelRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !pendingRef.current) {
        event.preventDefault();
        onCancelRef.current();
        return;
      }

      if (event.key === 'Tab' && panelRef.current) {
        const focusables = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
      restoreFocusRef.current?.focus();
    };
  }, [open]);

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
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/75 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={() => {
            if (!pending) onCancel();
          }}
        >
          <motion.div
            ref={panelRef}
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 32 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md border-t border-[var(--line)] bg-[var(--surface-elevated)] p-6 pb-8 text-[var(--text)] shadow-xl sm:border sm:pb-6"
          >
            {/* Mobile sheet handle */}
            <div
              aria-hidden="true"
              className="mx-auto mb-4 h-1 w-10 bg-[var(--line)] sm:hidden"
            />

            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center border"
                  style={
                    destructive
                      ? {
                          borderColor: 'var(--danger-border)',
                          backgroundColor: 'var(--danger-surface)',
                          color: 'var(--danger)',
                        }
                      : {
                          borderColor: 'var(--line)',
                          backgroundColor: 'var(--surface)',
                          color: 'var(--accent)',
                        }
                  }
                >
                  <AlertTriangle
                    className="h-5 w-5"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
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
                <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            <p
              id="confirm-dialog-desc"
              className="mt-4 text-sm leading-relaxed text-[var(--muted)]"
            >
              {description}
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end sm:gap-3">
              <button
                ref={cancelRef}
                type="button"
                onClick={onCancel}
                disabled={pending}
                className="min-h-12 w-full border border-[var(--line)] bg-[var(--bg)] px-4 text-xs font-semibold text-[var(--text)] hover:border-[var(--accent)] disabled:opacity-50 sm:min-h-11 sm:w-auto"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={pending}
                className="min-h-12 w-full px-5 text-xs font-bold transition-opacity disabled:opacity-60 sm:min-h-11 sm:w-auto"
                style={
                  destructive
                    ? { backgroundColor: '#b91c1c', color: '#ffffff' }
                    : {
                        backgroundColor: 'var(--accent)',
                        color: 'var(--accent-ink)',
                      }
                }
              >
                {pending ? 'Working…' : confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
