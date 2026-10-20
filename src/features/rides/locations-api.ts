import { env } from '@/config/env';

export type Coordinates = {
  latitude: number;
  longitude: number;
};

type AutocompleteOptions = {
  location?: Coordinates;
  signal?: AbortSignal;
  types?: string;
};

export type PlaceSuggestion = {
  placeId: string;
  title: string;
  subtitle: string;
  address: string;
  coordinates: Coordinates;
};

type MapboxFeature = {
  id: string;
  geometry: {
    coordinates: [number, number];
    type: 'Point';
  };
  properties: {
    mapbox_id?: string;
    feature_type?: string;
    name?: string;
    name_preferred?: string;
    full_address?: string;
    place_formatted?: string;
    context?: {
      address?: { address_number?: string; street_name?: string };
      street?: { name?: string };
    };
  };
};

type MapboxGeocodingResponse = {
  features: MapboxFeature[];
};

const MAPBOX_GEOCODING_URL = 'https://api.mapbox.com/search/geocode/v6/forward';
const MAPBOX_REVERSE_GEOCODING_URL = 'https://api.mapbox.com/search/geocode/v6/reverse';

export class MapboxLocationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MapboxLocationError';
  }
}

// Mapbox sometimes names an address by its house number alone ("90"), which tells a driver nothing.
const BARE_NUMBER = /^\s*\d+[a-z]?\s*$/i;

function featureTitle(properties: MapboxFeature['properties']) {
  const title = (properties.name_preferred || properties.name || '').trim();
  if (!title || !BARE_NUMBER.test(title)) return title || undefined;
  const street = properties.context?.address?.street_name || properties.context?.street?.name;
  return street ? `${title} ${street}` : undefined;
}

function toSuggestion(feature: MapboxFeature): PlaceSuggestion | null {
  const [longitude, latitude] = feature.geometry.coordinates;
  const title = featureTitle(feature.properties);

  if (!title || !Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;

  const subtitle = feature.properties.place_formatted ?? '';
  return {
    placeId: feature.properties.mapbox_id || feature.id,
    title,
    subtitle,
    address: feature.properties.full_address || [title, subtitle].filter(Boolean).join(', '),
    coordinates: { latitude, longitude },
  };
}

async function readErrorMessage(response: Response) {
  try {
    const payload = await response.json() as { message?: unknown };
    if (typeof payload.message === 'string' && payload.message.trim()) return payload.message;
  } catch { /* Mapbox can return an empty or non-JSON error response. */ }

  return `Mapbox location search failed with status ${response.status}.`;
}

export const locationsApi = {
  async autocomplete(input: string, options: AutocompleteOptions = {}) {
    const { location, signal, types } = options;

    if (!env.mapboxAccessToken) {
      throw new MapboxLocationError(
        'Location search is not configured. Add EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN to your environment.',
      );
    }

    const url = new URL(MAPBOX_GEOCODING_URL);
    url.searchParams.set('q', input);
    url.searchParams.set('access_token', env.mapboxAccessToken);
    url.searchParams.set('autocomplete', 'true');
    url.searchParams.set('country', env.mapboxCountryCode);
    url.searchParams.set('language', 'en');
    url.searchParams.set('limit', '10');
    if (types) url.searchParams.set('types', types);
    if (location) {
      url.searchParams.set('proximity', `${location.longitude},${location.latitude}`);
    }

    let response: Response;
    try {
      response = await fetch(url, { headers: { Accept: 'application/json' }, signal });
    } catch (error) {
      if (signal?.aborted) throw error;
      throw new MapboxLocationError('Unable to reach Mapbox. Check your connection and try again.');
    }

    if (!response.ok) throw new MapboxLocationError(await readErrorMessage(response));

    const payload = await response.json() as MapboxGeocodingResponse;
    return { suggestions: payload.features.map(toSuggestion).filter((item) => item !== null) };
  },

  /**
   * Every match Mapbox has for a point (address, street, neighbourhood, town…), most specific first, each
   * with its type and its own position, so the caller can skip a "nearest street" that is actually far away.
   */
  async reversePlaces(location: Coordinates, signal?: AbortSignal) {
    if (!env.mapboxAccessToken) return [];
    const url = new URL(MAPBOX_REVERSE_GEOCODING_URL);
    url.searchParams.set('longitude', String(location.longitude));
    url.searchParams.set('latitude', String(location.latitude));
    url.searchParams.set('access_token', env.mapboxAccessToken);
    url.searchParams.set('country', env.mapboxCountryCode);
    url.searchParams.set('language', 'en');
    const response = await fetch(url, { headers: { Accept: 'application/json' }, signal });
    if (!response.ok) throw new MapboxLocationError(await readErrorMessage(response));
    const payload = await response.json() as MapboxGeocodingResponse;
    return payload.features.flatMap((feature) => {
      const place = toSuggestion(feature);
      return place ? [{ ...place, type: feature.properties.feature_type ?? '' }] : [];
    });
  },

  async reverseGeocode(location: Coordinates, signal?: AbortSignal) {
    if (!env.mapboxAccessToken) {
      throw new MapboxLocationError(
        'Location search is not configured. Add EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN to your environment.',
      );
    }

    const url = new URL(MAPBOX_REVERSE_GEOCODING_URL);
    url.searchParams.set('longitude', String(location.longitude));
    url.searchParams.set('latitude', String(location.latitude));
    url.searchParams.set('access_token', env.mapboxAccessToken);
    url.searchParams.set('country', env.mapboxCountryCode);
    url.searchParams.set('language', 'en');

    let response: Response;
    try {
      response = await fetch(url, { headers: { Accept: 'application/json' }, signal });
    } catch (error) {
      if (signal?.aborted) throw error;
      throw new MapboxLocationError('Unable to reach Mapbox. Check your connection and try again.');
    }

    if (!response.ok) throw new MapboxLocationError(await readErrorMessage(response));

    const payload = await response.json() as MapboxGeocodingResponse;
    const place = payload.features.map(toSuggestion).find((item) => item !== null);
    if (!place) throw new MapboxLocationError('No address was found for your current location.');
    return place;
  },
};
