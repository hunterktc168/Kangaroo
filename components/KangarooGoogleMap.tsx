'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from 'react';
import {
  APILoadingStatus,
  AdvancedMarker,
  ColorScheme,
  InfoWindow,
  Map,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  ArrowUpRight,
  Bike,
  Car,
  Crosshair,
  Footprints,
  Loader2,
  MapPin,
  Navigation,
  RotateCcw,
  Search,
  Star,
  X,
} from 'lucide-react';
import { computeVenueRoute } from '@/lib/maps-service';
import {
  formatWalkingDistance,
  getCategoryShortLabel,
  type NearbyNightlifeSpot,
  type PendingRouteRequest,
  type ResolvedVenuePlace,
  type RouteOriginPoint,
  type TravelModeOption,
} from '@/lib/neighborhood';
import { VENUE } from '@/lib/venue';
import { useTheme } from './ThemeProvider';
import {
  isMapsQuotaError,
  triggerMapsQuotaExceeded,
} from './MapsQuotaMonitor';

const ATTRIBUTION_ID = 'gmp_mcp_codeassist_v1_aistudio';

const QUICK_ORIGIN_QUERIES = [
  { label: 'Wat Phnom', query: 'Wat Phnom, Phnom Penh, Cambodia' },
  { label: 'Royal Palace', query: 'Royal Palace, Phnom Penh, Cambodia' },
  {
    label: 'Central Market',
    query: 'Central Market (Phsar Thmei), Phnom Penh, Cambodia',
  },
] as const;

interface ComputedRouteSummary {
  distanceMeters: number;
  durationMillis: number;
  travelMode: TravelModeOption;
  originLabel: string;
}

function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  return `${(meters / 1000).toFixed(1)} km`;
}

function formatDuration(millis: number): string {
  const mins = Math.max(1, Math.round(millis / 60000));
  if (mins < 60) {
    return `${mins} min`;
  }
  const hours = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem === 0 ? `${hours} hr` : `${hours} hr ${rem} min`;
}

function buildGoogleMapsDirectionsHref(
  origin: RouteOriginPoint | null,
  venue: ResolvedVenuePlace | null,
  travelMode: TravelModeOption
): string {
  const modeParam =
    travelMode === 'WALKING'
      ? 'walking'
      : travelMode === 'TWO_WHEELER'
        ? 'two_wheeler'
        : 'driving';

  const destination = venue
    ? `${venue.location.lat},${venue.location.lng}`
    : VENUE.fullAddress;

  const params = new URLSearchParams({
    api: '1',
    destination,
    travelmode: modeParam,
  });

  if (venue?.id) {
    params.set('destination_place_id', venue.id);
  }
  if (origin) {
    params.set('origin', `${origin.location.lat},${origin.location.lng}`);
  }

  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

export function VenueMapFallbackCard({ reason }: { reason: string }) {
  return (
    <div className="flex h-[340px] flex-col justify-between rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:h-[400px]">
      <div className="flex items-start justify-between gap-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-md border border-[var(--accent-primary)] text-[var(--accent-primary)]">
          <MapPin className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
        </div>
        <span className="rounded-md border border-[var(--border-hairline)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--text-secondary)]">
          Phnom Penh · KH
        </span>
      </div>

      <div>
        <p className="font-[family-name:var(--font-display)] text-xl font-semibold text-[var(--text-primary)]">
          {VENUE.name}
        </p>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          {VENUE.fullAddress}
        </p>
        <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
          {reason}
        </p>
      </div>

      <a
        href={VENUE.mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 w-fit items-center gap-2 rounded-md bg-[var(--accent-primary)] px-4 py-2.5 text-xs font-semibold tracking-wide text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)]"
      >
        <span>Open in Google Maps</span>
        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
      </a>
    </div>
  );
}

function NeighborhoodSpotMarker({
  spot,
  isSelected,
  onSelect,
  onWalkToVenue,
}: {
  spot: NearbyNightlifeSpot;
  isSelected: boolean;
  onSelect: (spotId: string | null) => void;
  onWalkToVenue: (spot: NearbyNightlifeSpot) => void;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={spot.location}
        title={spot.displayName}
        zIndex={isSelected ? 25 : 10}
        onClick={() => onSelect(isSelected ? null : spot.id)}
      >
        <Pin
          background={isSelected ? '#D99B38' : '#171411'}
          borderColor={isSelected ? '#0E0C0A' : '#F4EFE6'}
          glyphColor={isSelected ? '#0E0C0A' : '#D99B38'}
          scale={isSelected ? 1.1 : 0.88}
        />
      </AdvancedMarker>

      {isSelected && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={270}
          onCloseClick={() => onSelect(null)}
        >
          <div className="space-y-1.5 p-0.5 text-[#1A1714]">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9E6614]">
              {getCategoryShortLabel(spot.guideCategory)}
            </p>
            <p className="text-sm font-bold leading-tight">{spot.displayName}</p>
            <p className="text-xs leading-snug text-[#635A4E]">
              {spot.address}
            </p>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#635A4E]">
              <span>{formatWalkingDistance(spot.distanceMeters)}</span>
              {spot.rating !== null && (
                <span className="inline-flex items-center gap-1 font-semibold text-[#1A1714]">
                  <Star
                    className="h-3.5 w-3.5 fill-[#9E6614] text-[#9E6614]"
                    aria-hidden="true"
                  />
                  <span>{spot.rating.toFixed(1)}</span>
                </span>
              )}
            </div>
            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onWalkToVenue(spot)}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#9E6614] underline hover:text-[#1A1714]"
              >
                <Footprints className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Walk to No. 58</span>
              </button>
              <a
                href={spot.googleMapsUri}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#635A4E] underline hover:text-[#1A1714]"
              >
                <span>Google Maps</span>
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export interface KangarooGoogleMapProps {
  venuePlace: ResolvedVenuePlace | null;
  venueLookupError: string | null;
  nearbySpots: NearbyNightlifeSpot[];
  selectedSpotId: string | null;
  onSelectSpot: (spotId: string | null) => void;
  pendingRouteRequest: PendingRouteRequest | null;
  onWalkFromSpot: (spot: NearbyNightlifeSpot) => void;
}

export function KangarooGoogleMap({
  venuePlace,
  venueLookupError,
  nearbySpots,
  selectedSpotId,
  onSelectSpot,
  pendingRouteRequest,
  onWalkFromSpot,
}: KangarooGoogleMapProps) {
  const { theme } = useTheme();
  const loadingStatus = useApiLoadingStatus();
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const routesLib = useMapsLibrary('routes');

  const [venueInfoOpen, setVenueInfoOpen] = useState(true);
  const [venueMarkerRef, venueMarker] = useAdvancedMarkerRef();

  // Route & Autocomplete state
  const [originQuery, setOriginQuery] = useState('');
  const [suggestions, setSuggestions] = useState<
    google.maps.places.AutocompleteSuggestion[]
  >([]);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1);
  const [activeOrigin, setActiveOrigin] = useState<RouteOriginPoint | null>(
    null
  );
  const [travelMode, setTravelMode] = useState<TravelModeOption>('WALKING');
  const [routeSummary, setRouteSummary] = useState<ComputedRouteSummary | null>(
    null
  );
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [locatingUser, setLocatingUser] = useState(false);

  const sessionTokenRef =
    useRef<google.maps.places.AutocompleteSessionToken | null>(null);
  const autocompleteTimerRef = useRef<number | null>(null);
  const autocompleteReqIdRef = useRef(0);
  const routeReqIdRef = useRef(0);
  const comboboxRef = useRef<HTMLDivElement | null>(null);
  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const handledNonceRef = useRef<number>(0);
  const isMountedRef = useRef(true);

  const selectedSpot = useMemo(
    () => nearbySpots.find((spot) => spot.id === selectedSpotId) ?? null,
    [nearbySpots, selectedSpotId]
  );

  const clearPolylines = useCallback(() => {
    polylinesRef.current.forEach((polyline) => polyline.setMap(null));
    polylinesRef.current = [];
  }, []);

  // Cleanup route polylines and debounce timer on unmount
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      clearPolylines();
      if (autocompleteTimerRef.current !== null) {
        window.clearTimeout(autocompleteTimerRef.current);
      }
    };
  }, [clearPolylines]);

  // Pan map gently when a NightlifeGuide spot is selected
  useEffect(() => {
    if (!map || !selectedSpot) return;
    map.panTo(selectedSpot.location);
  }, [map, selectedSpot]);

  // Dismiss autocomplete popover when clicking outside the combobox
  useEffect(() => {
    if (suggestions.length === 0) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        comboboxRef.current &&
        !comboboxRef.current.contains(event.target as Node)
      ) {
        setSuggestions([]);
        setActiveSuggestionIndex(-1);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [suggestions.length]);

  const drawRouteOnMap = useCallback(
    (primaryRoute: google.maps.routes.Route) => {
      if (!map) return;
      clearPolylines();
      const newPolylines = primaryRoute.createPolylines();
      newPolylines.forEach((polyline) => {
        polyline.setOptions({
          strokeColor: '#D99B38',
          strokeOpacity: 0.92,
          strokeWeight: 5,
        });
        polyline.setMap(map);
      });
      polylinesRef.current = newPolylines;

      if (primaryRoute.viewport) {
        map.fitBounds(primaryRoute.viewport, 48);
      }
    },
    [map, clearPolylines]
  );

  const computeRoute = useCallback(
    async (origin: RouteOriginPoint, mode: TravelModeOption) => {
      if (!routesLib || !venuePlace) {
        setRouteError('Map routing service is still loading.');
        return;
      }

      const reqId = ++routeReqIdRef.current;
      clearPolylines();
      setRouteError(null);
      setRouteLoading(true);

      try {
        const primaryRoute = await computeVenueRoute(
          routesLib,
          origin,
          venuePlace.location,
          mode
        );

        if (reqId !== routeReqIdRef.current) return;

        if (!primaryRoute) {
          setRouteSummary(null);
          setRouteError('No route found between those points.');
          return;
        }

        drawRouteOnMap(primaryRoute);
        setRouteSummary({
          distanceMeters: primaryRoute.distanceMeters ?? 0,
          durationMillis: primaryRoute.durationMillis ?? 0,
          travelMode: mode,
          originLabel: origin.label,
        });
      } catch (err) {
        if (isMapsQuotaError(err)) {
          triggerMapsQuotaExceeded();
        }
        if (reqId !== routeReqIdRef.current) return;
        setRouteSummary(null);
        setRouteError(
          'Unable to calculate route right now. Try opening directions in Google Maps.'
        );
      } finally {
        if (reqId === routeReqIdRef.current) {
          setRouteLoading(false);
        }
      }
    },
    [routesLib, venuePlace, clearPolylines, drawRouteOnMap]
  );

  // Trigger route preview when initiated from a NightlifeGuide spot card
  useEffect(() => {
    if (
      !pendingRouteRequest ||
      pendingRouteRequest.nonce === handledNonceRef.current ||
      !map ||
      !routesLib ||
      !venuePlace
    ) {
      return;
    }

    handledNonceRef.current = pendingRouteRequest.nonce;
    const reqId = ++routeReqIdRef.current;
    let cancelled = false;

    const runIncomingRoute = async () => {
      clearPolylines();
      await Promise.resolve();
      if (cancelled || reqId !== routeReqIdRef.current) return;

      setOriginQuery(pendingRouteRequest.origin.label);
      setActiveOrigin(pendingRouteRequest.origin);
      setTravelMode(pendingRouteRequest.travelMode);
      setRouteError(null);
      setRouteLoading(true);

      try {
        const primaryRoute = await computeVenueRoute(
          routesLib,
          pendingRouteRequest.origin,
          venuePlace.location,
          pendingRouteRequest.travelMode
        );

        if (cancelled || reqId !== routeReqIdRef.current) return;

        if (!primaryRoute) {
          setRouteSummary(null);
          setRouteError('No route found between those points.');
          return;
        }

        drawRouteOnMap(primaryRoute);
        setRouteSummary({
          distanceMeters: primaryRoute.distanceMeters ?? 0,
          durationMillis: primaryRoute.durationMillis ?? 0,
          travelMode: pendingRouteRequest.travelMode,
          originLabel: pendingRouteRequest.origin.label,
        });
      } catch (err) {
        if (isMapsQuotaError(err)) {
          triggerMapsQuotaExceeded();
        }
        if (!cancelled && reqId === routeReqIdRef.current) {
          setRouteSummary(null);
          setRouteError(
            'Unable to calculate route right now. Try opening directions in Google Maps.'
          );
        }
      } finally {
        if (!cancelled && reqId === routeReqIdRef.current) {
          setRouteLoading(false);
        }
      }
    };

    void runIncomingRoute();

    return () => {
      cancelled = true;
    };
  }, [pendingRouteRequest, map, routesLib, venuePlace, clearPolylines, drawRouteOnMap]);

  const cancelPendingAutocomplete = useCallback(() => {
    autocompleteReqIdRef.current += 1;
    if (autocompleteTimerRef.current !== null) {
      window.clearTimeout(autocompleteTimerRef.current);
      autocompleteTimerRef.current = null;
    }
    setSuggestionsLoading(false);
    setSuggestions([]);
    setActiveSuggestionIndex(-1);
  }, []);

  const handleClearRoute = useCallback(() => {
    routeReqIdRef.current += 1;
    cancelPendingAutocomplete();
    clearPolylines();
    setActiveOrigin(null);
    setRouteSummary(null);
    setRouteError(null);
    setRouteLoading(false);
    setOriginQuery('');
    if (map && venuePlace) {
      map.panTo(venuePlace.location);
      map.setZoom(16);
      setVenueInfoOpen(true);
    }
  }, [cancelPendingAutocomplete, clearPolylines, map, venuePlace]);

  const handleResetView = useCallback(() => {
    onSelectSpot(null);
    if (!map || !venuePlace) return;
    map.panTo(venuePlace.location);
    map.setZoom(16);
    setVenueInfoOpen(true);
  }, [map, venuePlace, onSelectSpot]);

  const handleOriginInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.target.value;
    setOriginQuery(nextValue);
    setRouteError(null);
    setActiveSuggestionIndex(-1);

    const reqId = ++autocompleteReqIdRef.current;
    if (autocompleteTimerRef.current !== null) {
      window.clearTimeout(autocompleteTimerRef.current);
      autocompleteTimerRef.current = null;
    }

    if (!placesLib || nextValue.trim().length < 2) {
      setSuggestions([]);
      setSuggestionsLoading(false);
      return;
    }

    setSuggestionsLoading(true);
    autocompleteTimerRef.current = window.setTimeout(async () => {
      try {
        if (!sessionTokenRef.current) {
          sessionTokenRef.current = new placesLib.AutocompleteSessionToken();
        }

        const request: google.maps.places.AutocompleteRequest = {
          input: nextValue.trim(),
          sessionToken: sessionTokenRef.current,
          includedRegionCodes: ['kh'],
          language: 'en',
          ...(venuePlace
            ? {
                locationBias: {
                  center: venuePlace.location,
                  radius: 25000,
                },
              }
            : {}),
        };

        const res =
          await placesLib.AutocompleteSuggestion.fetchAutocompleteSuggestions(
            request
          );
        if (reqId !== autocompleteReqIdRef.current) return;
        setSuggestions(res.suggestions ?? []);
      } catch (err) {
        if (isMapsQuotaError(err)) {
          triggerMapsQuotaExceeded();
        }
        if (reqId === autocompleteReqIdRef.current) {
          setSuggestions([]);
        }
      } finally {
        if (reqId === autocompleteReqIdRef.current) {
          setSuggestionsLoading(false);
        }
      }
    }, 220);
  };

  const handleSelectSuggestion = async (
    suggestion: google.maps.places.AutocompleteSuggestion
  ) => {
    if (!placesLib || !suggestion.placePrediction) return;

    cancelPendingAutocomplete();
    const reqId = ++routeReqIdRef.current;

    try {
      const place = suggestion.placePrediction.toPlace();
      await place.fetchFields({
        fields: ['displayName', 'formattedAddress', 'location'],
      });
      if (reqId !== routeReqIdRef.current) return;
      sessionTokenRef.current = null;

      if (!place.location) {
        setRouteError('Selected place has no map coordinates.');
        return;
      }

      const label =
        place.displayName ||
        suggestion.placePrediction.text?.text ||
        'Selected location';

      const origin: RouteOriginPoint = {
        label,
        location: {
          lat: place.location.lat(),
          lng: place.location.lng(),
        },
      };

      setOriginQuery(label);
      setActiveOrigin(origin);
      await computeRoute(origin, travelMode);
    } catch (err) {
      sessionTokenRef.current = null;
      if (isMapsQuotaError(err)) {
        triggerMapsQuotaExceeded();
      }
      if (reqId === routeReqIdRef.current) {
        setRouteError('Could not load details for that starting point.');
      }
    }
  };

  const handleOriginKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (suggestions.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveSuggestionIndex((prev) =>
        prev < suggestions.length - 1 ? prev + 1 : 0
      );
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveSuggestionIndex((prev) =>
        prev > 0 ? prev - 1 : suggestions.length - 1
      );
    } else if (event.key === 'Enter' && activeSuggestionIndex >= 0) {
      const targetSuggestion = suggestions[activeSuggestionIndex];
      if (targetSuggestion) {
        event.preventDefault();
        void handleSelectSuggestion(targetSuggestion);
      }
    } else if (event.key === 'Escape') {
      event.preventDefault();
      setSuggestions([]);
      setActiveSuggestionIndex(-1);
    }
  };

  const handleQuickOrigin = async (label: string, query: string) => {
    if (!placesLib) return;
    cancelPendingAutocomplete();
    const reqId = ++routeReqIdRef.current;
    setRouteError(null);
    setRouteLoading(true);

    try {
      const res = await placesLib.Place.searchByText({
        textQuery: query,
        fields: ['displayName', 'location'],
        language: 'en',
        region: 'kh',
        maxResultCount: 1,
        internalUsageAttributionIds: [ATTRIBUTION_ID],
      });

      if (reqId !== routeReqIdRef.current) return;

      const match = res.places?.[0];
      if (!match?.location) {
        setRouteLoading(false);
        setRouteError(`Could not find ${label} on Google Maps.`);
        return;
      }

      const origin: RouteOriginPoint = {
        label: match.displayName ?? label,
        location: {
          lat: match.location.lat(),
          lng: match.location.lng(),
        },
      };

      setOriginQuery(origin.label);
      setActiveOrigin(origin);
      await computeRoute(origin, travelMode);
    } catch (err) {
      if (isMapsQuotaError(err)) {
        triggerMapsQuotaExceeded();
      }
      if (reqId === routeReqIdRef.current) {
        setRouteLoading(false);
        setRouteError(`Unable to load directions from ${label}.`);
      }
    }
  };

  const handleUseMyLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setRouteError('Browser geolocation is unavailable on this device.');
      return;
    }

    cancelPendingAutocomplete();
    const reqId = ++routeReqIdRef.current;
    setRouteError(null);
    setLocatingUser(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (!isMountedRef.current || reqId !== routeReqIdRef.current) return;
        setLocatingUser(false);
        const origin: RouteOriginPoint = {
          label: 'Your current location',
          location: {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          },
        };
        setOriginQuery(origin.label);
        setActiveOrigin(origin);
        void computeRoute(origin, travelMode);
      },
      () => {
        if (!isMountedRef.current || reqId !== routeReqIdRef.current) return;
        setLocatingUser(false);
        setRouteError(
          'Location access was denied. Pick a Phnom Penh landmark or search above instead.'
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleTravelModeChange = (nextMode: TravelModeOption) => {
    setTravelMode(nextMode);
    if (activeOrigin) {
      void computeRoute(activeOrigin, nextMode);
    }
  };

  if (
    loadingStatus === APILoadingStatus.FAILED ||
    loadingStatus === APILoadingStatus.AUTH_FAILURE
  ) {
    return (
      <VenueMapFallbackCard reason="Interactive map tiles could not be initialized. Use the direct Google Maps link below for live navigation." />
    );
  }

  if (venueLookupError) {
    return <VenueMapFallbackCard reason={venueLookupError} />;
  }

  if (!venuePlace) {
    return (
      <div
        aria-busy="true"
        aria-label="Loading live Google Map for Kangaroo Bar"
        className="flex h-[340px] flex-col items-center justify-center gap-3 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] sm:h-[400px]"
      >
        <Loader2
          className="h-5 w-5 animate-spin text-[var(--accent-primary)]"
          aria-hidden="true"
        />
        <p className="font-mono text-xs">
          Loading No. 58, Street 136 on Google Maps…
        </p>
      </div>
    );
  }

  const directionsHref = buildGoogleMapsDirectionsHref(
    activeOrigin,
    venuePlace,
    travelMode
  );

  return (
    <div className="space-y-4">
      {/* Map Frame */}
      <div className="relative overflow-hidden rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="h-[340px] w-full sm:h-[400px]">
          <Map
            mapId="DEMO_MAP_ID"
            defaultCenter={venuePlace.location}
            defaultZoom={16}
            gestureHandling="cooperative"
            colorScheme={
              theme === 'dark' ? ColorScheme.DARK : ColorScheme.LIGHT
            }
            streetViewControl={false}
            mapTypeControl={false}
            fullscreenControl={true}
            internalUsageAttributionIds={[ATTRIBUTION_ID]}
            className="h-full w-full"
          >
            {/* Primary Kangaroo Bar Pin */}
            <AdvancedMarker
              ref={venueMarkerRef}
              position={venuePlace.location}
              title={venuePlace.displayName}
              zIndex={30}
              onClick={() => {
                onSelectSpot(null);
                setVenueInfoOpen((prev) => !prev);
              }}
            >
              <Pin
                background="#D99B38"
                borderColor="#0E0C0A"
                glyphColor="#0E0C0A"
                scale={1.2}
              />
            </AdvancedMarker>

            {/* Filtered Street 136 Guide Pins */}
            {nearbySpots.map((spot) => (
              <NeighborhoodSpotMarker
                key={spot.id}
                spot={spot}
                isSelected={selectedSpotId === spot.id}
                onSelect={(nextId) => {
                  if (nextId !== null) {
                    setVenueInfoOpen(false);
                  }
                  onSelectSpot(nextId);
                }}
                onWalkToVenue={onWalkFromSpot}
              />
            ))}

            {/* Custom Route Origin Pin (when distinct from a nearby spot pin) */}
            {activeOrigin &&
              !nearbySpots.some(
                (spot) =>
                  spot.location.lat === activeOrigin.location.lat &&
                  spot.location.lng === activeOrigin.location.lng
              ) && (
                <AdvancedMarker
                  position={activeOrigin.location}
                  title={activeOrigin.label}
                  zIndex={22}
                >
                  <Pin
                    background="#0E0C0A"
                    borderColor="#D99B38"
                    glyphColor="#F4EFE6"
                    scale={0.95}
                  />
                </AdvancedMarker>
              )}

            {venueInfoOpen && !selectedSpot && venueMarker && (
              <InfoWindow
                anchor={venueMarker}
                maxWidth={260}
                onCloseClick={() => setVenueInfoOpen(false)}
              >
                <div className="space-y-1.5 p-0.5 text-[#1A1714]">
                  <p className="text-sm font-bold leading-tight">
                    {venuePlace.displayName}
                  </p>
                  {venuePlace.categoryLabel && (
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9E6614]">
                      {venuePlace.categoryLabel}
                    </p>
                  )}
                  <p className="text-xs leading-snug text-[#635A4E]">
                    {venuePlace.formattedAddress}
                  </p>
                  {venuePlace.rating !== null && (
                    <p className="flex items-center gap-1 text-xs font-semibold text-[#1A1714]">
                      <Star
                        className="h-3.5 w-3.5 fill-[#9E6614] text-[#9E6614]"
                        aria-hidden="true"
                      />
                      <span>{venuePlace.rating.toFixed(1)}</span>
                      {venuePlace.userRatingCount !== null && (
                        <span className="text-[#635A4E]">
                          ({venuePlace.userRatingCount})
                        </span>
                      )}
                    </p>
                  )}
                  <a
                    href={venuePlace.googleMapsUri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 pt-1 text-xs font-bold text-[#9E6614] underline hover:text-[#1A1714]"
                  >
                    <span>View on Google Maps</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </InfoWindow>
            )}
          </Map>
        </div>

        {/* Floating Quick Center Button */}
        <button
          type="button"
          onClick={handleResetView}
          aria-label="Center map on Kangaroo Bar"
          className="absolute bottom-3 left-3 inline-flex min-h-11 items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95 px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] backdrop-blur-sm transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
        >
          <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
          <span>Center Pin</span>
        </button>
      </div>

      {/* Interactive Route & Directions Planner (Places Autocomplete + Routes API) */}
      <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-wider text-[var(--text-primary)]">
            <Navigation
              className="h-3.5 w-3.5 text-[var(--accent-primary)]"
              strokeWidth={1.6}
              aria-hidden="true"
            />
            <span>Preview Route to No. {VENUE.streetNumber}</span>
          </div>

          {activeOrigin && (
            <button
              type="button"
              onClick={handleClearRoute}
              className="inline-flex min-h-11 items-center gap-1 px-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear route</span>
            </button>
          )}
        </div>

        {/* Starting Point Search + Use My Location */}
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <div ref={comboboxRef} className="relative flex-1">
            <label htmlFor="route-origin-input" className="sr-only">
              Starting hotel, landmark, or street in Phnom Penh
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]"
              strokeWidth={1.6}
              aria-hidden="true"
            />
            <input
              id="route-origin-input"
              type="text"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={suggestions.length > 0}
              aria-controls="route-origin-suggestions"
              aria-activedescendant={
                activeSuggestionIndex >= 0
                  ? `route-origin-option-${activeSuggestionIndex}`
                  : undefined
              }
              value={originQuery}
              onChange={handleOriginInputChange}
              onKeyDown={handleOriginKeyDown}
              placeholder="Starting hotel, landmark, or street…"
              autoComplete="off"
              className="min-h-11 w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] pl-9 pr-10 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent-primary)] focus:outline-none sm:text-sm"
            />
            {suggestionsLoading ? (
              <Loader2
                className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-[var(--text-secondary)]"
                aria-hidden="true"
              />
            ) : originQuery.length > 0 ? (
              <button
                type="button"
                aria-label="Clear starting location"
                onClick={() => {
                  cancelPendingAutocomplete();
                  setOriginQuery('');
                  setRouteError(null);
                }}
                className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}

            {suggestions.length > 0 && (
              <ul
                id="route-origin-suggestions"
                role="listbox"
                aria-label="Place suggestions"
                className="absolute left-0 right-0 top-full z-20 max-h-56 overflow-y-auto rounded-b-md border border-t-0 border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
              >
                {suggestions.map((suggestion, index) => {
                  const text = suggestion.placePrediction?.text?.text;
                  if (!text) return null;
                  const isHighlighted = activeSuggestionIndex === index;
                  return (
                    <li key={`${text}-${index}`} role="presentation">
                      <button
                        id={`route-origin-option-${index}`}
                        type="button"
                        role="option"
                        aria-selected={isHighlighted}
                        onMouseEnter={() => setActiveSuggestionIndex(index)}
                        onClick={() => void handleSelectSuggestion(suggestion)}
                        className={`flex min-h-11 w-full items-center gap-2 border-b border-[var(--border-hairline)] px-3 py-2 text-left text-xs text-[var(--text-primary)] transition-colors last:border-b-0 hover:bg-[var(--bg-surface)] ${
                          isHighlighted ? 'bg-[var(--bg-surface)]' : ''
                        }`}
                      >
                        <MapPin
                          className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]"
                          aria-hidden="true"
                        />
                        <span className="truncate">{text}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <button
            type="button"
            onClick={handleUseMyLocation}
            disabled={locatingUser}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] disabled:opacity-60"
          >
            {locatingUser ? (
              <Loader2
                className="h-3.5 w-3.5 animate-spin text-[var(--accent-primary)]"
                aria-hidden="true"
              />
            ) : (
              <Crosshair
                className="h-3.5 w-3.5 text-[var(--accent-primary)]"
                strokeWidth={1.6}
                aria-hidden="true"
              />
            )}
            <span>Use my location</span>
          </button>
        </div>

        {/* Quick Phnom Penh Landmarks + Travel Mode */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 font-mono text-[11px] text-[var(--text-secondary)]">
              From:
            </span>
            {QUICK_ORIGIN_QUERIES.map((spot) => (
              <button
                key={spot.label}
                type="button"
                onClick={() => void handleQuickOrigin(spot.label, spot.query)}
                className="min-h-11 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
              >
                {spot.label}
              </button>
            ))}
          </div>

          <div
            role="group"
            aria-label="Travel mode"
            className="inline-flex overflow-hidden rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
          >
            {(
              [
                { id: 'WALKING', label: 'Walk', Icon: Footprints },
                { id: 'TWO_WHEELER', label: 'Moto', Icon: Bike },
                { id: 'DRIVING', label: 'Car / Tuk', Icon: Car },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = travelMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleTravelModeChange(id)}
                  className={`inline-flex min-h-11 items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                    active
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-ink)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Route Result / Status */}
        {routeLoading && (
          <div className="mt-3 flex items-center gap-2 border-t border-[var(--border-hairline)] pt-3 text-xs text-[var(--text-secondary)]">
            <Loader2
              className="h-3.5 w-3.5 animate-spin text-[var(--accent-primary)]"
              aria-hidden="true"
            />
            <span>Calculating live route…</span>
          </div>
        )}

        {routeError && (
          <p
            role="status"
            className="mt-3 border-t border-[var(--border-hairline)] pt-3 text-xs font-medium"
            style={{ color: 'var(--danger)' }}
          >
            {routeError}
          </p>
        )}

        {routeSummary && !routeLoading && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-3">
            <div className="space-y-0.5">
              <p className="font-mono text-xs font-semibold tabular-nums text-[var(--text-primary)]">
                {formatDuration(routeSummary.durationMillis)} ·{' '}
                {formatDistance(routeSummary.distanceMeters)}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                From {routeSummary.originLabel} to {venuePlace.displayName}
              </p>
            </div>

            <a
              href={directionsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-[var(--accent-primary)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-primary)] transition-colors hover:bg-[var(--accent-primary)] hover:text-[var(--accent-ink)]"
            >
              <span>Start Navigation</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
