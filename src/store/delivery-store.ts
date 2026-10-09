import { create } from 'zustand';

export type DeliveryLocation = {
  label: string;
  address: string;
  latitude: number;
  longitude: number;
  placeId?: string;
};

export type PackageSize = 'Document' | 'Small' | 'Medium' | 'Large';
export type DeliveryPayer = 'pickup' | 'dropoff';

export type DeliveryDraft = {
  packageSize: PackageSize;
  fragile: boolean;
  description: string;
  recipientName: string;
  recipientPhone: string;
  payer: DeliveryPayer;
};

type DeliveryState = DeliveryDraft & {
  pickupLocation: DeliveryLocation | null;
  dropoffLocation: DeliveryLocation | null;
  requestId: string | null;
  /** Booking created once a rider is chosen or countered; drives the negotiation screen. */
  bookingId: string | null;
  setBookingId: (bookingId: string | null) => void;
  setPickupLocation: (location: DeliveryLocation) => void;
  setDropoffLocation: (location: DeliveryLocation) => void;
  setDraft: (draft: DeliveryDraft) => void;
  setRequestId: (requestId: string | null) => void;
  resetRequest: () => void;
};

export const useDeliveryStore = create<DeliveryState>((set) => ({
  pickupLocation: null,
  dropoffLocation: null,
  packageSize: 'Small',
  fragile: false,
  description: '',
  recipientName: '',
  recipientPhone: '',
  payer: 'pickup',
  requestId: null,
  bookingId: null,
  setBookingId: (bookingId) => set({ bookingId }),
  setPickupLocation: (pickupLocation) => set({ pickupLocation }),
  setDropoffLocation: (dropoffLocation) => set({ dropoffLocation }),
  setDraft: (draft) => set(draft),
  setRequestId: (requestId) => set({ requestId }),
  resetRequest: () => set({ requestId: null, bookingId: null }),
}));
