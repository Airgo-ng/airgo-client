import { useCallback, useEffect, useRef, useState } from 'react';

import { currentLocationMessage, locateCurrentPlace } from '@/features/rides/current-position';
import { useRideStore } from '@/store/ride-store';

type UseCurrentRideLocationOptions = {
  auto?: boolean;
};

export function useCurrentRideLocation({ auto = true }: UseCurrentRideLocationOptions = {}) {
  const setPickupLocation = useRideStore((state) => state.setPickupLocation);
  const [error, setError] = useState<string>();
  const [locating, setLocating] = useState(false);
  const requestedAutomatically = useRef(false);

  const refresh = useCallback(async (): Promise<boolean> => {
    setError(undefined);
    setLocating(true);
    try {
      const place = await locateCurrentPlace();
      setPickupLocation(place);
      return true;
    } catch (reason) {
      setError(currentLocationMessage(reason));
      return false;
    } finally {
      setLocating(false);
    }
  }, [setPickupLocation]);

  useEffect(() => {
    if (!auto || requestedAutomatically.current) return;
    requestedAutomatically.current = true;
    void refresh();
  }, [auto, refresh]);

  return { error, locating, refresh };
}
