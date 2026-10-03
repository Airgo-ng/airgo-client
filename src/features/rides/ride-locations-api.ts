import { api } from '@/lib/api-client';
import { locationsApi, type PlaceSuggestion } from '@/features/rides/locations-api';

/**
 * Which service powers address search. Mapbox works today; Google Places (through our backend)
 * needs GOOGLE_MAPS_API_KEY on the server. Set EXPO_PUBLIC_LOCATION_PROVIDER=google to switch back.
 */
const PROVIDER: 'mapbox' | 'google' =
  process.env.EXPO_PUBLIC_LOCATION_PROVIDER === 'google' ? 'google' : 'mapbox';

export const locationAttribution = PROVIDER === 'google'
  ? { label: 'Google Maps', url: 'https://maps.google.com/' }
  : { label: '© Mapbox', url: 'https://www.mapbox.com/about/maps/' };

// Mapbox returns coordinates with each suggestion, so "place details" is answered from here.
const mapboxPlaces = new Map<string, PlaceSuggestion>();

export type RidePlaceSuggestion = {
  placeId: string;
  title: string;
  subtitle: string;
};

type Coordinates = {
  latitude: number;
  longitude: number;
};

type AutocompleteOptions = {
  location?: Coordinates;
  sessionToken: string;
  signal?: AbortSignal;
};

type AutocompleteResponse = {
  suggestions: RidePlaceSuggestion[];
};

type PlaceDetailsResponse = Coordinates & {
  address: string;
  placeId: string;
};

export function createRideLocationSessionToken() {
  const timestamp = Date.now().toString(36);
  const random = `${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`;
  return `${timestamp}-${random}`.slice(0, 36);
}

export const rideLocationsApi = {
  async autocomplete(input: string, options: AutocompleteOptions): Promise<AutocompleteResponse> {
    if (PROVIDER === 'mapbox') {
      const { suggestions } = await locationsApi.autocomplete(input, { location: options.location, signal: options.signal });
      suggestions.forEach((place) => mapboxPlaces.set(place.placeId, place));
      return { suggestions: suggestions.map(({ placeId, title, subtitle }) => ({ placeId, title, subtitle })) };
    }
    return api.post<AutocompleteResponse, {
      input: string;
      location?: Coordinates;
      sessionToken: string;
    }>('locations/autocomplete', {
      input,
      location: options.location,
      sessionToken: options.sessionToken,
    }, {
      auth: false,
      signal: options.signal,
    });
  },

  async placeDetails(placeId: string, sessionToken: string, signal?: AbortSignal): Promise<PlaceDetailsResponse> {
    if (PROVIDER === 'mapbox') {
      const place = mapboxPlaces.get(placeId);
      if (!place) throw new Error('That location is no longer available. Search again.');
      return { placeId, address: place.address, ...place.coordinates };
    }
    return api.get<PlaceDetailsResponse>(`locations/places/${encodeURIComponent(placeId)}`, {
      auth: false,
      query: { sessionToken },
      signal,
    });
  },
};
