import { env } from '@/config/env';

type Point = { latitude: number; longitude: number };

export type RoadRoute = { coordinates: Point[]; distanceMeters: number; durationSeconds: number };

type DirectionsResponse = {
  code?: string;
  routes?: { distance: number; duration: number; geometry: { coordinates: [number, number][] } }[];
};

const cache = new Map<string, RoadRoute>();

/**
 * The road a car would take between two points (Mapbox Directions), so the map can draw the real route
 * instead of a straight line. Results are kept for the session; null when the route can't be fetched.
 */
export async function fetchRoadRoute(from: Point, to: Point, signal?: AbortSignal): Promise<RoadRoute | null> {
  if (!env.mapboxAccessToken) return null;
  const key = [from.longitude, from.latitude, to.longitude, to.latitude].map((value) => value.toFixed(5)).join(',');
  const cached = cache.get(key);
  if (cached) return cached;

  const query = new URLSearchParams({
    access_token: env.mapboxAccessToken,
    alternatives: 'false',
    geometries: 'geojson',
    overview: 'full',
  });
  try {
    const response = await fetch(
      `https://api.mapbox.com/directions/v5/mapbox/driving/${from.longitude},${from.latitude};${to.longitude},${to.latitude}?${query}`,
      { headers: { Accept: 'application/json' }, signal },
    );
    if (!response.ok) return null;
    const payload = (await response.json()) as DirectionsResponse;
    const route = payload.routes?.[0];
    if (payload.code !== 'Ok' || !route || route.geometry.coordinates.length < 2) return null;
    const result: RoadRoute = {
      coordinates: route.geometry.coordinates.map(([longitude, latitude]) => ({ latitude, longitude })),
      distanceMeters: route.distance,
      durationSeconds: route.duration,
    };
    if (cache.size > 50) cache.clear();
    cache.set(key, result);
    return result;
  } catch {
    return null;
  }
}
