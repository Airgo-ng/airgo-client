import { create } from 'zustand';

export type RideType = 'Standard' | 'Comfort';
/** Rides are paid to the driver directly when the trip ends; Airgo takes its share from the driver's wallet. */
export type RidePaymentMethod = 'Cash' | 'Bank transfer';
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
  phone?: string;
  plate?: string;
  photo?: string;
};

// Placeholder until a real driver bid is chosen; no fake driver data is shown to customers.
const defaultDriver: RideDriver = { id: '', name: 'Your driver', rating: '', car: '', arrival: '', price: 0 };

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
  /** Open ride request on the backend (while drivers are bidding). */
  rideRequestId: string;
  /** Booking created once a driver is chosen; drives the trip screens. */
  rideBookingId: string;
  setRideRequestId: (rideRequestId: string) => void;
  setRideBookingId: (rideBookingId: string) => void;
  resetTrip: () => void;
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
  paymentMethod: "Cash",
  selectedDriver: defaultDriver,
  agreedFare: defaultDriver.price,
  offer: 0,
  fare: defaultDriver.price,
  driver: defaultDriver.name,
  completed: false,
  rating: 0,
  rideRequestId: '',
  rideBookingId: '',
  setRideRequestId: (rideRequestId) => set({ rideRequestId }),
  setRideBookingId: (rideBookingId) => set({ rideBookingId }),
  resetTrip: () => set({ rideRequestId: '', rideBookingId: '', selectedDriver: defaultDriver, agreedFare: 0, offer: 0, completed: false, rating: 0 }),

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
