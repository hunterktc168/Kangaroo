'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { APIProvider, useMapsLibrary } from '@vis.gl/react-google-maps';
import {
  STREET_136_FALLBACK_CENTER,
  fetchCategoryRefinementSpots,
  fetchNearbyStreet136Spots,
  resolveVenueAnchor,
} from '@/lib/maps-service';
import {
  haversineDistanceMeters,
  type GuideCategoryId,
  type NearbyNightlifeSpot,
  type NightlifeSortMode,
  type PendingRouteRequest,
  type ResolvedVenuePlace,
} from '@/lib/neighborhood';
import { LocationSection } from './LocationSection';
import {
  MapsQuotaMonitor,
  isMapsQuotaError,
  triggerMapsQuotaExceeded,
  useMapsQuotaExceeded,
} from './MapsQuotaMonitor';
import { NightlifeGuide } from './NightlifeGuide';

function scrollToFindUs(): void {
  if (typeof window === 'undefined') return;
  const target = document.getElementById('find-us');
  if (!target) return;
  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;
  target.scrollIntoView({
    behavior: reducedMotion ? 'auto' : 'smooth',
    block: 'start',
  });
}

function NeighborhoodCoordinator() {
  const placesLib = useMapsLibrary('places');

  const [venuePlace, setVenuePlace] = useState<ResolvedVenuePlace | null>(null);
  const [venueLookupError, setVenueLookupError] = useState<string | null>(null);

  const [nearbySpots, setNearbySpots] = useState<NearbyNightlifeSpot[]>([]);
  const [nearbyLoaded, setNearbyLoaded] = useState(false);
  const [nearbyError, setNearbyError] = useState<string | null>(null);

  const [activeCategory, setActiveCategory] = useState<GuideCategoryId>('all');
  const [sortMode, setSortMode] = useState<NightlifeSortMode>('popular');
  const [selectedSpotId, setSelectedSpotId] = useState<string | null>(null);
  const [isRefiningCategory, setIsRefiningCategory] = useState(false);
  const [pendingRouteRequest, setPendingRouteRequest] =
    useState<PendingRouteRequest | null>(null);

  const hasRefinedMusicRef = useRef(false);
  const hasLoadedInitialRef = useRef(false);
  const routeNonceRef = useRef(0);

  // Parallelize Kangaroo Bar anchor resolution and Street 136 nearby discovery
  useEffect(() => {
    if (!placesLib || hasLoadedInitialRef.current) return;
    hasLoadedInitialRef.current = true;

    let cancelled = false;

    const loadVenueAndNeighborhood = async () => {
      const [venueOutcome, nearbyOutcome] = await Promise.allSettled([
        resolveVenueAnchor(placesLib),
        fetchNearbyStreet136Spots(placesLib, STREET_136_FALLBACK_CENTER),
      ]);

      if (cancelled) return;

      let resolvedVenue: ResolvedVenuePlace | null = null;
      if (venueOutcome.status === 'fulfilled') {
        resolvedVenue = venueOutcome.value;
        if (resolvedVenue) {
          setVenuePlace(resolvedVenue);
          setVenueLookupError(null);
        } else {
          setVenueLookupError(
            'Venue location could not be matched on Google Maps.'
          );
        }
      } else {
        if (isMapsQuotaError(venueOutcome.reason)) {
          triggerMapsQuotaExceeded();
        }
        setVenueLookupError(
          'Unable to resolve live venue coordinates right now.'
        );
      }

      if (nearbyOutcome.status === 'fulfilled') {
        const anchor = resolvedVenue?.location ?? STREET_136_FALLBACK_CENTER;
        const venueId = resolvedVenue?.id;
        const reconciled = nearbyOutcome.value
          .filter((spot) => !venueId || spot.id !== venueId)
          .map((spot) => ({
            ...spot,
            distanceMeters: haversineDistanceMeters(anchor, spot.location),
          }));

        setNearbySpots(reconciled);
        setNearbyError(null);
        setNearbyLoaded(true);
      } else {
        if (isMapsQuotaError(nearbyOutcome.reason)) {
          triggerMapsQuotaExceeded();
        }
        setNearbyError(
          'Unable to fetch nearby Street 136 spots right now. Open Google Maps directly to browse.'
        );
        setNearbyLoaded(true);
      }
    };

    void loadVenueAndNeighborhood();

    return () => {
      cancelled = true;
    };
  }, [placesLib]);

  const handleCategoryChange = useCallback(
    async (nextCategory: GuideCategoryId) => {
      setActiveCategory(nextCategory);

      if (
        nextCategory === 'live-music-rooftops' &&
        !hasRefinedMusicRef.current &&
        placesLib
      ) {
        const existingMusicCount = nearbySpots.filter(
          (spot) => spot.guideCategory === 'live-music-rooftops'
        ).length;

        if (existingMusicCount < 2) {
          hasRefinedMusicRef.current = true;
          setIsRefiningCategory(true);
          try {
            const center = venuePlace?.location ?? STREET_136_FALLBACK_CENTER;
            const seen: Record<string, true> = {};
            if (venuePlace?.id) seen[venuePlace.id] = true;
            nearbySpots.forEach((s) => {
              seen[s.id] = true;
            });

            const added = await fetchCategoryRefinementSpots(
              placesLib,
              center,
              'live-music-rooftops',
              seen
            );
            if (added.length > 0) {
              setNearbySpots((prev) => [...prev, ...added]);
            }
          } catch (err) {
            hasRefinedMusicRef.current = false;
            if (isMapsQuotaError(err)) {
              triggerMapsQuotaExceeded();
            }
          } finally {
            setIsRefiningCategory(false);
          }
        }
      }
    },
    [placesLib, venuePlace, nearbySpots]
  );

  const filteredSpots = useMemo(() => {
    const scoped =
      activeCategory === 'all'
        ? nearbySpots
        : nearbySpots.filter((spot) => spot.guideCategory === activeCategory);

    return [...scoped].sort((a, b) => {
      if (sortMode === 'closest') {
        return a.distanceMeters - b.distanceMeters;
      }
      const scoreA =
        (a.rating ?? 0) * 100 + Math.min(a.userRatingCount ?? 0, 500) * 0.1;
      const scoreB =
        (b.rating ?? 0) * 100 + Math.min(b.userRatingCount ?? 0, 500) * 0.1;
      if (scoreB !== scoreA) return scoreB - scoreA;
      return a.distanceMeters - b.distanceMeters;
    });
  }, [nearbySpots, activeCategory, sortMode]);

  const handlePinOnMap = useCallback(
    (spot: NearbyNightlifeSpot) => {
      const willPin = selectedSpotId !== spot.id;
      setSelectedSpotId(willPin ? spot.id : null);
      if (willPin) {
        scrollToFindUs();
      }
    },
    [selectedSpotId]
  );

  const handleWalkFromSpot = useCallback((spot: NearbyNightlifeSpot) => {
    routeNonceRef.current += 1;
    setSelectedSpotId(spot.id);
    setPendingRouteRequest({
      origin: {
        label: spot.displayName,
        location: spot.location,
      },
      travelMode: 'WALKING',
      nonce: routeNonceRef.current,
    });
    scrollToFindUs();
  }, []);

  const isLoadingSpots = !nearbyLoaded && !nearbyError;

  return (
    <>
      <NightlifeGuide
        spots={nearbySpots}
        filteredSpots={filteredSpots}
        activeCategory={activeCategory}
        sortMode={sortMode}
        selectedSpotId={selectedSpotId}
        isLoading={isLoadingSpots}
        isRefiningCategory={isRefiningCategory}
        errorMessage={nearbyError}
        mapsUnavailable={false}
        onCategoryChange={(cat) => void handleCategoryChange(cat)}
        onSortChange={setSortMode}
        onPinOnMap={handlePinOnMap}
        onWalkFromSpot={handleWalkFromSpot}
      />

      <LocationSection
        venuePlace={venuePlace}
        venueLookupError={venueLookupError}
        nearbySpots={filteredSpots}
        selectedSpotId={selectedSpotId}
        mapsUnavailableReason={null}
        pendingRouteRequest={pendingRouteRequest}
        onSelectSpot={setSelectedSpotId}
        onWalkFromSpot={handleWalkFromSpot}
      />
    </>
  );
}

function Street136NeighborhoodHubInner({
  mapsApiKey,
}: {
  mapsApiKey?: string;
}) {
  const quotaExceeded = useMapsQuotaExceeded();
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const [shouldHydrateMaps, setShouldHydrateMaps] = useState(false);

  const runtimeGlobalKey =
    typeof globalThis !== 'undefined'
      ? (globalThis as { GOOGLE_MAPS_API_KEY?: string }).GOOGLE_MAPS_API_KEY
      : undefined;

  const resolvedApiKey =
    mapsApiKey ||
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ||
    runtimeGlobalKey ||
    '';

  useEffect(() => {
    if (shouldHydrateMaps || quotaExceeded || !resolvedApiKey) return;

    const handleHashJump = () => {
      const hash = window.location.hash;
      if (hash === '#nightlife-guide' || hash === '#find-us') {
        setShouldHydrateMaps(true);
      }
    };

    if (
      window.location.hash === '#nightlife-guide' ||
      window.location.hash === '#find-us'
    ) {
      queueMicrotask(handleHashJump);
    }

    window.addEventListener('hashchange', handleHashJump);

    const el = sentinelRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      const raf = window.requestAnimationFrame(() => setShouldHydrateMaps(true));
      return () => {
        window.cancelAnimationFrame(raf);
        window.removeEventListener('hashchange', handleHashJump);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldHydrateMaps(true);
          observer.disconnect();
        }
      },
      { rootMargin: '600px 0px' }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      window.removeEventListener('hashchange', handleHashJump);
    };
  }, [shouldHydrateMaps, quotaExceeded, resolvedApiKey]);

  if (quotaExceeded || !resolvedApiKey) {
    const unavailableReason = quotaExceeded
      ? 'Live Google Maps quota has been reached for this preview. Use the Google Maps links directly to explore Street 136 and get directions.'
      : 'Google Maps API key is not configured in this environment yet. Use the direct Google Maps links to explore Street 136 and navigate to No. 58.';

    return (
      <>
        <NightlifeGuide
          spots={[]}
          filteredSpots={[]}
          activeCategory="all"
          sortMode="popular"
          selectedSpotId={null}
          isLoading={false}
          isRefiningCategory={false}
          errorMessage={unavailableReason}
          mapsUnavailable={true}
          onCategoryChange={() => {}}
          onSortChange={() => {}}
          onPinOnMap={() => {}}
          onWalkFromSpot={() => {}}
        />

        <LocationSection
          venuePlace={null}
          venueLookupError={null}
          nearbySpots={[]}
          selectedSpotId={null}
          mapsUnavailableReason={unavailableReason}
          pendingRouteRequest={null}
          onSelectSpot={() => {}}
          onWalkFromSpot={() => {}}
        />
      </>
    );
  }

  return (
    <div ref={sentinelRef}>
      {shouldHydrateMaps ? (
        <APIProvider
          apiKey={resolvedApiKey}
          language="en"
          region="KH"
          libraries={['places', 'marker', 'routes']}
        >
          <NeighborhoodCoordinator />
        </APIProvider>
      ) : (
        <>
          <NightlifeGuide
            spots={[]}
            filteredSpots={[]}
            activeCategory="all"
            sortMode="popular"
            selectedSpotId={null}
            isLoading={true}
            isRefiningCategory={false}
            errorMessage={null}
            mapsUnavailable={false}
            onCategoryChange={() => {}}
            onSortChange={() => {}}
            onPinOnMap={() => {}}
            onWalkFromSpot={() => {}}
          />

          <LocationSection
            venuePlace={null}
            venueLookupError={null}
            nearbySpots={[]}
            selectedSpotId={null}
            mapsUnavailableReason={null}
            pendingRouteRequest={null}
            onSelectSpot={() => {}}
            onWalkFromSpot={() => {}}
          />
        </>
      )}
    </div>
  );
}

export function Street136NeighborhoodHub({
  mapsApiKey,
}: {
  mapsApiKey?: string;
}) {
  return (
    <MapsQuotaMonitor>
      <Street136NeighborhoodHubInner mapsApiKey={mapsApiKey} />
    </MapsQuotaMonitor>
  );
}
