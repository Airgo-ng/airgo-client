import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { Airport, BagChoice, Cabin, FlightSearch, Offer, Passengers, SeatChoice, TravellerInput } from '@/features/flights/flights-api';

export type TripType = 'one_way' | 'round_trip' | 'multi_city';
export type Leg = { from: Airport | null; to: Airport | null; date: string };

/** Which part of the search an airport or date screen is filling in. */
export type Target = { leg: number; field: 'from' | 'to' } | null;

export type FlightFilters = {
  stops: 'any' | 'direct' | 'one';
  airlines: string[]; // airline codes to hide
  times: ('morning' | 'afternoon' | 'evening' | 'night')[];
  maxPrice: number | null;
  bagIncluded: boolean;
};
export const NO_FILTERS: FlightFilters = { stops: 'any', airlines: [], times: [], maxPrice: null, bagIncluded: false };

type RecentSearch = { legs: Leg[]; tripType: TripType; passengers: Passengers; cabin: Cabin; at: number };

type FlightState = {
  tripType: TripType;
  legs: Leg[];
  passengers: Passengers;
  cabin: Cabin;
  target: Target;
  dateLeg: number;
  recent: RecentSearch[];
  sort: 'best' | 'cheapest' | 'fastest';
  filters: FlightFilters;

  offer: Offer | null;
  fareKey: string;
  travellers: TravellerInput[];
  contact: { email: string; phone: string };
  seats: SeatChoice[];
  bags: BagChoice[];
  protection: boolean;
  rideReminder: boolean;
  orderId: string;
  paymentReference: string;
  paymentUrl: string;

  setTripType: (tripType: TripType) => void;
  setTarget: (target: Target) => void;
  setAirport: (leg: number, field: 'from' | 'to', airport: Airport) => void;
  swap: (leg: number) => void;
  setDates: (dates: { leg: number; date: string }[]) => void;
  setDateLeg: (leg: number) => void;
  addLeg: () => void;
  removeLeg: (leg: number) => void;
  setPassengers: (passengers: Passengers, cabin: Cabin) => void;
  setSort: (sort: FlightState['sort']) => void;
  setFilters: (filters: FlightFilters) => void;
  remember: () => void;
  applyRecent: (index: number) => void;
  setRoute: (from: Airport, to: Airport, date?: string) => void;

  chooseOffer: (offer: Offer, fareKey?: string) => void;
  setFare: (fareKey: string) => void;
  setTravellers: (travellers: TravellerInput[], contact: { email: string; phone: string }) => void;
  setSeats: (seats: SeatChoice[]) => void;
  setExtras: (extras: { bags?: BagChoice[]; protection?: boolean; rideReminder?: boolean }) => void;
  setOrder: (orderId: string) => void;
  setPayment: (reference: string, url: string) => void;
  resetBooking: () => void;
};

const EMPTY_BOOKING = {
  offer: null, fareKey: 'standard', travellers: [], contact: { email: '', phone: '' }, seats: [], bags: [],
  protection: false, rideReminder: true, orderId: '', paymentReference: '', paymentUrl: '',
};

/** The search as the API expects it, or null while something is missing. */
export function toSearch(state: Pick<FlightState, 'tripType' | 'legs' | 'passengers' | 'cabin'>): FlightSearch | null {
  const legs = state.tripType === 'multi_city' ? state.legs : state.legs.slice(0, 1);
  if (!legs.every((leg) => leg.from && leg.to && leg.date)) return null;
  const slices = legs.map((leg) => ({ from: leg.from!.code, to: leg.to!.code, date: leg.date }));
  if (state.tripType === 'round_trip') {
    const back = state.legs[1]?.date;
    if (!back) return null;
    slices.push({ from: slices[0].to, to: slices[0].from, date: back });
  }
  return { slices, passengers: state.passengers, cabin: state.cabin };
}

const LAGOS: Airport = { code: 'LOS', city: 'Lagos', name: 'Murtala Muhammed International Airport', country: 'NG', countryName: 'Nigeria' };

export const useFlightStore = create<FlightState>()(
  persist(
    (set, get) => ({
      tripType: 'round_trip',
      legs: [{ from: LAGOS, to: null, date: '' }, { from: null, to: null, date: '' }],
      passengers: { adults: 1, children: 0, infants: 0 },
      cabin: 'economy',
      target: null,
      dateLeg: 0,
      recent: [],
      sort: 'best',
      filters: NO_FILTERS,
      ...EMPTY_BOOKING,

      setTripType: (tripType) => set((state) => {
        const legs = [...state.legs];
        while (legs.length < 2) legs.push({ from: null, to: null, date: '' });
        if (tripType === 'multi_city' && !legs[1].from) legs[1] = { ...legs[1], from: legs[0].to };
        return { tripType, legs };
      }),
      setTarget: (target) => set({ target }),
      setAirport: (leg, field, airport) => set((state) => {
        const legs = state.legs.map((item, index) => index === leg ? { ...item, [field]: airport } : item);
        // Multi-city: the next flight leaves from where this one lands.
        if (field === 'to' && state.tripType === 'multi_city' && legs[leg + 1] && !legs[leg + 1].from) legs[leg + 1] = { ...legs[leg + 1], from: airport };
        return { legs };
      }),
      swap: (leg) => set((state) => ({ legs: state.legs.map((item, index) => index === leg ? { ...item, from: item.to, to: item.from } : item) })),
      setDates: (dates) => set((state) => {
        const legs = [...state.legs];
        for (const { leg, date } of dates) {
          while (legs.length <= leg) legs.push({ from: null, to: null, date: '' });
          legs[leg] = { ...legs[leg], date };
        }
        return { legs };
      }),
      setDateLeg: (dateLeg) => set({ dateLeg }),
      addLeg: () => set((state) => state.legs.length >= 4 ? state : ({
        legs: [...state.legs, { from: state.legs[state.legs.length - 1].to, to: null, date: '' }],
      })),
      removeLeg: (leg) => set((state) => state.legs.length <= 2 ? state : ({ legs: state.legs.filter((_, index) => index !== leg) })),
      setPassengers: (passengers, cabin) => set({ passengers, cabin }),
      setSort: (sort) => set({ sort }),
      setFilters: (filters) => set({ filters }),
      remember: () => set((state) => {
        const key = (r: { legs: Leg[]; tripType: TripType }) => JSON.stringify([r.tripType, r.legs.map((l) => [l.from?.code, l.to?.code, l.date])]);
        const entry = { legs: state.legs, tripType: state.tripType, passengers: state.passengers, cabin: state.cabin, at: Date.now() };
        return { recent: [entry, ...state.recent.filter((r) => key(r) !== key(entry))].slice(0, 5), filters: NO_FILTERS };
      }),
      applyRecent: (index) => {
        const entry = get().recent[index];
        if (entry) set({ legs: entry.legs, tripType: entry.tripType, passengers: entry.passengers, cabin: entry.cabin, filters: NO_FILTERS });
      },
      setRoute: (from, to, date) => set((state) => ({
        tripType: state.tripType === 'multi_city' ? 'round_trip' : state.tripType,
        legs: [{ from, to, date: date ?? state.legs[0]?.date ?? '' }, state.legs[1] ?? { from: null, to: null, date: '' }],
      })),

      chooseOffer: (offer, fareKey) => set({ ...EMPTY_BOOKING, offer, fareKey: fareKey ?? (offer.fares.find((f) => f.key === 'standard') ?? offer.fares[0]).key, travellers: get().travellers, contact: get().contact }),
      setFare: (fareKey) => set({ fareKey, seats: [] }),
      setTravellers: (travellers, contact) => set({ travellers, contact }),
      setSeats: (seats) => set({ seats }),
      setExtras: (extras) => set(extras),
      setOrder: (orderId) => set({ orderId, paymentReference: '', paymentUrl: '' }),
      setPayment: (paymentReference, paymentUrl) => set({ paymentReference, paymentUrl }),
      resetBooking: () => set({ ...EMPTY_BOOKING }),
    }),
    {
      name: 'airgo-flight-search',
      storage: createJSONStorage(() => AsyncStorage),
      // Only the search and recent searches survive closing the app; bookings are always reloaded from Airgo.
      partialize: ({ tripType, legs, passengers, cabin, recent }) => ({ tripType, legs, passengers, cabin, recent }),
    },
  ),
);
