import { api } from '@/lib/api-client';
import type { CarHireBooking } from '@/features/car-hire/api';
import type { RideBooking, RideRequest } from '@/features/rides/rides-api';

export type ActiveTrip = {
  request: (RideRequest & { requestType: 'ride' | 'delivery' }) | null;
  booking: (RideBooking & { requestType: 'ride' | 'delivery' }) | null;
  /** A car-hire request being priced, or agreed and waiting for payment. */
  carHire?: CarHireBooking | null;
};

/** The customer's open ride or delivery (still collecting bids, negotiating a price, or under way), and any open car-hire request. */
export const activeTripApi = {
  get: () => api.get<ActiveTrip>('ride-requests/mine/active'),
};

export const isNegotiationMessage = (message?: string) =>
  Boolean(message && /active (price negotiation|ride request|trip)|ongoing trip/i.test(message));
