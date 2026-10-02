import { create } from 'zustand';

type StaySearchState = {
  destination: string;
  checkIn: string;
  checkOut: string;
  rooms: number;
  adults: number;
  children: number;
  setDestination: (destination: string) => void;
  setDates: (checkIn: string, checkOut: string) => void;
  setGuests: (rooms: number, adults: number, children: number) => void;
};

export const useStaySearchStore = create<StaySearchState>((set) => ({
  destination: '',
  checkIn: futureDate(1),
  // One night by default, so prices read as a nightly total until the guest picks dates.
  checkOut: futureDate(2),
  rooms: 1,
  adults: 2,
  children: 0,
  setDestination: (destination) => set({ destination }),
  setDates: (checkIn, checkOut) => set({ checkIn, checkOut }),
  setGuests: (rooms, adults, children) => set({ rooms, adults, children }),
}));

function futureDate(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
