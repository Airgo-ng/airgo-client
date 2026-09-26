import { create } from "zustand";

import type { Car, CarHireBooking, CarHireDraft } from "@/features/car-hire/api";

type CarHireState = {
  selectedCar: Car | null;
  draft: CarHireDraft | null;
  booking: CarHireBooking | null;
  paymentReference: string | null;
  selectCar: (car: Car) => void;
  setDraft: (draft: CarHireDraft) => void;
  setBooking: (booking: CarHireBooking) => void;
  setPaymentReference: (reference: string | null) => void;
  reset: () => void;
};

export const useCarHireStore = create<CarHireState>((set) => ({
  selectedCar: null,
  draft: null,
  booking: null,
  paymentReference: null,
  selectCar: (selectedCar) => set({ selectedCar }),
  setDraft: (draft) => set({ draft }),
  setBooking: (booking) => set({ booking }),
  setPaymentReference: (paymentReference) => set({ paymentReference }),
  reset: () => set({ selectedCar: null, draft: null, booking: null, paymentReference: null }),
}));
