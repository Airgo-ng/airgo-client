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
    name?: string;
    name_preferred?: string;
    full_address?: string;
    place_formatted?: string;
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

function toSuggestion(feature: MapboxFeature): PlaceSuggestion | null {
  const [longitude, latitude] = feature.geometry.coordinates;
  const title = feature.properties.name_preferred || feature.properties.name;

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
