import { create } from 'zustand';

export type RideType = 'Standard' | 'Comfort';
export type RidePaymentMethod = 'Bank transfer' | 'Debit or credit card' | 'USSD';
export type RideLocation = {
  label: string;
  address: string;
  latitude: number;
  longitude: number;
  placeId?: string;
};
export type RideDriver = {
  id: string;
  name: string;
  rating: string;
  car: string;
  arrival: string;
  price: number;
};

const defaultDriver: RideDriver = {
  id: 'david', name: 'David A.', rating: '4.69', car: 'Toyota Corolla', arrival: '4 min away', price: 4500,
};

type RideState = {
  pickup: string;
  dropoff: string;
  pickupLocation: RideLocation | null;
  dropoffLocation: RideLocation | null;
  rideType: RideType;
  paymentMethod: RidePaymentMethod;
  selectedDriver: RideDriver;
  agreedFare: number;
  offer: number;
  fare: number;
  driver: string;
  completed: boolean;
  rating: number;
  setPickup: (pickup: string) => void;
  setDropoff: (dropoff: string) => void;
  setPickupLocation: (location: RideLocation) => void;
  setDropoffLocation: (location: RideLocation) => void;
  setRideType: (rideType: RideType) => void;
  setPaymentMethod: (paymentMethod: RidePaymentMethod) => void;
  setSelectedDriver: (selectedDriver: RideDriver) => void;
  setAgreedFare: (agreedFare: number) => void;
  setOffer: (offer: number) => void;
  completeRide: () => void;
  setRating: (rating: number) => void;
};

export const useRideStore = create<RideState>((set) => ({
  pickup: "Current location",
  dropoff: "",
  pickupLocation: null,
  dropoffLocation: null,
  rideType: "Standard",
  paymentMethod: "Bank transfer",
  selectedDriver: defaultDriver,
  agreedFare: defaultDriver.price,
  offer: 4000,
  fare: defaultDriver.price,
  driver: defaultDriver.name,
  completed: false,
  rating: 4,

  setPickup: (pickup) => set({ pickup }),
  setDropoff: (dropoff) =>
    set((state) => ({
      dropoff,
      dropoffLocation: dropoff ? state.dropoffLocation : null,
    })),
  setPickupLocation: (location) =>
    set({ pickup: location.label, pickupLocation: location }),
  setDropoffLocation: (location) =>
    set({ dropoff: location.label, dropoffLocation: location }),
  setRideType: (rideType) => set({ rideType }),
  setPaymentMethod: (paymentMethod) => set({ paymentMethod }),
  setSelectedDriver: (selectedDriver) =>
    set({
      selectedDriver,
      agreedFare: selectedDriver.price,
      offer: Math.max(500, selectedDriver.price - 500),
    }),
  setAgreedFare: (agreedFare) => set({ agreedFare }),
  setOffer: (offer) => set({ offer }),
  completeRide: () => set({ completed: true }),
  setRating: (rating) => set({ rating }),
}));
