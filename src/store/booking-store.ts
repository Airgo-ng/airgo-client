import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type BookingState = {
  hotelId: string; roomId: string; bookingId: string; bookingToken: string; paymentReference: string; paymentUrl: string;
  fullName: string; email: string; phone: string;
  selectStay: (hotelId: string, roomId?: string) => void;
  setGuest: (fullName: string, email: string, phone: string) => void;
  setBooking: (bookingId: string, bookingToken: string) => Promise<void>;
  setPaymentReference: (reference: string, url: string) => void;
  clearSession: () => Promise<void>;
};

export const useBookingStore = create<BookingState>()(persist((set) => ({
  hotelId: '', roomId: '', bookingId: '', bookingToken: '', paymentReference: '', paymentUrl: '',
  fullName: '', email: '', phone: '',
  selectStay: (hotelId, roomId = '') => set({ hotelId, roomId }),
  setGuest: (fullName, email, phone) => set({ fullName, email, phone }),
  setBooking: async (bookingId, bookingToken) => {
    set({ bookingId, bookingToken, paymentReference: '', paymentUrl: '' });
    if (Platform.OS === 'web') {
      try { if (bookingToken) window.sessionStorage.setItem('airgo-booking-token', bookingToken); else window.sessionStorage.removeItem('airgo-booking-token'); } catch { /* Memory fallback. */ }
    } else {
      try { if (bookingToken) await SecureStore.setItemAsync('airgo-booking-token', bookingToken); else await SecureStore.deleteItemAsync('airgo-booking-token'); }
      catch { /* The token remains available in memory for this session. */ }
    }
  },
  setPaymentReference: (paymentReference, paymentUrl) => set({ paymentReference, paymentUrl }),
  clearSession: async () => {
    set({ hotelId: '', roomId: '', bookingId: '', bookingToken: '', paymentReference: '', paymentUrl: '',
      fullName: '', email: '', phone: '' });
    if (Platform.OS === 'web') {
      try { window.sessionStorage.removeItem('airgo-booking-token'); } catch { /* Already signed out in memory. */ }
    } else {
      try { await SecureStore.deleteItemAsync('airgo-booking-token'); } catch { /* Already signed out in memory. */ }
    }
  },
}), {
  name: 'airgo-booking', storage: createJSONStorage(() => AsyncStorage),
  partialize: ({ hotelId, roomId, bookingId, paymentReference, paymentUrl }) =>
    ({ hotelId, roomId, bookingId, paymentReference, paymentUrl }),
}));
