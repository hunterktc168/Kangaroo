'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, Search, X } from 'lucide-react';
import {
  DRINK_PROFILES,
  VENUE,
  type CocktailEntry,
  type FlavorProfile,
} from '@/lib/venue';
import { BarIcon } from './BarIcon';

function CocktailLedgerRow({
  drink,
  isExpanded,
  onToggle,
}: {
  drink: CocktailEntry;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const drawerId = `tasting-drawer-${drink.index}`;

  return (
    <motion.li
      layout="position"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      className="transition-colors duration-150 hover:bg-[var(--bg-surface)]/55"
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isExpanded}
        aria-controls={drawerId}
        className="flex min-h-11 w-full items-start justify-between gap-4 px-4 py-5 text-left sm:px-6"
      >
        <div className="flex min-w-0 items-start gap-4">
          <span className="pt-1 font-mono text-xs font-medium tabular-nums text-[var(--accent-primary)]">
            {drink.index}
          </span>

          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <BarIcon
                name={drink.glassware}
                className="h-5 w-5 shrink-0 text-[var(--accent-primary)]"
              />
              <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold leading-tight tracking-tight text-[var(--text-primary)] sm:text-2xl">
                {drink.title}
              </h3>
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--text-secondary)]">
                · {drink.profile}
              </span>
            </div>

            <p className="max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
              {drink.detail}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-start gap-3 pt-0.5 sm:gap-4">
          <div className="text-right">
            <p className="font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]">
              {drink.price}
            </p>
            <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[var(--text-secondary)]">
              {drink.abv}
            </p>
          </div>

          <span
            aria-hidden="true"
            className={`mt-0.5 inline-flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border-hairline)] text-[var(--text-secondary)] transition-transform duration-150 ${
              isExpanded
                ? 'rotate-180 border-[var(--accent-primary)] text-[var(--accent-primary)]'
                : ''
            }`}
          >
            <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.6} />
          </span>
        </div>
      </button>

      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            id={drawerId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="overflow-hidden"
          >
            <div className="mx-4 mb-5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)]/80 p-4 sm:mx-6 sm:ml-14">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="flex items-start gap-2.5">
                  <BarIcon
                    name={drink.glassware}
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]"
                  />
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                      Glassware
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-[var(--text-primary)]">
                      {drink.glasswareLabel}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <BarIcon
                    name="citrus-twist"
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]"
                  />
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                      Spirit Base
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-[var(--text-primary)]">
                      {drink.spiritBase}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <BarIcon
                    name="ice-sphere"
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]"
                  />
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-secondary)]">
                      Ice Format
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-[var(--text-primary)]">
                      {drink.iceFormat}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-3.5 border-t border-[var(--border-hairline)] pt-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--accent-primary)]">
                  Bartender Pairing Notes
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {drink.pairingNotes}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  );
}

export function DrinkMenuSection() {
  const [activeProfile, setActiveProfile] = useState<FlavorProfile>('All');
  const [query, setQuery] = useState('');
  const [expandedIndex, setExpandedIndex] = useState<string | null>('01');

  const filteredDrinks = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return VENUE.drinks.filter((drink) => {
      const matchesProfile =
        activeProfile === 'All' || drink.profile === activeProfile;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        drink.title.toLowerCase().includes(normalizedQuery) ||
        drink.detail.toLowerCase().includes(normalizedQuery) ||
        drink.spiritBase.toLowerCase().includes(normalizedQuery) ||
        drink.profile.toLowerCase().includes(normalizedQuery);
      return matchesProfile && matchesQuery;
    });
  }, [activeProfile, query]);

  return (
    <div className="flex flex-col gap-5 lg:col-span-7">
      {/* Flavor Profile Filter Bar + Compact Search */}
      <div className="flex flex-col gap-3 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-2.5">
        <div
          role="tablist"
          aria-label="Filter cocktails by flavor profile"
          className="flex flex-wrap items-center gap-1"
        >
          {DRINK_PROFILES.map((profile) => {
            const selected = activeProfile === profile;
            return (
              <button
                key={profile}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => setActiveProfile(profile)}
                className={`relative min-h-11 whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-medium transition-colors duration-150 ${
                  selected
                    ? 'text-[var(--accent-ink)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {selected && (
                  <motion.span
                    layoutId="cocktail-profile-indicator"
                    transition={{ duration: 0.15, ease: 'easeOut' }}
                    className="absolute inset-0 rounded-md bg-[var(--accent-primary)]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{profile}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-2.5">
          <div className="relative flex-1 min-w-[200px]">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-secondary)]"
              strokeWidth={1.6}
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search spirit, botanical, or drink…"
              aria-label="Search cocktails by spirit, ingredient, or name"
              className="min-h-11 w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] pl-9 pr-10 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear drink search"
                className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
              </button>
            )}
          </div>

          <span className="px-1 font-mono text-[11px] tabular-nums text-[var(--text-secondary)]">
            {filteredDrinks.length} of {VENUE.drinks.length} pours · Tap row for notes
          </span>
        </div>
      </div>

      {/* Border-Separated Editorial Cocktail Index */}
      {filteredDrinks.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-6 py-12 text-center">
          <BarIcon
            name="coupe"
            className="h-7 w-7 text-[var(--accent-primary)]"
          />
          <p className="mt-3 font-[family-name:var(--font-display)] text-xl font-semibold text-[var(--text-primary)]">
            No pours match &ldquo;{query}&rdquo;
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Try switching flavor profiles or clearing your search.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveProfile('All');
              setQuery('');
            }}
            className="mt-4 min-h-11 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
          >
            Show All Cocktails
          </button>
        </div>
      ) : (
        <ul className="divide-y divide-[var(--border-hairline)] rounded-md border border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
          <AnimatePresence initial={false}>
            {filteredDrinks.map((drink) => (
              <CocktailLedgerRow
                key={drink.index}
                drink={drink}
                isExpanded={expandedIndex === drink.index}
                onToggle={() =>
                  setExpandedIndex((prev) =>
                    prev === drink.index ? null : drink.index
                  )
                }
              />
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}
