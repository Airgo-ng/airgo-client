import * as Location from 'expo-location';
import { Platform } from 'react-native';

import { locationsApi, type Coordinates } from '@/features/rides/locations-api';

export type CurrentPlace = Coordinates & { label: string; address: string; placeId?: string };

/** Something the customer can act on, shown under the pickup field. */
export class CurrentLocationError extends Error {}

// A last-known position this recent is as good as a new fix for a pickup point (if it was precise).
const RECENT_FIX_MS = 2 * 60_000;
// Within this many metres the pickup is where the customer is standing (GPS outdoors is 5–20 m).
const PRECISE_M = 60;
// A fix less precise than this (approximate location, or a cell-tower guess) would put the driver on
// the wrong street or even in the wrong area, so the customer is asked to fix it or type the pickup.
const TOO_ROUGH_M = 1_000;

type Fix = Location.LocationObject;
const accuracyOf = (fix: Fix) => fix.coords.accuracy ?? Number.POSITIVE_INFINITY;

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
 * The phone's position, as precisely as it can get it. Asks for permission (and, on Android, for precise
 * location), asks Android to switch location on when it is off, uses GPS rather than a network guess,
 * and never waits forever: some phones never answer a GPS request indoors, so after a while the best
 * position available is used — but never one too rough to be a pickup point.
 */
async function currentCoordinates(): Promise<Coordinates> {
  const permission = await Location.requestForegroundPermissionsAsync();
  if (!permission.granted) {
    throw new CurrentLocationError(permission.canAskAgain
      ? 'Allow location access to use your current position as the pickup.'
      : 'Location access is off for Airgo. Turn it on in your phone settings to use your current position.');
  }
  const approximateOnly = permission.android?.accuracy === 'coarse';

  if (!(await Location.hasServicesEnabledAsync().catch(() => true))) {
    if (Platform.OS === 'android') await Location.enableNetworkProviderAsync().catch(() => undefined);
    if (!(await Location.hasServicesEnabledAsync().catch(() => true))) {
      throw new CurrentLocationError('Turn on your phone’s location to use your current position.');
    }
  }

  const known = await Location.getLastKnownPositionAsync({ maxAge: RECENT_FIX_MS }).catch(() => null);
  const recent = known && accuracyOf(known) <= PRECISE_M ? known : null;
  // GPS first. With a precise recent fix there is no need to wait long for a new one.
  const gps = await withTimeout(
    Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }),
    recent ? 5_000 : 12_000,
  ).catch(() => null);
  // No GPS answer (often indoors): Wi-Fi and network positioning, which is still usually close.
  const network = gps || recent ? null : await withTimeout(
    Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
    6_000,
  ).catch(() => null);
  const candidates = [gps, recent, network, known].filter((fix): fix is Fix => Boolean(fix));
  const position = candidates.sort((a, b) => accuracyOf(a) - accuracyOf(b))[0]
    ?? await Location.getLastKnownPositionAsync().catch(() => null);
  if (!position) {
    throw new CurrentLocationError('We could not find your location. Move closer to a window or outdoors and try again.');
  }
  if (accuracyOf(position) > TOO_ROUGH_M && Number.isFinite(accuracyOf(position))) {
    const km = Math.max(1, Math.round(accuracyOf(position) / 1000));
    throw new CurrentLocationError(approximateOnly
      ? 'Airgo only has your approximate location. Turn on “Use precise location” for Airgo in your phone settings, or type your pickup.'
      : `We could only find your location roughly (within about ${km} km). Move closer to a window or outdoors and try again, or type your pickup.`);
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
  if (!address) return { label: 'Current location', address: 'Current location', precise: false };
  const street = clean(address.street);
  const name = clean(address.name);
  const number = clean(address.streetNumber) ?? (name && BARE_NUMBER.test(name) ? name : undefined);
  const areas = [address.district, address.city, address.subregion, address.region].map(clean);
  // A name that is just the area or town (no address found) is not a precise place.
  const place = name && !BARE_NUMBER.test(name) && name !== street && !areas.includes(name) ? name : undefined;
  const road = street ? [number && !street.startsWith(number) ? number : undefined, street].filter(Boolean).join(' ') : undefined;
  const area = areas.find(Boolean);
  const main = place || road || area || 'Current location';
  const label = area && area !== main && !main.includes(area) ? `${main}, ${area}` : main;
  const formatted = clean(address.formattedAddress)?.replace(/,\s*Nigeria$/i, '');
  const parts = [main, road !== main ? road : undefined, clean(address.district), clean(address.city), clean(address.region)]
    .filter((value, index, values): value is string => Boolean(value) && values.indexOf(value) === index);
  return { label, address: formatted || parts.join(', ') || label, precise: Boolean(place || road) };
}

function metresBetween(a: Coordinates, b: Coordinates) {
  const rad = Math.PI / 180;
  const h = Math.sin(((b.latitude - a.latitude) * rad) / 2) ** 2 +
    Math.cos(a.latitude * rad) * Math.cos(b.latitude * rad) * Math.sin(((b.longitude - a.longitude) * rad) / 2) ** 2;
  return 6_371_000 * 2 * Math.asin(Math.min(1, Math.sqrt(h)));
}

const AREA_TYPES = ['neighborhood', 'locality', 'place', 'district'];

/**
 * The customer's position with a readable name, for "use my current location".
 *
 * Asks the phone's own geocoder (Google's map data on Android, usually the most accurate in Nigeria) and
 * Mapbox at the same time, and never names the pickup after a road that is not actually where the
 * customer is: Mapbox's "nearest street" can be a highway a kilometre away when local streets are unnamed.
 */
export async function locateCurrentPlace(): Promise<CurrentPlace> {
  const coordinates = await currentCoordinates();
  const [device, mapbox] = await Promise.all([
    withTimeout(Location.reverseGeocodeAsync(coordinates), 8_000).then((found) => found?.[0] ?? null).catch(() => null),
    withTimeout(locationsApi.reversePlaces(coordinates), 8_000).then((found) => found ?? []).catch(() => []),
  ]);

  const fromDevice = device ? describeDeviceAddress(device) : null;
  // 1. The phone named the street or the place itself.
  if (fromDevice?.precise) return { label: fromDevice.label, address: fromDevice.address, ...coordinates };

  // 2. A Mapbox address or street that is really close by.
  const near = (limit: number) => (place: (typeof mapbox)[number]) => metresBetween(coordinates, place.coordinates) <= limit;
  const close = mapbox.find((place) => place.type === 'address' && near(120)(place))
    ?? mapbox.find((place) => place.type === 'street' && near(250)(place));
  if (close) return { label: close.title, address: close.address, placeId: close.placeId, ...coordinates };

  // 3. Otherwise the neighbourhood or town.
  if (fromDevice && fromDevice.label !== 'Current location') return { label: fromDevice.label, address: fromDevice.address, ...coordinates };
  const area = mapbox.find((place) => AREA_TYPES.includes(place.type));
  if (area) {
    const label = area.subtitle ? `${area.title}, ${area.subtitle.split(',')[0]}` : area.title;
    return { label, address: area.address, placeId: area.placeId, ...coordinates };
  }
  return { label: 'Current location', address: 'Current location', ...coordinates };
}

export function currentLocationMessage(error: unknown) {
  return error instanceof CurrentLocationError
    ? error.message
    : 'We could not get your current location. Check location services and try again.';
}
