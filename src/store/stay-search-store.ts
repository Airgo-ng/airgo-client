import { create } from 'zustand';

type StaySearchState = {
  checkIn: string;
  checkOut: string;
  rooms: number;
  adults: number;
  children: number;
  setDates: (checkIn: string, checkOut: string) => void;
  setGuests: (rooms: number, adults: number, children: number) => void;
};

export const useStaySearchStore = create<StaySearchState>((set) => ({
  checkIn: '2026-09-16',
  checkOut: '2026-09-25',
  rooms: 1,
  adults: 2,
  children: 0,
  setDates: (checkIn, checkOut) => set({ checkIn, checkOut }),
  setGuests: (rooms, adults, children) => set({ rooms, adults, children }),
}));
