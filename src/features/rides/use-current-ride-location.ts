import * as Location from 'expo-location';
import { useCallback, useEffect, useRef, useState } from 'react';

import { locationsApi } from '@/features/rides/locations-api';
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
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) {
        setError('Allow location access to use your current position as the pickup.');
        return false;
      }

      const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const coordinates = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };

      try {
        const place = await locationsApi.reverseGeocode(coordinates);
        setPickupLocation({
          label: place.title,
          address: place.address,
          ...coordinates,
          placeId: place.placeId,
        });
      } catch {
        const [address] = await Location.reverseGeocodeAsync(position.coords);
        const formatted = formatAddress(address);
        setPickupLocation({ label: formatted.label, address: formatted.address, ...coordinates });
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
    if (!auto || requestedAutomatically.current) return;
    requestedAutomatically.current = true;
    void refresh();
  }, [auto, refresh]);

  return { error, locating, refresh };
}

function formatAddress(address?: Location.LocationGeocodedAddress) {
  if (!address) return { label: 'Current location', address: 'Current location' };
  const main = address.name || address.street || address.district || address.city || 'Current location';
  const area = address.district || address.subregion || address.city || address.region;
  const label = area && area !== main ? `${main}, ${area}` : main;
  const fullAddress = [address.name, address.street, address.district, address.city, address.region]
    .filter((value, index, values): value is string => Boolean(value) && values.indexOf(value) === index)
    .join(', ');
  return { label, address: fullAddress || label };
}
