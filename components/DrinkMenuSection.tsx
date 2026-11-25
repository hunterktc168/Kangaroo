'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Beer, CupSoda, Martini, Search, X } from 'lucide-react';
import {
  DRINK_CATEGORIES,
  VENUE,
  type DrinkCategory,
  type DrinkHighlight,
} from '@/lib/venue';

function CategoryIcon({
  category,
}: {
  category: DrinkHighlight['category'];
}) {
  switch (category) {
    case 'Draught & Beer':
      return (
        <Beer
          className="h-4 w-4 shrink-0 text-[var(--accent)]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      );
    case 'Cocktails & Mixers':
      return (
        <Martini
          className="h-4 w-4 shrink-0 text-[var(--accent)]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      );
    case 'Zero-Proof':
      return (
        <CupSoda
          className="h-4 w-4 shrink-0 text-[var(--accent)]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      );
  }
}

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
        drink.category.toLowerCase().includes(normalizedQuery) ||
        drink.tag.toLowerCase().includes(normalizedQuery);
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

        <div className="relative min-w-[200px]">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted)]"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter drinks..."
            aria-label="Filter drinks by name or style"
            className="min-h-10 w-full border border-[var(--line)] bg-[var(--bg)] pl-9 pr-8 text-xs text-[var(--text)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear drink filter"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[var(--muted)] hover:text-[var(--text)]"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Tactile 1px-Divided Menu Ledger */}
      {filteredDrinks.length === 0 ? (
        <div className="flex flex-col items-center justify-center border border-[var(--line)] bg-[var(--surface-elevated)] px-6 py-12 text-center">
          <Martini
            className="h-6 w-6 text-[var(--accent)]"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <p className="mt-3 text-sm font-semibold text-[var(--text)]">
            No pours match &ldquo;{query}&rdquo;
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
        <ul className="divide-y divide-[var(--line)] border-y border-[var(--line)] bg-[var(--surface-elevated)]">
          <AnimatePresence initial={false}>
            {filteredDrinks.map((drink) => (
              <motion.li
                key={drink.index}
                layout="position"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="group flex flex-col justify-between gap-4 px-5 py-5 transition-colors hover:bg-[var(--surface)]/55 sm:flex-row sm:items-baseline"
              >
                <div className="flex items-start gap-4">
                  <span className="pt-0.5 font-mono text-xs font-semibold tabular-nums text-[var(--accent)]">
                    {drink.index}
                  </span>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <CategoryIcon category={drink.category} />
                      <h3 className="text-base font-bold tracking-tight text-[var(--text)]">
                        {drink.title}
                      </h3>
                    </div>
                    <p className="max-w-lg text-sm leading-relaxed text-[var(--muted)]">
                      {drink.detail}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-baseline justify-between gap-4 pl-8 sm:flex-col sm:items-end sm:gap-1 sm:pl-0">
                  <span className="font-mono text-sm font-bold tabular-nums text-[var(--text)]">
                    {drink.priceRange}
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--muted)]">
                    {drink.tag}
                  </span>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}
