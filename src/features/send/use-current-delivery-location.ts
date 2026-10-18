import { useCallback, useEffect, useRef, useState } from 'react';

import { currentLocationMessage, locateCurrentPlace } from '@/features/rides/current-position';
import { useDeliveryStore } from '@/store/delivery-store';

export function useCurrentDeliveryLocation(auto = true) {
  const setPickupLocation = useDeliveryStore((state) => state.setPickupLocation);
  const [error, setError] = useState<string>();
  const [locating, setLocating] = useState(false);
  const requested = useRef(false);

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
    if (!auto || requested.current) return;
    requested.current = true;
    void refresh();
  }, [auto, refresh]);

  return { error, locating, refresh };
}
