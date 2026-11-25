import {
  mapGooglePlaceToSpot,
  type GuideCategoryId,
  type NearbyNightlifeSpot,
  type ResolvedVenuePlace,
  type RouteOriginPoint,
  type TravelModeOption,
} from '@/lib/neighborhood';
import { VENUE } from '@/lib/venue';

const ATTRIBUTION_ID = 'gmp_mcp_codeassist_v1_aistudio';

// Street 136 / Daun Penh anchor used to parallelize nearby spot discovery with text resolution
export const STREET_136_FALLBACK_CENTER: google.maps.LatLngLiteral = {
  lat: 11.5734,
  lng: 104.9261,
};

export const SPOT_PLACE_FIELDS = [
  'id',
  'displayName',
  'shortFormattedAddress',
  'formattedAddress',
  'location',
  'googleMapsURI',
  'primaryType',
  'primaryTypeDisplayName',
  'types',
  'rating',
  'userRatingCount',
] as const;

export async function resolveVenueAnchor(
  placesLib: google.maps.PlacesLibrary
): Promise<ResolvedVenuePlace | null> {
  const venueQueries = [
    'Kangaroo Bar, Street 136, Phnom Penh, Cambodia',
    'No. 58, Street 136, Phnom Penh, Cambodia',
  ];

  const venueFields = [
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

  for (const textQuery of venueQueries) {
    const response = await placesLib.Place.searchByText({
      textQuery,
      fields: venueFields,
      language: 'en',
      region: 'kh',
      maxResultCount: 1,
      internalUsageAttributionIds: [ATTRIBUTION_ID],
    });

    const match = response.places?.[0];
    if (match?.location) {
      return {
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
    }
  }

  return null;
}

export async function fetchNearbyStreet136Spots(
  placesLib: google.maps.PlacesLibrary,
  center: google.maps.LatLngLiteral,
  excludeVenueId?: string
): Promise<NearbyNightlifeSpot[]> {
  const nearbyRes = await placesLib.Place.searchNearby({
    locationRestriction: {
      center,
      radius: 650,
    },
    includedTypes: ['bar', 'night_club', 'pub', 'restaurant', 'cafe'],
    maxResultCount: 16,
    rankPreference: 'POPULARITY',
    fields: [...SPOT_PLACE_FIELDS],
    language: 'en',
    region: 'kh',
    internalUsageAttributionIds: [ATTRIBUTION_ID],
  });

  const seenIds: Record<string, true> = {};
  if (excludeVenueId) {
    seenIds[excludeVenueId] = true;
  }

  const mapped: NearbyNightlifeSpot[] = [];
  for (const place of nearbyRes.places ?? []) {
    if (!place.id || seenIds[place.id]) continue;
    const lowerName = (place.displayName ?? '').toLowerCase();
    if (lowerName.includes('kangaroo bar')) {
      seenIds[place.id] = true;
      continue;
    }
    const spot = mapGooglePlaceToSpot(place, center);
    if (spot) {
      seenIds[spot.id] = true;
      mapped.push(spot);
    }
  }

  return mapped;
}

export async function fetchCategoryRefinementSpots(
  placesLib: google.maps.PlacesLibrary,
  center: google.maps.LatLngLiteral,
  category: Exclude<GuideCategoryId, 'all'>,
  existingSpotIds: Record<string, true>
): Promise<NearbyNightlifeSpot[]> {
  const res = await placesLib.Place.searchByText({
    textQuery: 'live music rooftop bar near Street 136 Phnom Penh',
    fields: [...SPOT_PLACE_FIELDS],
    locationBias: {
      center,
      radius: 900,
    },
    maxResultCount: 6,
    language: 'en',
    region: 'kh',
    internalUsageAttributionIds: [ATTRIBUTION_ID],
  });

  const added: NearbyNightlifeSpot[] = [];
  for (const place of res.places ?? []) {
    if (!place.id || existingSpotIds[place.id]) continue;
    const lowerName = (place.displayName ?? '').toLowerCase();
    if (lowerName.includes('kangaroo bar')) continue;
    const mapped = mapGooglePlaceToSpot(place, center, category);
    if (mapped) {
      existingSpotIds[mapped.id] = true;
      added.push(mapped);
    }
  }

  return added;
}

export async function computeVenueRoute(
  routesLib: google.maps.RoutesLibrary,
  origin: RouteOriginPoint,
  destination: google.maps.LatLngLiteral,
  travelMode: TravelModeOption
) {
  const response = await routesLib.Route.computeRoutes({
    origin: origin.location,
    destination,
    travelMode,
    fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
    language: 'en',
    region: 'kh',
    internalUsageAttributionIds: [ATTRIBUTION_ID],
  });

  return response.routes?.[0] ?? null;
}
