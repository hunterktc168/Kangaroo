'use client';

import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import {
  extractAnswerText,
  type GoogleFormItem,
  type GoogleFormResponse,
} from '@/lib/forms-types';

interface ResponseInspectorSheetProps {
  response: GoogleFormResponse | null;
  questionItems: readonly GoogleFormItem[];
  formatDate: (iso?: string) => string;
  onClose: () => void;
}

export function ResponseInspectorSheet({
  response,
  questionItems,
  formatDate,
  onClose,
}: ResponseInspectorSheetProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const responseId = response?.responseId ?? null;

  useEffect(() => {
    if (!responseId) return;

    restoreFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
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
        if (
          event.shiftKey &&
          (document.activeElement === first ||
            !panelRef.current.contains(document.activeElement))
        ) {
          event.preventDefault();
          last.focus();
        } else if (
          !event.shiftKey &&
          (document.activeElement === last ||
            !panelRef.current.contains(document.activeElement))
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      restoreFocusRef.current?.focus();
    };
  }, [responseId]);

  return (
    <AnimatePresence>
      {response && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Inspect response ${response.responseId}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70 backdrop-blur-xs sm:items-stretch sm:justify-end"
        >
          <motion.div
            ref={panelRef}
            initial={{ opacity: 0, y: 28, x: 0 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, y: 28, x: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[85vh] w-full flex-col border-t border-[var(--line)] bg-[var(--surface-elevated)] text-[var(--text)] shadow-2xl sm:max-h-none sm:h-full sm:max-w-lg sm:border-l sm:border-t-0"
          >
            {/* Mobile drag handle */}
            <div
              aria-hidden="true"
              className="mx-auto mt-3 h-1 w-10 shrink-0 bg-[var(--line)] sm:hidden"
            />

            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[var(--line)] px-6 py-4">
              <div className="min-w-0">
                <p className="font-mono text-xs font-semibold text-[var(--accent)]">
                  Response {response.responseId}
                </p>
                <p className="mt-0.5 text-xs text-[var(--muted)]">
                  Submitted{' '}
                  {formatDate(response.lastSubmittedTime || response.createTime)}
                </p>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close response inspector"
                className="inline-flex min-h-10 min-w-10 shrink-0 items-center justify-center border border-[var(--line)] bg-[var(--bg)] text-[var(--text)] hover:border-[var(--accent)]"
              >
                <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              <dl className="divide-y divide-[var(--line)]">
                {questionItems.map((q, idx) => (
                  <div key={q.itemId || idx} className="py-4 first:pt-0 last:pb-0">
                    <dt className="font-mono text-xs font-semibold text-[var(--muted)]">
                      {String(idx + 1).padStart(2, '0')} ·{' '}
                      {q.title || `Question ${idx + 1}`}
                    </dt>
                    <dd className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-[var(--text)]">
                      {extractAnswerText(
                        response,
                        q.questionItem?.question?.questionId
                      ) || 'No answer provided'}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
