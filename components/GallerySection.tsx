'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Maximize2 } from 'lucide-react';
import {
  GALLERY_CATEGORIES,
  VENUE,
  type GalleryCategory,
} from '@/lib/venue';
import { PhotoLightbox } from './PhotoLightbox';
import { ResilientPhoto } from './ResilientPhoto';

function getBentoSpanClass(category: GalleryCategory, index: number): string {
  if (category !== 'All') {
    return 'lg:col-span-6 aspect-[4/3]';
  }

  switch (index) {
    case 0:
      return 'lg:col-span-7 aspect-[4/3] lg:aspect-[16/10]';
    case 1:
      return 'lg:col-span-5 aspect-[4/3] lg:aspect-[11/10]';
    case 2:
      return 'lg:col-span-5 aspect-[4/3] lg:aspect-[11/10]';
    case 3:
      return 'lg:col-span-7 aspect-[4/3] lg:aspect-[16/10]';
    default:
      return 'lg:col-span-6 aspect-[4/3]';
  }
}

export function GallerySection() {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>('All');
  const [lightboxState, setLightboxState] = useState<{
    index: number | null;
    direction: number;
  }>({ index: null, direction: 0 });

  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const lastOpenedIdRef = useRef<string | null>(null);

  const filteredItems = useMemo(() => {
    if (activeCategory === 'All') {
      return VENUE.gallery;
    }
    return VENUE.gallery.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const openLightboxAt = (index: number, itemId: string) => {
    lastOpenedIdRef.current = itemId;
    setLightboxState({ index, direction: 0 });
  };

  const closeLightbox = useCallback(() => {
    setLightboxState({ index: null, direction: 0 });
    const idToFocus = lastOpenedIdRef.current;
    if (idToFocus) {
      window.requestAnimationFrame(() => {
        triggerRefs.current[idToFocus]?.focus();
      });
    }
  }, []);

  const showPrevious = useCallback(() => {
    if (filteredItems.length === 0) return;
    setLightboxState((prev) => {
      const current = prev.index ?? 0;
      const nextIndex =
        (current - 1 + filteredItems.length) % filteredItems.length;
      const item = filteredItems[nextIndex];
      if (item) {
        lastOpenedIdRef.current = item.id;
      }
      return { index: nextIndex, direction: -1 };
    });
  }, [filteredItems]);

  const showNext = useCallback(() => {
    if (filteredItems.length === 0) return;
    setLightboxState((prev) => {
      const current = prev.index ?? 0;
      const nextIndex = (current + 1) % filteredItems.length;
      const item = filteredItems[nextIndex];
      if (item) {
        lastOpenedIdRef.current = item.id;
      }
      return { index: nextIndex, direction: 1 };
    });
  }, [filteredItems]);

  const selectIndex = useCallback(
    (index: number) => {
      if (index < 0 || index >= filteredItems.length) return;
      const item = filteredItems[index];
      if (item) {
        lastOpenedIdRef.current = item.id;
      }
      setLightboxState((prev) => ({
        index,
        direction:
          prev.index === null
            ? 0
            : index > prev.index
              ? 1
              : index < prev.index
                ? -1
                : 0,
      }));
    },
    [filteredItems]
  );

  const handleCategoryChange = (category: GalleryCategory) => {
    setActiveCategory(category);
    setLightboxState({ index: null, direction: 0 });
  };

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="border-t border-[var(--border-hairline)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-2">
            <p className="font-mono text-xs font-medium tracking-wider text-[var(--accent-primary)]">
              03. After Dark
            </p>
          </div>

          <div className="lg:col-span-10">
            <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-hairline)] pb-6 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">
                  Cocktail highlights &amp; velvet evenings
                </p>
                <h2
                  id="gallery-heading"
                  className="mt-2 max-w-xl font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl"
                >
                  Inside No. 58 from Golden Hour to Last Call.
                </h2>
              </div>
              <p className="max-w-sm text-xs leading-relaxed text-[var(--text-secondary)]">
                Click any frame to open the full-screen lightbox viewer with
                keyboard arrows and touch swipe controls.
              </p>
            </div>

            {/* Category Filter Bar */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-2.5">
              <div
                role="tablist"
                aria-label="Gallery categories"
                className="flex flex-wrap items-center gap-1"
              >
                {GALLERY_CATEGORIES.map((category) => {
                  const selected = activeCategory === category;
                  return (
                    <button
                      key={category}
                      role="tab"
                      type="button"
                      aria-selected={selected}
                      onClick={() => handleCategoryChange(category)}
                      className={`relative min-h-11 shrink-0 whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-medium transition-colors duration-150 ${
                        selected
                          ? 'text-[var(--accent-ink)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="gallery-category-pill"
                          transition={{ duration: 0.15, ease: 'easeOut' }}
                          className="absolute inset-0 rounded-md bg-[var(--accent-primary)]"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">{category}</span>
                    </button>
                  );
                })}
              </div>

              <span className="px-2 font-mono text-xs tabular-nums text-[var(--text-secondary)]">
                {filteredItems.length}{' '}
                {filteredItems.length === 1 ? 'frame' : 'frames'}
              </span>
            </div>

            {/* Asymmetric Bento Grid */}
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
              <AnimatePresence mode="popLayout">
                {filteredItems.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.16 }}
                    className={getBentoSpanClass(activeCategory, idx)}
                  >
                    <button
                      ref={(node) => {
                        triggerRefs.current[item.id] = node;
                      }}
                      type="button"
                      onClick={() => openLightboxAt(idx, item.id)}
                      aria-label={`Open ${item.title} (${item.category}) in full-screen lightbox`}
                      className="group relative block h-full w-full overflow-hidden rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-left transition-colors duration-150 hover:border-[var(--accent-primary)]"
                    >
                      <div className="relative h-full w-full transition-transform duration-300 group-hover:scale-[1.03]">
                        <ResilientPhoto
                          src={item.asset}
                          alt={item.alt}
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 55vw"
                          fallbackLabel={item.title}
                        />
                      </div>

                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-[#0E0C0A]/90 via-[#0E0C0A]/30 to-transparent"
                      />

                      <span
                        aria-hidden="true"
                        className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-md border border-white/25 bg-[#0E0C0A]/60 text-[#F4EFE6] backdrop-blur-sm transition-colors duration-150 group-hover:border-[#D99B38] group-hover:bg-[#D99B38] group-hover:text-[#0E0C0A]"
                      >
                        <Maximize2 className="h-4 w-4" strokeWidth={1.6} />
                      </span>

                      <div className="absolute inset-x-4 bottom-4 space-y-1 text-[#F4EFE6]">
                        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#D99B38]">
                          {item.index} · {item.category} · {item.subtitle}
                        </p>
                        <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold leading-snug text-[#F4EFE6] sm:text-xl">
                          {item.title}
                        </h3>
                      </div>
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      <PhotoLightbox
        items={filteredItems}
        activeIndex={lightboxState.index}
        direction={lightboxState.direction}
        onClose={closeLightbox}
        onPrev={showPrevious}
        onNext={showNext}
        onSelectIndex={selectIndex}
      />
    </section>
  );
}
