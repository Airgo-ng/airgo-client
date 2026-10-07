import * as Location from 'expo-location';
import { useCallback, useEffect, useRef, useState } from 'react';

import { locationsApi } from '@/features/rides/locations-api';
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
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) {
        setError('Allow location access to use your current position as the pickup.');
        return false;
      }
      const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const coordinates = { latitude: position.coords.latitude, longitude: position.coords.longitude };
      try {
        const place = await locationsApi.reverseGeocode(coordinates);
        setPickupLocation({ label: place.title, address: place.address, placeId: place.placeId, ...coordinates });
      } catch {
        const [address] = await Location.reverseGeocodeAsync(position.coords);
        const label = address?.name || address?.street || address?.district || address?.city || 'Current location';
        const fullAddress = [address?.name, address?.street, address?.district, address?.city, address?.region]
          .filter((value, index, values): value is string => Boolean(value) && values.indexOf(value) === index)
          .join(', ');
        setPickupLocation({ label, address: fullAddress || label, ...coordinates });
      }
      return true;
    } catch {
      setError('We could not get your current location. Check location services and try again.');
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
