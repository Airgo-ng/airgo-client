import { api } from '@/lib/api-client';
import type { Booking } from '@/features/stays/stays-api';
import type { RideDriver, RideLocation } from '@/store/ride-store';
import { faceUrl } from '@/lib/media-url';
import { getDeviceId } from '@/lib/device-id';
import type { BookingWelcomeOffer } from '@/features/promos/welcome-offer';

/**
 * Customer side of the backend ride-hailing flow (modules/client/routes/rideRequest.js):
 *
 *   create request -> nearby drivers bid -> customer accepts a bid (or counters)
 *   -> a Booking (itemType "car", itemId "taxi_ride") is created -> driver arrives
 *   -> trip starts -> trip ends -> customer pays via Paystack (pay-after-trip).
 */
export type DriverOffer = {
  driverId: string;
  driverName: string;
  driverPhone?: string;
  driverPhoto?: string;
  /** The driver's average stars when they bid (null until someone rates them). */
  driverRating?: number | null;
  driverRatingCount?: number;
  fare: number;
  vehicleDetails?: string;
  vehicleImage?: string;
  vehicleType?: string;
};

/** "4.8 (12)" for a rated driver, "New" for one nobody has rated yet, "" for older bids without the data. */
export function ratingLabel(offer: Pick<DriverOffer, 'driverRating' | 'driverRatingCount'>) {
  if (offer.driverRatingCount === undefined) return '';
  return offer.driverRatingCount > 0 && offer.driverRating != null
    ? `${offer.driverRating.toFixed(1)} (${offer.driverRatingCount})`
    : 'New';
}

export type RideRequest = {
  _id: string;
  status: 'pending' | 'accepted' | 'cancelled' | string;
  fromAddress: string;
  toAddress: string;
  offeredPrice?: string;
  createdAt?: string;
  driverOffers: DriverOffer[];
};

export type RideBooking = Booking & {
  rideRequestId?: string;
  driverId?: string;
  driverName?: string;
  vehicleNumber?: string;
  offerStatus?: 'Pending Partner' | 'Pending Client' | 'Accepted' | 'Rejected' | 'None';
  counterPrice?: string;
  driverArrivedAt?: string;
  tripStartedAt?: string;
  /** Counter-offers used so far; each side gets two. */
  clientCounterCount?: number;
  driverCounterCount?: number;
  /** When the price last changed; a driver's price waits 10 minutes for the customer's answer. */
  negotiationUpdatedAt?: string;
  updatedAt?: string;
  /** Airgo welcome offer: the customer pays `customerPays`, Airgo pays the driver the rest. */
  welcomeOffer?: BookingWelcomeOffer;
};

type Point = { type: 'Point'; coordinates: [number, number] };
const point = (location: RideLocation | null): Point | undefined =>
  location ? { type: 'Point', coordinates: [location.longitude, location.latitude] } : undefined;

/** Straight-line distance in km, used only as the request's rough trip distance. */
export function distanceKm(from: RideLocation | null, to: RideLocation | null) {
  if (!from || !to) return 0;
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = rad(to.latitude - from.latitude);
  const dLon = rad(to.longitude - from.longitude);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(from.latitude)) * Math.cos(rad(to.latitude)) * Math.sin(dLon / 2) ** 2;
  return Math.round(6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}

/** "Toyota Corolla (ABC-123XY)" -> { car: "Toyota Corolla", plate: "ABC-123XY" } */
export function splitVehicle(details = '') {
  const match = details.match(/^(.*?)\s*\(([^)]*)\)\s*$/);
  return match ? { car: match[1] || 'Car', plate: match[2] } : { car: details || 'Car', plate: '' };
}

export function driverFromOffer(offer: DriverOffer): RideDriver {
  const { car, plate } = splitVehicle(offer.vehicleDetails);
  return {
    id: offer.driverId, name: offer.driverName || 'Driver', rating: ratingLabel(offer), car, arrival: '',
    price: offer.fare, phone: offer.driverPhone, plate, photo: faceUrl(offer.driverPhoto),
  };
}

export const bookingFare = (booking?: Pick<Booking, 'totalPrice'> | null) =>
  booking ? Number(String(booking.totalPrice).replace(/[^0-9.]/g, '')) || 0 : 0;

export const ridesApi = {
  create: async (input: { pickup: string; dropoff: string; pickupLocation: RideLocation | null;
    dropoffLocation: RideLocation | null; rideType: string; paymentMethod?: string }) =>
    api.post<{ rideRequestId: string; rideRequest: RideRequest }>('ride-requests', {
      // Lets the welcome offer be used once per phone.
      deviceId: await getDeviceId(),
      fromAddress: input.pickupLocation?.address || input.pickup,
      toAddress: input.dropoffLocation?.address || input.dropoff,
      checkIn: new Date().toISOString(),
      distance: distanceKm(input.pickupLocation, input.dropoffLocation),
      offeredPrice: '0',
      travelScope: 'Intra-City',
      pickupCoords: point(input.pickupLocation),
      dropoffCoords: point(input.dropoffLocation),
      paymentMethod: input.paymentMethod === 'Bank transfer' ? 'Bank transfer' : 'Cash',
    }),
  /** The customer's open (pending) requests, with the live driver bids. */
  pending: (userId: string) => api.get<RideRequest[]>(`ride-requests/user/${encodeURIComponent(userId)}`),
  selectDriver: (rideRequestId: string, driverId: string, counterFare?: number) =>
    api.put<{ booking: RideBooking }>(`ride-requests/${rideRequestId}/select-driver`,
      counterFare ? { driverId, counterFare } : { driverId }),
  /** Cancels the request and any not-yet-started booking created from it. */
  cancel: (rideRequestId: string) => api.put<unknown>(`ride-requests/${rideRequestId}/cancel`, {}),
  booking: (bookingId: string) => api.get<RideBooking>(`bookings/${bookingId}`),
  /** Answer a driver's counter-price. Only the status is sent; the agreed price comes from the driver's counter. */
  answerCounter: (bookingId: string, accept: boolean) =>
    api.put<{ booking: RideBooking }>(`bookings/${bookingId}`, { offerStatus: accept ? 'Accepted' : 'Rejected' }),
  startTrip: (bookingId: string) => api.put<{ booking: RideBooking }>(`bookings/${bookingId}/start-trip`, {}),
  endTrip: (bookingId: string) => api.put<{ booking: RideBooking }>(`bookings/${bookingId}/end-trip`, {}),
  /** Rate the driver (1–5 stars) once the trip has ended; rating again replaces the earlier stars. */
  rate: (bookingId: string, score: number) =>
    api.post<{ summary: { average: number; count: number } }>(`bookings/${encodeURIComponent(bookingId)}/ratings`, { score }),
  /** The link (airgo.ng/t/…) the customer sends to people they trust so they can follow the trip live. */
  shareLink: (bookingId: string) =>
    api.post<{ token: string; url: string }>('shared-trips', { bookingId }),
  /** The stars the customer already gave on this trip, if any. */
  myRating: (bookingId: string) =>
    api.get<{ rating: { score: number } | null }>(`bookings/${encodeURIComponent(bookingId)}/ratings/mine`),
};
