import { api } from '@/lib/api-client';

export type Coordinates = {
  latitude: number;
  longitude: number;
};

export type PlaceSuggestion = {
  placeId: string;
  title: string;
  subtitle: string;
};

export type PlaceDetails = Coordinates & {
  placeId: string;
  address: string;
};

type AutocompleteResponse = {
  suggestions: PlaceSuggestion[];
};

export const locationsApi = {
  autocomplete(
    input: string,
    sessionToken: string,
    location?: Coordinates,
    signal?: AbortSignal,
  ) {
    return api.post<AutocompleteResponse>(
      '/locations/autocomplete',
      { input, sessionToken, ...(location ? { location } : {}) },
      { auth: false, signal },
    );
  },

  placeDetails(placeId: string, sessionToken: string, signal?: AbortSignal) {
    return api.get<PlaceDetails>(`/locations/places/${encodeURIComponent(placeId)}`, {
      auth: false,
      query: { sessionToken },
      signal,
    });
  },
};
