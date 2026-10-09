import { api } from '@/lib/api-client';
import type { RideBooking, RideRequest } from '@/features/rides/rides-api';

export type ActiveTrip = {
  request: (RideRequest & { requestType: 'ride' | 'delivery' }) | null;
  booking: (RideBooking & { requestType: 'ride' | 'delivery' }) | null;
};

/** The customer's open ride or delivery (still collecting bids, negotiating a price, or under way). */
export const activeTripApi = {
  get: () => api.get<ActiveTrip>('ride-requests/mine/active'),
};

export const isNegotiationMessage = (message?: string) =>
  Boolean(message && /active (price negotiation|ride request|trip)|ongoing trip/i.test(message));
