'use client';

import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Compass,
  Footprints,
  Loader2,
  MapPin,
  Star,
} from 'lucide-react';
import {
  GUIDE_CATEGORIES,
  STREET_136_MAPS_SEARCH_URL,
  formatWalkingDistance,
  getCategoryShortLabel,
  type GuideCategoryId,
  type NearbyNightlifeSpot,
  type NightlifeSortMode,
} from '@/lib/neighborhood';

interface NightlifeGuideProps {
  spots: NearbyNightlifeSpot[];
  filteredSpots: NearbyNightlifeSpot[];
  activeCategory: GuideCategoryId;
  sortMode: NightlifeSortMode;
  selectedSpotId: string | null;
  isLoading: boolean;
  isRefiningCategory: boolean;
  errorMessage: string | null;
  mapsUnavailable: boolean;
  onCategoryChange: (category: GuideCategoryId) => void;
  onSortChange: (sort: NightlifeSortMode) => void;
  onPinOnMap: (spot: NearbyNightlifeSpot) => void;
  onWalkFromSpot: (spot: NearbyNightlifeSpot) => void;
}

function SpotSkeletonGrid() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading nearby Street 136 spots"
      className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="flex h-52 flex-col justify-between border border-[var(--line)] bg-[var(--surface-elevated)] p-5"
        >
          <div className="space-y-3">
            <div className="h-3 w-36 bg-[var(--surface)]" />
            <div className="h-5 w-3/4 bg-[var(--surface)]" />
            <div className="h-4 w-5/6 bg-[var(--surface)]" />
          </div>
          <div className="h-9 w-full border-t border-[var(--line)] pt-3" />
        </div>
      ))}
    </div>
  );
}

export function NightlifeGuide({
  spots,
  filteredSpots,
  activeCategory,
  sortMode,
  selectedSpotId,
  isLoading,
  isRefiningCategory,
  errorMessage,
  mapsUnavailable,
  onCategoryChange,
  onSortChange,
  onPinOnMap,
  onWalkFromSpot,
}: NightlifeGuideProps) {
  return (
    <section
      id="nightlife-guide"
      aria-labelledby="nightlife-guide-heading"
      className="border-t border-[var(--line)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-2">
            <p className="font-mono text-xs font-semibold tracking-wider text-[var(--accent)]">
              04. Street 136 Guide
            </p>
          </div>

          <div className="lg:col-span-10">
            <div className="flex flex-col justify-between gap-4 border-b border-[var(--line)] pb-6 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent)]">
                  Around the block · Phnom Penh
                </p>
                <h2
                  id="nightlife-guide-heading"
                  className="mt-2 max-w-xl text-3xl font-bold tracking-tight text-[var(--text)] sm:text-4xl"
                >
                  Other spots around Street 136.
                </h2>
              </div>
              <p className="max-w-sm text-xs leading-relaxed text-[var(--muted)]">
                Live nearby bars, late-night eats, rooftops, and Riverside
                cafes within walking distance of No. 58—synced with the map
                below.
              </p>
            </div>

            {/* Category Tabs & Sort Controls */}
            <div className="mt-6 flex flex-col gap-3 border border-[var(--line)] bg-[var(--surface-elevated)] p-3 lg:flex-row lg:items-center lg:justify-between">
              <div
                role="tablist"
                aria-label="Neighborhood spot categories"
                className="flex flex-wrap items-center gap-1"
              >
                {GUIDE_CATEGORIES.map((category) => {
                  const selected = activeCategory === category.id;
                  return (
                    <button
                      key={category.id}
                      role="tab"
                      type="button"
                      aria-selected={selected}
                      onClick={() => onCategoryChange(category.id)}
                      className={`min-h-10 shrink-0 whitespace-nowrap px-3 py-1.5 text-xs font-semibold transition-colors ${
                        selected
                          ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                          : 'text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--text)]'
                      }`}
                    >
                      {category.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-2.5 lg:border-t-0 lg:pt-0">
                <span className="font-mono text-xs tabular-nums text-[var(--muted)]">
                  {isLoading
                    ? 'Searching Street 136…'
                    : `${filteredSpots.length} ${
                        filteredSpots.length === 1 ? 'spot' : 'spots'
                      }`}
                </span>

                <div
                  role="group"
                  aria-label="Sort nearby spots"
                  className="inline-flex border border-[var(--line)] bg-[var(--bg)]"
                >
                  {(
                    [
                      { id: 'popular', label: 'Popular' },
                      { id: 'closest', label: 'Closest' },
                    ] as const
                  ).map((option) => {
                    const active = sortMode === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onSortChange(option.id)}
                        className={`min-h-9 shrink-0 whitespace-nowrap px-3 py-1.5 text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-[var(--text)] text-[var(--bg)]'
                            : 'text-[var(--muted)] hover:text-[var(--text)]'
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {isRefiningCategory && (
              <div className="mt-4 flex items-center gap-2 text-xs text-[var(--muted)]">
                <Loader2
                  className="h-3.5 w-3.5 animate-spin text-[var(--accent)]"
                  aria-hidden="true"
                />
                <span>Checking Street 136 live music &amp; rooftop listings…</span>
              </div>
            )}

            {/* Body States */}
            {mapsUnavailable || errorMessage ? (
              <div className="mt-8 flex flex-col justify-between gap-4 border border-[var(--line)] bg-[var(--surface-elevated)] p-6 sm:flex-row sm:items-center">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-sm font-bold text-[var(--text)]">
                    <Compass
                      className="h-4 w-4 text-[var(--accent)]"
                      aria-hidden="true"
                    />
                    <span>Street 136 Neighborhood Guide</span>
                  </div>
                  <p className="max-w-xl text-xs leading-relaxed text-[var(--muted)]">
                    {errorMessage ||
                      'Live neighborhood discovery is unavailable right now. Browse nearby cocktail bars, street eats, rooftops, and Riverside cafes directly on Google Maps.'}
                  </p>
                </div>

                <a
                  href={STREET_136_MAPS_SEARCH_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap bg-[var(--accent)] px-4 py-2.5 text-xs font-bold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)]"
                >
                  <span>Explore on Google Maps</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            ) : isLoading ? (
              <SpotSkeletonGrid />
            ) : filteredSpots.length === 0 ? (
              <div className="mt-8 flex flex-col items-center justify-center border border-[var(--line)] bg-[var(--surface-elevated)] px-6 py-12 text-center">
                <Compass
                  className="h-6 w-6 text-[var(--accent)]"
                  aria-hidden="true"
                />
                <p className="mt-3 text-sm font-semibold text-[var(--text)]">
                  {spots.length === 0
                    ? 'No nearby listings returned around Street 136 right now.'
                    : 'No spots found in this category within walking range.'}
                </p>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  {spots.length === 0
                    ? 'Open Google Maps directly to browse Street 136 and Sisowath Quay.'
                    : 'Switch back to All Spots to view every nearby bar, restaurant, and cafe.'}
                </p>
                {spots.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => onCategoryChange('all')}
                    className="mt-4 min-h-11 border border-[var(--line)] bg-[var(--bg)] px-4 text-xs font-semibold text-[var(--text)] hover:border-[var(--accent)]"
                  >
                    Show All Spots
                  </button>
                ) : (
                  <a
                    href={STREET_136_MAPS_SEARCH_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex min-h-11 items-center gap-1.5 bg-[var(--accent)] px-4 text-xs font-bold text-[var(--accent-ink)]"
                  >
                    <span>Browse on Google Maps</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
              </div>
            ) : (
              <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <AnimatePresence mode="popLayout">
                  {filteredSpots.map((spot, index) => {
                    const isSelected = selectedSpotId === spot.id;
                    const indexLabel = String(index + 1).padStart(2, '0');
                    return (
                      <motion.article
                        key={spot.id}
                        layout
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.16 }}
                        className={`flex flex-col justify-between border bg-[var(--surface-elevated)] p-5 transition-colors ${
                          isSelected
                            ? 'border-[var(--accent)] ring-1 ring-[var(--accent)]'
                            : 'border-[var(--line)] hover:border-[var(--accent)]/60'
                        }`}
                      >
                        <div>
                          {/* Unboxed metadata row (zero-pill rule) */}
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                            <span className="font-mono font-semibold tabular-nums text-[var(--accent)]">
                              {indexLabel}
                            </span>
                            <span aria-hidden="true" className="text-[var(--muted)]">
                              ·
                            </span>
                            <span className="font-medium text-[var(--muted)]">
                              {getCategoryShortLabel(spot.guideCategory)}
                            </span>
                            {spot.rating !== null && (
                              <>
                                <span
                                  aria-hidden="true"
                                  className="text-[var(--muted)]"
                                >
                                  ·
                                </span>
                                <span className="inline-flex items-center gap-1 font-mono font-semibold tabular-nums text-[var(--text)]">
                                  <Star
                                    className="h-3 w-3 fill-[var(--accent)] text-[var(--accent)]"
                                    aria-hidden="true"
                                  />
                                  <span>{spot.rating.toFixed(1)}</span>
                                  {spot.userRatingCount !== null && (
                                    <span className="font-normal text-[var(--muted)]">
                                      ({spot.userRatingCount})
                                    </span>
                                  )}
                                </span>
                              </>
                            )}
                          </div>

                          <h3 className="mt-3 text-lg font-bold leading-snug text-[var(--text)]">
                            {spot.displayName}
                          </h3>

                          <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
                            {spot.address}
                          </p>

                          <p className="mt-2 font-mono text-xs tabular-nums text-[var(--text)]">
                            {spot.primaryTypeLabel} ·{' '}
                            {formatWalkingDistance(spot.distanceMeters)}
                          </p>
                        </div>

                        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[var(--line)] pt-3.5">
                          <button
                            type="button"
                            onClick={() => onPinOnMap(spot)}
                            aria-pressed={isSelected}
                            className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-xs font-semibold transition-colors ${
                              isSelected
                                ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                                : 'border border-[var(--line)] bg-[var(--bg)] text-[var(--text)] hover:border-[var(--accent)]'
                            }`}
                          >
                            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{isSelected ? 'Pinned' : 'Pin on Map'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onWalkFromSpot(spot)}
                            className="inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap border border-[var(--line)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                          >
                            <Footprints
                              className="h-3.5 w-3.5 text-[var(--accent)]"
                              aria-hidden="true"
                            />
                            <span>Walk to No. 58</span>
                          </button>

                          <a
                            href={spot.googleMapsUri}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open ${spot.displayName} in Google Maps`}
                            className="ml-auto inline-flex min-h-10 shrink-0 items-center gap-1 whitespace-nowrap px-2 py-1.5 text-xs font-semibold text-[var(--muted)] transition-colors hover:text-[var(--accent)]"
                          >
                            <span>Maps</span>
                            <ArrowUpRight
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </a>
                        </div>
                      </motion.article>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
