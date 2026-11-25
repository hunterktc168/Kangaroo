export type GuideCategoryId =
  | 'all'
  | 'cocktail-bars'
  | 'late-night-eats'
  | 'live-music-rooftops'
  | 'riverside-cafes';

export type NightlifeSortMode = 'popular' | 'closest';

export interface GuideCategoryTab {
  id: GuideCategoryId;
  label: string;
}

export const GUIDE_CATEGORIES: readonly GuideCategoryTab[] = [
  { id: 'all', label: 'All Spots' },
  { id: 'cocktail-bars', label: 'Bars & Cocktails' },
  { id: 'late-night-eats', label: 'Late-Night Eats' },
  { id: 'live-music-rooftops', label: 'Live Music & Rooftops' },
  { id: 'riverside-cafes', label: 'Riverside Cafes' },
] as const;

export interface ResolvedVenuePlace {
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

export interface NearbyNightlifeSpot {
  id: string;
  displayName: string;
  address: string;
  location: google.maps.LatLngLiteral;
  googleMapsUri: string;
  primaryTypeLabel: string;
  guideCategory: Exclude<GuideCategoryId, 'all'>;
  rating: number | null;
  userRatingCount: number | null;
  distanceMeters: number;
}

export interface RouteOriginPoint {
  label: string;
  location: google.maps.LatLngLiteral;
}

export type TravelModeOption = 'WALKING' | 'DRIVING' | 'TWO_WHEELER';

export interface PendingRouteRequest {
  origin: RouteOriginPoint;
  travelMode: TravelModeOption;
  nonce: number;
}

export const STREET_136_MAPS_SEARCH_URL =
  'https://www.google.com/maps/search/?api=1&query=bars+and+restaurants+near+Street+136+Phnom+Penh+Cambodia';

export function haversineDistanceMeters(
  a: google.maps.LatLngLiteral,
  b: google.maps.LatLngLiteral
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const earthRadiusMeters = 6371000;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);

  const h =
    sinDLat * sinDLat +
    Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  return Math.round(2 * earthRadiusMeters * Math.asin(Math.sqrt(h)));
}

export function formatWalkingDistance(meters: number): string {
  if (meters < 1000) {
    return `${meters} m from No. 58`;
  }
  return `${(meters / 1000).toFixed(1)} km from No. 58`;
}

export function classifyNightlifeCategory(
  place: google.maps.places.Place,
  forcedCategory?: Exclude<GuideCategoryId, 'all'>
): Exclude<GuideCategoryId, 'all'> {
  if (forcedCategory) {
    return forcedCategory;
  }

  const name = (place.displayName ?? '').toLowerCase();
  const primaryType = (place.primaryType ?? '').toLowerCase();
  const allTypes = (place.types ?? []).map((t) => t.toLowerCase());

  if (
    name.includes('rooftop') ||
    name.includes('sky') ||
    name.includes('live') ||
    name.includes('music') ||
    name.includes('jazz') ||
    name.includes('acoustic') ||
    primaryType === 'night_club' ||
    primaryType === 'performing_arts_theater' ||
    primaryType === 'event_venue' ||
    allTypes.includes('night_club') ||
    allTypes.includes('live_music_venue')
  ) {
    return 'live-music-rooftops';
  }

  if (
    primaryType === 'cafe' ||
    primaryType === 'coffee_shop' ||
    primaryType === 'tea_house' ||
    primaryType === 'bakery' ||
    allTypes.includes('cafe') ||
    allTypes.includes('coffee_shop')
  ) {
    return 'riverside-cafes';
  }

  if (
    primaryType === 'restaurant' ||
    primaryType === 'meal_takeaway' ||
    primaryType === 'fast_food_restaurant' ||
    primaryType.endsWith('_restaurant') ||
    allTypes.includes('restaurant')
  ) {
    return 'late-night-eats';
  }

  return 'cocktail-bars';
}

export function mapGooglePlaceToSpot(
  place: google.maps.places.Place,
  venueCenter: google.maps.LatLngLiteral,
  forcedCategory?: Exclude<GuideCategoryId, 'all'>
): NearbyNightlifeSpot | null {
  if (!place.id || !place.location || !place.displayName) {
    return null;
  }

  const location: google.maps.LatLngLiteral = {
    lat: place.location.lat(),
    lng: place.location.lng(),
  };

  const guideCategory = classifyNightlifeCategory(place, forcedCategory);
  const categoryLabelMap: Record<Exclude<GuideCategoryId, 'all'>, string> = {
    'cocktail-bars': 'Bar & Lounge',
    'late-night-eats': 'Late-Night Eats',
    'live-music-rooftops': 'Live Music & Rooftop',
    'riverside-cafes': 'Riverside Cafe',
  };

  return {
    id: place.id,
    displayName: place.displayName,
    address:
      place.shortFormattedAddress ||
      place.formattedAddress ||
      'Street 136 area, Phnom Penh',
    location,
    googleMapsUri:
      place.googleMapsURI ||
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${place.displayName} Phnom Penh`
      )}`,
    primaryTypeLabel:
      place.primaryTypeDisplayName || categoryLabelMap[guideCategory],
    guideCategory,
    rating: typeof place.rating === 'number' ? place.rating : null,
    userRatingCount:
      typeof place.userRatingCount === 'number' ? place.userRatingCount : null,
    distanceMeters: haversineDistanceMeters(venueCenter, location),
  };
}

export function getCategoryShortLabel(
  category: Exclude<GuideCategoryId, 'all'>
): string {
  switch (category) {
    case 'cocktail-bars':
      return 'Bars & Cocktails';
    case 'late-night-eats':
      return 'Late-Night Eats';
    case 'live-music-rooftops':
      return 'Live Music & Rooftops';
    case 'riverside-cafes':
      return 'Riverside Cafes';
  }
}
