'use client';

import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { GalleryItem } from '@/lib/venue';
import { ResilientPhoto } from './ResilientPhoto';

interface PhotoLightboxProps {
  items: readonly GalleryItem[];
  activeIndex: number | null;
  direction: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSelectIndex: (index: number) => void;
}

export function PhotoLightbox({
  items,
  activeIndex,
  direction,
  onClose,
  onPrev,
  onNext,
  onSelectIndex,
}: PhotoLightboxProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const thumbRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const isOpen = activeIndex !== null && items.length > 0;
  const activeItem =
    activeIndex !== null && items[activeIndex] ? items[activeIndex] : null;

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        onPrev();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        onNext();
      } else if (event.key === 'Home') {
        event.preventDefault();
        onSelectIndex(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        onSelectIndex(items.length - 1);
      } else if (event.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, items.length, onClose, onNext, onPrev, onSelectIndex]);

  useEffect(() => {
    if (!activeItem) return;
    thumbRefs.current[activeItem.id]?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center',
    });
  }, [activeItem]);

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) return;

    const touch = event.changedTouches[0];
    if (!touch) return;

    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;

    if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX < 0) {
        onNext();
      } else {
        onPrev();
      }
    }
  };

  return (
    <AnimatePresence>
      {isOpen && activeItem && activeIndex !== null && (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={`${activeItem.title} — Photo ${activeIndex + 1} of ${items.length}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] flex flex-col justify-between bg-[#0c0b0d]/95 p-3 text-[#f4f0e8] backdrop-blur-md sm:p-6"
        >
          {/* Top Bar */}
          <div
            onClick={(event) => event.stopPropagation()}
            className="mx-auto flex w-full max-w-6xl shrink-0 items-start justify-between gap-4 border-b border-white/15 pb-3"
          >
            <div className="min-w-0 space-y-0.5">
              <p className="font-mono text-xs tabular-nums text-white/75">
                <span className="font-semibold text-[#ff876d]">
                  {String(activeIndex + 1).padStart(2, '0')} /{' '}
                  {String(items.length).padStart(2, '0')}
                </span>{' '}
                · {activeItem.category} · {activeItem.subtitle}
              </p>
              <h3 className="truncate font-[family-name:var(--font-display)] text-base font-bold text-white sm:text-xl">
                {activeItem.title}
              </h3>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <span className="hidden font-mono text-[11px] uppercase tracking-wider text-white/55 md:inline">
                ← / → cycle · Esc close
              </span>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close photo lightbox"
                className="inline-flex min-h-11 min-w-11 items-center justify-center border border-white/25 bg-white/10 text-white transition-colors hover:border-[#ff6748] hover:bg-[#ff6748] hover:text-[#171315]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Main Lightbox Stage */}
          <div
            onClick={(event) => event.stopPropagation()}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="relative mx-auto my-3 flex min-h-0 w-full max-w-6xl flex-1 items-center justify-center gap-3 sm:my-4 sm:gap-5"
          >
            {items.length > 1 && (
              <button
                type="button"
                onClick={onPrev}
                aria-label="Previous photo"
                className="hidden min-h-12 min-w-12 shrink-0 items-center justify-center border border-white/25 bg-black/60 text-white transition-colors hover:border-[#ff6748] hover:bg-[#ff6748] hover:text-[#171315] sm:inline-flex"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
            )}

            <div className="relative h-full w-full overflow-hidden border border-white/15 bg-[#121114]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeItem.id}
                  initial={{
                    opacity: 0,
                    x: direction === 0 ? 0 : direction * 20,
                  }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{
                    opacity: 0,
                    x: direction === 0 ? 0 : direction * -20,
                  }}
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                  className="relative h-full w-full"
                >
                  <ResilientPhoto
                    src={activeItem.src}
                    alt={activeItem.alt}
                    sizes="(max-width: 768px) 96vw, 82vw"
                    priority
                    className="object-contain"
                    fallbackLabel={activeItem.title}
                  />
                </motion.div>
              </AnimatePresence>
            </div>

            {items.length > 1 && (
              <button
                type="button"
                onClick={onNext}
                aria-label="Next photo"
                className="hidden min-h-12 min-w-12 shrink-0 items-center justify-center border border-white/25 bg-black/60 text-white transition-colors hover:border-[#ff6748] hover:bg-[#ff6748] hover:text-[#171315] sm:inline-flex"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Caption, Mobile Controls & Thumbnail Strip */}
          <div
            onClick={(event) => event.stopPropagation()}
            className="mx-auto w-full max-w-6xl shrink-0 space-y-3 border-t border-white/15 pt-3"
          >
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div className="space-y-1">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#ff876d]">
                  {activeItem.subtitle}
                </p>
                <p className="max-w-3xl text-sm leading-relaxed text-white/90">
                  {activeItem.caption}
                </p>
              </div>

              {items.length > 1 && (
                <div className="flex items-center justify-between gap-2 sm:hidden">
                  <span className="font-mono text-xs text-white/60">
                    Swipe or tap to cycle
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={onPrev}
                      aria-label="Previous photo"
                      className="inline-flex min-h-10 min-w-10 items-center justify-center border border-white/25 bg-white/10 text-white transition-colors hover:border-[#ff6748] hover:bg-[#ff6748] hover:text-[#171315]"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={onNext}
                      aria-label="Next photo"
                      className="inline-flex min-h-10 min-w-10 items-center justify-center border border-white/25 bg-white/10 text-white transition-colors hover:border-[#ff6748] hover:bg-[#ff6748] hover:text-[#171315]"
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {items.length > 1 && (
              <div
                role="group"
                aria-label="Gallery thumbnails"
                className="flex gap-2 overflow-x-auto pb-1"
              >
                {items.map((thumb, index) => {
                  const isCurrent = index === activeIndex;
                  return (
                    <button
                      key={thumb.id}
                      ref={(node) => {
                        thumbRefs.current[thumb.id] = node;
                      }}
                      type="button"
                      onClick={() => onSelectIndex(index)}
                      aria-label={`View ${thumb.title}`}
                      aria-current={isCurrent ? 'true' : undefined}
                      className={`relative h-12 w-20 shrink-0 overflow-hidden border transition-opacity ${
                        isCurrent
                          ? 'border-[#ff6748] opacity-100 ring-1 ring-[#ff6748]'
                          : 'border-white/20 opacity-55 hover:opacity-100'
                      }`}
                    >
                      <ResilientPhoto
                        src={thumb.src}
                        alt={thumb.alt}
                        sizes="80px"
                        fallbackLabel={thumb.index}
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
