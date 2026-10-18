import * as Location from 'expo-location';
import { Platform } from 'react-native';

import { locationsApi, type Coordinates } from '@/features/rides/locations-api';

export type CurrentPlace = Coordinates & { label: string; address: string; placeId?: string };

/** Something the customer can act on, shown under the pickup field. */
export class CurrentLocationError extends Error {}

const FIX_TIMEOUT_MS = 15_000;
// A last-known position this recent is as good as a new fix for a pickup point.
const RECENT_FIX_MS = 2 * 60_000;

function withTimeout<T>(promise: Promise<T>, ms: number) {
  return new Promise<T | null>((resolve, reject) => {
    const timer = setTimeout(() => resolve(null), ms);
    promise.then(
      (value) => { clearTimeout(timer); resolve(value); },
      (error) => { clearTimeout(timer); reject(error); },
    );
  });
}

/**
 * The phone's position. Asks for permission, asks Android to switch location on when it is off, and
 * never waits forever: some Android phones never answer a fresh-fix request indoors, so after a while
 * the last position the phone knew is used instead.
 */
async function currentCoordinates(): Promise<Coordinates> {
  const permission = await Location.requestForegroundPermissionsAsync();
  if (!permission.granted) {
    throw new CurrentLocationError(permission.canAskAgain
      ? 'Allow location access to use your current position as the pickup.'
      : 'Location access is off for Airgo. Turn it on in your phone settings to use your current position.');
  }

  if (!(await Location.hasServicesEnabledAsync().catch(() => true))) {
    if (Platform.OS === 'android') await Location.enableNetworkProviderAsync().catch(() => undefined);
    if (!(await Location.hasServicesEnabledAsync().catch(() => true))) {
      throw new CurrentLocationError('Turn on your phone’s location to use your current position.');
    }
  }

  const recent = await Location.getLastKnownPositionAsync({ maxAge: RECENT_FIX_MS }).catch(() => null);
  const fresh = await withTimeout(
    Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
    recent ? 6_000 : FIX_TIMEOUT_MS,
  ).catch(() => null);
  const position = fresh ?? recent ?? await Location.getLastKnownPositionAsync().catch(() => null);
  if (!position) {
    throw new CurrentLocationError('We could not find your location. Move closer to a window or outdoors and try again.');
  }
  return { latitude: position.coords.latitude, longitude: position.coords.longitude };
}

// "90", "12B": a house number on its own says nothing to the driver.
const BARE_NUMBER = /^\s*\d+[a-z]?\s*$/i;
// Google plus codes such as "3GVX+2Q" or "3GVX+2Q Abuja".
const PLUS_CODE = /^[23456789CFGHJMPQRVWX]{2,8}\+[23456789CFGHJMPQRVWX]*(?=[\s,]|$)\s*/i;

const clean = (value?: string | null) => value?.replace(PLUS_CODE, '').replace(/^[,\s]+/, '').trim() || undefined;

/** Turns the phone's own geocoder answer into a pickup name and address. */
export function describeDeviceAddress(address?: Location.LocationGeocodedAddress | null) {
  if (!address) return { label: 'Current location', address: 'Current location' };
  const street = clean(address.street);
  const name = clean(address.name);
  const number = clean(address.streetNumber) ?? (name && BARE_NUMBER.test(name) ? name : undefined);
  const place = name && !BARE_NUMBER.test(name) && name !== street ? name : undefined;
  const road = street ? [number && !street.startsWith(number) ? number : undefined, street].filter(Boolean).join(' ') : undefined;
  const area = [address.district, address.city, address.subregion, address.region].map(clean).find(Boolean);
  const main = place || road || area || 'Current location';
  const label = area && area !== main && !main.includes(area) ? `${main}, ${area}` : main;
  const formatted = clean(address.formattedAddress)?.replace(/,\s*Nigeria$/i, '');
  const parts = [main, road !== main ? road : undefined, clean(address.district), clean(address.city), clean(address.region)]
    .filter((value, index, values): value is string => Boolean(value) && values.indexOf(value) === index);
  return { label, address: formatted || parts.join(', ') || label };
}

/** The customer's position with a readable name, for "use my current location". */
export async function locateCurrentPlace(): Promise<CurrentPlace> {
  const coordinates = await currentCoordinates();
  try {
    const place = await locationsApi.reverseGeocode(coordinates);
    return { label: place.title, address: place.address, placeId: place.placeId, ...coordinates };
  } catch {
    // Mapbox unreachable or no match: ask the phone instead, and keep the position even if that fails too.
    const [address] = await Location.reverseGeocodeAsync(coordinates).catch(() => []);
    return { ...describeDeviceAddress(address), ...coordinates };
  }
}

export function currentLocationMessage(error: unknown) {
  return error instanceof CurrentLocationError
    ? error.message
    : 'We could not get your current location. Check location services and try again.';
}
