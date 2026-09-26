import { api } from '@/lib/api-client';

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
  autocomplete(input: string, options: AutocompleteOptions) {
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

  placeDetails(placeId: string, sessionToken: string, signal?: AbortSignal) {
    return api.get<PlaceDetailsResponse>(`locations/places/${encodeURIComponent(placeId)}`, {
      auth: false,
      query: { sessionToken },
      signal,
    });
  },
};
