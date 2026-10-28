import { api } from '@/lib/api-client';
import type { DeliveryDraft, DeliveryLocation } from '@/store/delivery-store';
import { getDeviceId } from '@/lib/device-id';

export type DriverOffer = {
  _id?: string;
  driverId: string;
  driverName: string;
  driverPhone?: string;
  driverPhoto?: string;
  driverRating?: number | null;
  driverRatingCount?: number;
  fare: number;
  vehicleDetails?: string;
  createdAt?: string;
};

export type DeliveryRequest = {
  _id: string;
  status: 'pending' | 'accepted' | 'cancelled' | string;
  fromAddress: string;
  toAddress: string;
  driverOffers: DriverOffer[];
  deliveryDetails?: DeliveryDraft;
};

type CreateResponse = { rideRequestId: string; rideRequest: DeliveryRequest };
type SelectResponse = { booking: { _id: string; driverName?: string; totalPrice?: string; status: string } };

function point(location: DeliveryLocation) {
  return { type: 'Point' as const, coordinates: [location.longitude, location.latitude] };
}

function distanceKm(from: DeliveryLocation, to: DeliveryLocation) {
  const radians = (value: number) => (value * Math.PI) / 180;
  const dLat = radians(to.latitude - from.latitude);
  const dLon = radians(to.longitude - from.longitude);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(radians(from.latitude)) *
    Math.cos(radians(to.latitude)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export const sendApi = {
  async create(pickup: DeliveryLocation, dropoff: DeliveryLocation, details: DeliveryDraft) {
    const now = new Date().toISOString();
    return api.post<CreateResponse>('ride-requests', {
      // Lets the welcome offer be used once per phone.
      deviceId: await getDeviceId(),
      fromAddress: pickup.address,
      toAddress: dropoff.address,
      checkIn: now,
      checkOut: now,
      distance: Number(distanceKm(pickup, dropoff).toFixed(2)),
      pickupCoords: point(pickup),
      dropoffCoords: point(dropoff),
      requestType: 'delivery',
      deliveryDetails: details,
    });
  },
  get(requestId: string) {
    return api.get<DeliveryRequest>(`ride-requests/${encodeURIComponent(requestId)}`);
  },
  selectDriver(requestId: string, driverId: string, counterFare?: number) {
    return api.put<SelectResponse>(`ride-requests/${encodeURIComponent(requestId)}/select-driver`, {
      driverId,
      ...(counterFare ? { counterFare } : {}),
    });
  },
  cancel(requestId: string) {
    return api.put<{ rideRequest: DeliveryRequest }>(`ride-requests/${encodeURIComponent(requestId)}/cancel`);
  },
};
