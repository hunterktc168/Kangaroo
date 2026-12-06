'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, MapPin } from 'lucide-react';
import type {
  NearbyNightlifeSpot,
  PendingRouteRequest,
  ResolvedVenuePlace,
} from '@/lib/neighborhood';
import { VENUE } from '@/lib/venue';
import {
  KangarooGoogleMap,
  VenueMapFallbackCard,
} from './KangarooGoogleMap';

interface LocationSectionProps {
  venuePlace: ResolvedVenuePlace | null;
  venueLookupError: string | null;
  nearbySpots: NearbyNightlifeSpot[];
  selectedSpotId: string | null;
  mapsUnavailableReason: string | null;
  pendingRouteRequest: PendingRouteRequest | null;
  onSelectSpot: (spotId: string | null) => void;
  onWalkFromSpot: (spot: NearbyNightlifeSpot) => void;
}

export function LocationSection({
  venuePlace,
  venueLookupError,
  nearbySpots,
  selectedSpotId,
  mapsUnavailableReason,
  pendingRouteRequest,
  onSelectSpot,
  onWalkFromSpot,
}: LocationSectionProps) {
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const displayAddress = venuePlace?.formattedAddress || VENUE.fullAddress;
  const activeMapsUrl = venuePlace?.googleMapsUri || VENUE.mapsUrl;

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(displayAddress);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="find-us"
      aria-labelledby="find-us-heading"
      className="border-t border-[var(--border-hairline)] py-16 sm:py-24"
    >
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-10">
        <div className="lg:col-span-2">
          <p className="font-mono text-xs font-medium tracking-wider text-[var(--accent-primary)]">
            05. Find Us
          </p>
        </div>

        <div className="lg:col-span-4">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">
            Your next stop
          </p>
          <h2
            id="find-us-heading"
            className="mt-3 font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-5xl"
          >
            See you at{' '}
            <span className="italic text-[var(--accent-primary)]">
              No. {VENUE.streetNumber}.
            </span>
          </h2>

          <div className="mt-8 flex items-start gap-4 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-[var(--accent-primary)] text-[var(--accent-primary)]">
              <MapPin className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
            </div>
            <div>
              <p className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-wide text-[var(--text-primary)]">
                {venuePlace?.displayName || VENUE.name}
              </p>
              <address className="mt-1 not-italic text-sm leading-relaxed text-[var(--text-secondary)]">
                No. {VENUE.streetNumber}, {VENUE.streetName}
                <br />
                {VENUE.neighborhood}
                <br />
                {VENUE.city}, {VENUE.country}
              </address>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href={activeMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-md bg-[var(--accent-primary)] px-5 py-3 text-xs font-semibold tracking-wide text-[var(--accent-ink)] transition-colors duration-150 hover:bg-[var(--accent-hover)]"
            >
              <span>Open in Google Maps</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={handleCopyAddress}
              className="inline-flex min-h-11 items-center gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-3 text-xs font-medium text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--accent-primary)]"
            >
              {copied ? (
                <>
                  <Check
                    className="h-4 w-4 text-[var(--accent-primary)]"
                    aria-hidden="true"
                  />
                  <span>Address Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                  <span>Copy Address</span>
                </>
              )}
            </button>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-[var(--text-secondary)]">
            Interactive map and route preview powered by Google Maps. Filtered
            Street 136 spots appear on the map alongside No. 58—select any pin
            or search a starting point to preview travel time.
          </p>

          <p className="sr-only" aria-live="polite">
            {copied ? 'Venue address copied to clipboard.' : ''}
          </p>
        </div>

        <div className="lg:col-span-6">
          {mapsUnavailableReason ? (
            <VenueMapFallbackCard reason={mapsUnavailableReason} />
          ) : (
            <KangarooGoogleMap
              venuePlace={venuePlace}
              venueLookupError={venueLookupError}
              nearbySpots={nearbySpots}
              selectedSpotId={selectedSpotId}
              onSelectSpot={onSelectSpot}
              pendingRouteRequest={pendingRouteRequest}
              onWalkFromSpot={onWalkFromSpot}
            />
          )}
        </div>
      </div>
    </section>
  );
}
