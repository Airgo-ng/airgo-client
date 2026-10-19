import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { api } from '@/lib/api-client';

export type NearbyKind = 'ride' | 'delivery';

export type NearbyDrivers = {
  count: number;
  etaMinutes: number | null;
  drivers: { id: string; latitude: number; longitude: number }[];
};

type Point = { latitude: number; longitude: number };

const REFRESH_MS = 15_000;

/**
 * Online, free drivers (or dispatch riders for Send) whose pickup distance covers `center`: the people a
 * request from here would reach. Refreshes every 15 s while the screen is open and the app is in front,
 * and keeps the last answer through a failed refresh so cars don't flicker off the map.
 */
export function useNearbyDrivers(center: Point | null, kind: NearbyKind | undefined) {
  const [nearby, setNearby] = useState<NearbyDrivers | null>(null);
  const failures = useRef(0);
  // Re-query only when the centre moves by ~50 m or more.
  const key = center && kind ? `${kind}:${center.latitude.toFixed(3)},${center.longitude.toFixed(3)}` : '';

  useFocusEffect(
    useCallback(() => {
      if (!key || !center || !kind) {
        setNearby(null);
        return undefined;
      }
      let controller: AbortController | undefined;
      const load = () => {
        if (AppState.currentState !== 'active') return;
        controller?.abort();
        controller = new AbortController();
        const signal = controller.signal;
        api.get<NearbyDrivers>(
          `ride-requests/nearby-drivers?lat=${center.latitude}&lon=${center.longitude}&type=${kind}`,
          { signal },
        ).then((result) => {
          failures.current = 0;
          if (!signal.aborted) setNearby(result);
        }).catch(() => {
          failures.current += 1;
          if (!signal.aborted && failures.current >= 3) setNearby(null);
        });
      };
      load();
      const timer = setInterval(load, REFRESH_MS);
      const subscription = AppState.addEventListener('change', (state) => { if (state === 'active') load(); });
      return () => {
        clearInterval(timer);
        subscription.remove();
        controller?.abort();
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key]),
  );

  return nearby;
}

/** "3 drivers nearby · closest about 4 min away" */
export function nearbySummary(nearby: NearbyDrivers, kind: NearbyKind) {
  const noun = kind === 'delivery' ? 'rider' : 'driver';
  if (!nearby.count) return `No ${noun}s nearby right now`;
  const people = `${nearby.count} ${noun}${nearby.count === 1 ? '' : 's'} nearby`;
  return nearby.etaMinutes ? `${people} · about ${nearby.etaMinutes} min away` : people;
}
