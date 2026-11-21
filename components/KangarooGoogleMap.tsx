'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from 'react';
import {
  APILoadingStatus,
  APIProvider,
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
import { VENUE } from '@/lib/venue';
import { useTheme } from './ThemeProvider';
import {
  isMapsQuotaError,
  triggerMapsQuotaExceeded,
  useMapsQuotaExceeded,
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

type TravelModeOption = 'WALKING' | 'DRIVING' | 'TWO_WHEELER';

interface ResolvedVenuePlace {
  id: string;
  displayName: string;
  formattedAddress: string;
  location: google.maps.LatLngLiteral;
  viewport: google.maps.LatLngBounds | null;
  googleMapsUri: string;
  categoryLabel: string | null;
  rating: number | null;
  userRatingCount: number | null;
}

interface RouteOriginPoint {
  label: string;
  location: google.maps.LatLngLiteral;
}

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
    : encodeURIComponent(VENUE.fullAddress);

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

function VenueMapFallbackCard({ reason }: { reason: string }) {
  return (
    <div className="flex h-[340px] flex-col justify-between border border-[var(--line)] bg-[var(--surface)] p-6 sm:h-[400px]">
      <div className="flex items-start justify-between gap-4">
        <div className="flex h-10 w-10 items-center justify-center border border-[var(--accent)] text-[var(--accent)]">
          <MapPin className="h-4 w-4" aria-hidden="true" />
        </div>
        <span className="border border-[var(--line)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--muted)]">
          Phnom Penh · KH
        </span>
      </div>

      <div>
        <p className="text-base font-bold text-[var(--text)]">{VENUE.name}</p>
        <p className="mt-1 text-sm text-[var(--muted)]">{VENUE.fullAddress}</p>
        <p className="mt-3 text-xs leading-relaxed text-[var(--muted)]">
          {reason}
        </p>
      </div>

      <a
        href={VENUE.mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 w-fit items-center gap-2 bg-[var(--accent)] px-4 py-2.5 text-xs font-bold tracking-wide text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)]"
      >
        <span>Open in Google Maps</span>
        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
      </a>
    </div>
  );
}

function InteractiveVenueMapInner({
  onVenueResolved,
}: {
  onVenueResolved?: (venue: ResolvedVenuePlace) => void;
}) {
  const { theme } = useTheme();
  const loadingStatus = useApiLoadingStatus();
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const routesLib = useMapsLibrary('routes');

  const [venuePlace, setVenuePlace] = useState<ResolvedVenuePlace | null>(null);
  const [venueLookupError, setVenueLookupError] = useState<string | null>(null);
  const [infoOpen, setInfoOpen] = useState(true);
  const [venueMarkerRef, venueMarker] = useAdvancedMarkerRef();

  // Route & Autocomplete state
  const [originQuery, setOriginQuery] = useState('');
  const [suggestions, setSuggestions] = useState<
    google.maps.places.AutocompleteSuggestion[]
  >([]);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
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
  const polylinesRef = useRef<google.maps.Polyline[]>([]);

  const clearPolylines = useCallback(() => {
    polylinesRef.current.forEach((polyline) => polyline.setMap(null));
    polylinesRef.current = [];
  }, []);

  // Resolve Kangaroo Bar strictly from Google Maps Platform Places API (New)
  useEffect(() => {
    if (!placesLib || venuePlace) return;

    let cancelled = false;

    const resolveVenue = async () => {
      const queries = [
        'Kangaroo Bar, Street 136, Phnom Penh, Cambodia',
        'No. 58, Street 136, Phnom Penh, Cambodia',
      ];

      const fields = [
        'id',
        'displayName',
        'formattedAddress',
        'location',
        'viewport',
        'googleMapsURI',
        'primaryTypeDisplayName',
        'rating',
        'userRatingCount',
      ];

      for (const textQuery of queries) {
        try {
          const response = await placesLib.Place.searchByText({
            textQuery,
            fields,
            language: 'en',
            region: 'kh',
            maxResultCount: 1,
            internalUsageAttributionIds: [ATTRIBUTION_ID],
          });

          const match = response.places?.[0];
          if (match?.location && !cancelled) {
            const resolved: ResolvedVenuePlace = {
              id: match.id ?? '',
              displayName: match.displayName ?? VENUE.name,
              formattedAddress: match.formattedAddress ?? VENUE.fullAddress,
              location: {
                lat: match.location.lat(),
                lng: match.location.lng(),
              },
              viewport: match.viewport ?? null,
              googleMapsUri: match.googleMapsURI ?? VENUE.mapsUrl,
              categoryLabel: match.primaryTypeDisplayName ?? null,
              rating: typeof match.rating === 'number' ? match.rating : null,
              userRatingCount:
                typeof match.userRatingCount === 'number'
                  ? match.userRatingCount
                  : null,
            };
            setVenuePlace(resolved);
            setVenueLookupError(null);
            onVenueResolved?.(resolved);
            return;
          }
        } catch (err) {
          if (isMapsQuotaError(err)) {
            triggerMapsQuotaExceeded();
          }
          if (!cancelled) {
            setVenueLookupError(
              'Unable to resolve live venue coordinates right now.'
            );
          }
          return;
        }
      }

      if (!cancelled) {
        setVenueLookupError(
          'Venue location could not be matched on Google Maps.'
        );
      }
    };

    void resolveVenue();

    return () => {
      cancelled = true;
    };
  }, [placesLib, venuePlace, onVenueResolved]);

  // Cleanup route polylines and debounce timer on unmount
  useEffect(() => {
    return () => {
      clearPolylines();
      if (autocompleteTimerRef.current !== null) {
        window.clearTimeout(autocompleteTimerRef.current);
      }
    };
  }, [clearPolylines]);

  const computeRoute = useCallback(
    async (origin: RouteOriginPoint, mode: TravelModeOption) => {
      if (!routesLib || !venuePlace) {
        setRouteError('Map routing service is still loading.');
        return;
      }

      clearPolylines();
      setRouteError(null);
      setRouteLoading(true);

      try {
        const response = await routesLib.Route.computeRoutes({
          origin: origin.location,
          destination: venuePlace.location,
          travelMode: mode,
          fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
          language: 'en',
          region: 'kh',
          internalUsageAttributionIds: [ATTRIBUTION_ID],
        });

        const primaryRoute = response.routes?.[0];
        if (!primaryRoute) {
          setRouteSummary(null);
          setRouteError('No route found between those points.');
          return;
        }

        if (map) {
          const newPolylines = primaryRoute.createPolylines();
          newPolylines.forEach((polyline) => {
            polyline.setOptions({
              strokeColor: '#fe5330',
              strokeOpacity: 0.92,
              strokeWeight: 5,
            });
            polyline.setMap(map);
          });
          polylinesRef.current = newPolylines;

          if (primaryRoute.viewport) {
            map.fitBounds(primaryRoute.viewport, 48);
          }
        }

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
        setRouteSummary(null);
        setRouteError(
          'Unable to calculate route right now. Try opening directions in Google Maps.'
        );
      } finally {
        setRouteLoading(false);
      }
    },
    [routesLib, venuePlace, clearPolylines, map]
  );

  const handleClearRoute = useCallback(() => {
    clearPolylines();
    setActiveOrigin(null);
    setRouteSummary(null);
    setRouteError(null);
    setOriginQuery('');
    setSuggestions([]);
    if (map && venuePlace) {
      map.panTo(venuePlace.location);
      map.setZoom(16);
      setInfoOpen(true);
    }
  }, [clearPolylines, map, venuePlace]);

  const handleResetView = useCallback(() => {
    if (!map || !venuePlace) return;
    map.panTo(venuePlace.location);
    map.setZoom(16);
    setInfoOpen(true);
  }, [map, venuePlace]);

  const handleOriginInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.target.value;
    setOriginQuery(nextValue);
    setRouteError(null);

    if (autocompleteTimerRef.current !== null) {
      window.clearTimeout(autocompleteTimerRef.current);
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
        setSuggestions(res.suggestions ?? []);
      } catch (err) {
        if (isMapsQuotaError(err)) {
          triggerMapsQuotaExceeded();
        }
        setSuggestions([]);
      } finally {
        setSuggestionsLoading(false);
      }
    }, 220);
  };

  const handleSelectSuggestion = async (
    suggestion: google.maps.places.AutocompleteSuggestion
  ) => {
    if (!placesLib || !suggestion.placePrediction) return;

    try {
      const place = suggestion.placePrediction.toPlace();
      await place.fetchFields({
        fields: ['displayName', 'formattedAddress', 'location'],
      });
      sessionTokenRef.current = null;
      setSuggestions([]);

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
      setRouteError('Could not load details for that starting point.');
    }
  };

  const handleQuickOrigin = async (label: string, query: string) => {
    if (!placesLib) return;
    setRouteError(null);
    setSuggestions([]);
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
      setRouteLoading(false);
      if (isMapsQuotaError(err)) {
        triggerMapsQuotaExceeded();
      }
      setRouteError(`Unable to load directions from ${label}.`);
    }
  };

  const handleUseMyLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setRouteError('Browser geolocation is unavailable on this device.');
      return;
    }

    setRouteError(null);
    setSuggestions([]);
    setLocatingUser(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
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
        className="flex h-[340px] flex-col items-center justify-center gap-3 border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] sm:h-[400px]"
      >
        <Loader2
          className="h-5 w-5 animate-spin text-[var(--accent)]"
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
      <div className="relative overflow-hidden border border-[var(--line)] bg-[var(--surface)]">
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
            <AdvancedMarker
              ref={venueMarkerRef}
              position={venuePlace.location}
              title={venuePlace.displayName}
              onClick={() => setInfoOpen((prev) => !prev)}
            >
              <Pin
                background="#fe5330"
                borderColor="#171315"
                glyphColor="#fff8f1"
                scale={1.15}
              />
            </AdvancedMarker>

            {activeOrigin && (
              <AdvancedMarker
                position={activeOrigin.location}
                title={activeOrigin.label}
              >
                <Pin
                  background="#171315"
                  borderColor="#fe5330"
                  glyphColor="#f6eddb"
                  scale={0.95}
                />
              </AdvancedMarker>
            )}

            {infoOpen && venueMarker && (
              <InfoWindow
                anchor={venueMarker}
                maxWidth={260}
                onCloseClick={() => setInfoOpen(false)}
              >
                <div className="space-y-1.5 p-0.5 text-[#171315]">
                  <p className="text-sm font-bold leading-tight">
                    {venuePlace.displayName}
                  </p>
                  {venuePlace.categoryLabel && (
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#be3012]">
                      {venuePlace.categoryLabel}
                    </p>
                  )}
                  <p className="text-xs leading-snug text-[#4e4643]">
                    {venuePlace.formattedAddress}
                  </p>
                  {venuePlace.rating !== null && (
                    <p className="flex items-center gap-1 text-xs font-semibold text-[#171315]">
                      <Star
                        className="h-3.5 w-3.5 fill-[#fe5330] text-[#fe5330]"
                        aria-hidden="true"
                      />
                      <span>{venuePlace.rating.toFixed(1)}</span>
                      {venuePlace.userRatingCount !== null && (
                        <span className="text-[#4e4643]">
                          ({venuePlace.userRatingCount})
                        </span>
                      )}
                    </p>
                  )}
                  <a
                    href={venuePlace.googleMapsUri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 pt-1 text-xs font-bold text-[#be3012] underline hover:text-[#171315]"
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
          className="absolute bottom-3 left-3 inline-flex min-h-10 items-center gap-1.5 border border-[var(--line)] bg-[var(--bg)]/95 px-3 py-2 text-xs font-semibold text-[var(--text)] shadow-sm backdrop-blur-sm transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Center Pin</span>
        </button>
      </div>

      {/* Interactive Route & Directions Planner (Places Autocomplete + Routes API) */}
      <div className="border border-[var(--line)] bg-[var(--surface-elevated)] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text)]">
            <Navigation
              className="h-3.5 w-3.5 text-[var(--accent)]"
              aria-hidden="true"
            />
            <span>Preview Route to No. {VENUE.streetNumber}</span>
          </div>

          {activeOrigin && (
            <button
              type="button"
              onClick={handleClearRoute}
              className="inline-flex min-h-9 items-center gap-1 text-xs font-semibold text-[var(--muted)] hover:text-[var(--accent)]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear route</span>
            </button>
          )}
        </div>

        {/* Starting Point Search + Use My Location */}
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <label htmlFor="route-origin-input" className="sr-only">
              Starting hotel, landmark, or street in Phnom Penh
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]"
              aria-hidden="true"
            />
            <input
              id="route-origin-input"
              type="text"
              value={originQuery}
              onChange={handleOriginInputChange}
              placeholder="Starting hotel, landmark, or street…"
              autoComplete="off"
              className="min-h-11 w-full border border-[var(--line)] bg-[var(--bg)] pl-9 pr-9 text-xs text-[var(--text)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none sm:text-sm"
            />
            {suggestionsLoading && (
              <Loader2
                className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-[var(--muted)]"
                aria-hidden="true"
              />
            )}

            {suggestions.length > 0 && (
              <ul
                role="listbox"
                aria-label="Place suggestions"
                className="absolute left-0 right-0 top-full z-20 max-h-56 overflow-y-auto border border-t-0 border-[var(--line)] bg-[var(--bg)] shadow-lg"
              >
                {suggestions.map((suggestion, index) => {
                  const text = suggestion.placePrediction?.text?.text;
                  if (!text) return null;
                  return (
                    <li key={`${text}-${index}`}>
                      <button
                        type="button"
                        onClick={() => void handleSelectSuggestion(suggestion)}
                        className="flex min-h-11 w-full items-center gap-2 border-b border-[var(--line)] px-3 py-2 text-left text-xs text-[var(--text)] transition-colors last:border-b-0 hover:bg-[var(--surface)]"
                      >
                        <MapPin
                          className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]"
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
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-xs font-semibold text-[var(--text)] transition-colors hover:border-[var(--accent)] disabled:opacity-60"
          >
            {locatingUser ? (
              <Loader2
                className="h-3.5 w-3.5 animate-spin text-[var(--accent)]"
                aria-hidden="true"
              />
            ) : (
              <Crosshair
                className="h-3.5 w-3.5 text-[var(--accent)]"
                aria-hidden="true"
              />
            )}
            <span>Use my location</span>
          </button>
        </div>

        {/* Quick Phnom Penh Landmarks + Travel Mode */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 font-mono text-[11px] text-[var(--muted)]">
              From:
            </span>
            {QUICK_ORIGIN_QUERIES.map((spot) => (
              <button
                key={spot.label}
                type="button"
                onClick={() => void handleQuickOrigin(spot.label, spot.query)}
                className="min-h-9 border border-[var(--line)] bg-[var(--bg)] px-2.5 py-1 text-xs font-medium text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                {spot.label}
              </button>
            ))}
          </div>

          <div
            role="group"
            aria-label="Travel mode"
            className="inline-flex border border-[var(--line)] bg-[var(--bg)]"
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
                  className={`inline-flex min-h-9 items-center gap-1.5 px-2.5 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'text-[var(--muted)] hover:text-[var(--text)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Route Result / Status */}
        {routeLoading && (
          <div className="mt-3 flex items-center gap-2 border-t border-[var(--line)] pt-3 text-xs text-[var(--muted)]">
            <Loader2
              className="h-3.5 w-3.5 animate-spin text-[var(--accent)]"
              aria-hidden="true"
            />
            <span>Calculating live route…</span>
          </div>
        )}

        {routeError && (
          <p
            role="status"
            className="mt-3 border-t border-[var(--line)] pt-3 text-xs text-[var(--accent)]"
          >
            {routeError}
          </p>
        )}

        {routeSummary && !routeLoading && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-3">
            <div className="space-y-0.5">
              <p className="font-mono text-xs font-bold tabular-nums text-[var(--text)]">
                {formatDuration(routeSummary.durationMillis)} ·{' '}
                {formatDistance(routeSummary.distanceMeters)}
              </p>
              <p className="text-xs text-[var(--muted)]">
                From {routeSummary.originLabel} to {venuePlace.displayName}
              </p>
            </div>

            <a
              href={directionsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-1.5 border border-[var(--accent)] px-3 py-1.5 text-xs font-bold text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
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

export function KangarooGoogleMap({
  apiKey,
  onVenueResolved,
}: {
  apiKey?: string;
  onVenueResolved?: (venue: ResolvedVenuePlace) => void;
}) {
  const quotaExceeded = useMapsQuotaExceeded();
  const runtimeGlobalKey =
    typeof globalThis !== 'undefined'
      ? (globalThis as { GOOGLE_MAPS_API_KEY?: string }).GOOGLE_MAPS_API_KEY
      : undefined;

  const resolvedApiKey =
    apiKey ||
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ||
    runtimeGlobalKey ||
    '';

  if (quotaExceeded) {
    return (
      <VenueMapFallbackCard reason="Live Google Maps quota has been reached for this preview. Use the Google Maps link below to open directions directly." />
    );
  }

  if (!resolvedApiKey) {
    return (
      <VenueMapFallbackCard reason="Google Maps API key is not configured in this environment yet. Use the direct Google Maps link below for live directions." />
    );
  }

  return (
    <APIProvider
      apiKey={resolvedApiKey}
      language="en"
      region="KH"
      libraries={['places', 'marker', 'routes']}
    >
      <InteractiveVenueMapInner onVenueResolved={onVenueResolved} />
    </APIProvider>
  );
}

export type { ResolvedVenuePlace };
