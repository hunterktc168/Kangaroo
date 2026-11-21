'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Search, Wine, X } from 'lucide-react';
import {
  DRINK_CATEGORIES,
  VENUE,
  type DrinkCategory,
} from '@/lib/venue';

export function DrinkMenuSection() {
  const [activeCategory, setActiveCategory] = useState<DrinkCategory>('All');
  const [query, setQuery] = useState('');

  const filteredDrinks = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return VENUE.drinks.filter((drink) => {
      const matchesCategory =
        activeCategory === 'All' || drink.category === activeCategory;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        drink.title.toLowerCase().includes(normalizedQuery) ||
        drink.detail.toLowerCase().includes(normalizedQuery) ||
        drink.category.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, query]);

  return (
    <div className="flex flex-col gap-5 lg:col-span-7">
      {/* Category Tabs + Search Filter */}
      <div className="flex flex-col gap-3 border border-[var(--line)] bg-[var(--surface-elevated)] p-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Drink categories"
          className="flex flex-wrap items-center gap-1"
        >
          {DRINK_CATEGORIES.map((category) => {
            const selected = activeCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => setActiveCategory(category)}
                className={`min-h-10 whitespace-nowrap px-3 py-1.5 text-xs font-semibold transition-colors ${
                  selected
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--text)]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="relative min-w-[190px]">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter drinks..."
            aria-label="Filter drinks by name or style"
            className="min-h-10 w-full border border-[var(--line)] bg-[var(--bg)] pl-9 pr-8 text-xs text-[var(--text)] placeholder:text-[var(--muted)]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear drink filter"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[var(--muted)] hover:text-[var(--text)]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Filtered Results */}
      {filteredDrinks.length === 0 ? (
        <div className="flex flex-col items-center justify-center border border-[var(--line)] bg-[var(--surface-elevated)] px-6 py-12 text-center">
          <Wine className="h-6 w-6 text-[var(--accent)]" aria-hidden="true" />
          <p className="mt-3 text-sm font-semibold text-[var(--text)]">
            No drinks match &ldquo;{query}&rdquo;
          </p>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Try switching categories or clearing your filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory('All');
              setQuery('');
            }}
            className="mt-4 min-h-11 border border-[var(--line)] bg-[var(--bg)] px-4 text-xs font-semibold text-[var(--text)] hover:border-[var(--accent)]"
          >
            Show All Drinks
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {filteredDrinks.map((drink) => (
              <motion.article
                key={drink.index}
                layout
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
                className="flex flex-col justify-between border border-[var(--line)] bg-[var(--surface-elevated)] p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-semibold text-[var(--accent)]">
                      {drink.index} · {drink.category}
                    </span>
                    <Wine
                      className="h-4 w-4 text-[var(--muted)]"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-3 text-base font-bold text-[var(--text)]">
                    {drink.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                    {drink.detail}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--line)] pt-3 text-xs">
                  <span className="font-mono font-semibold tabular-nums text-[var(--text)]">
                    {drink.priceRange}
                  </span>
                  <span className="text-[var(--muted)]">{drink.tag}</span>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
