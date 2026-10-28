import { type ImageSourcePropType } from 'react-native';

import { api } from '@/lib/api-client';
import { mediaUrl } from '@/lib/media-url';

export type Stay = {
  id: string; name: string; type: string; location: string; city?: string; state?: string;
  image: string; amenities?: string; refundable: boolean; price: number; pricePerNight: number;
  roomsLeft: number; roomId: string;
};
export type PopularDestination = {
  name: string; state?: string; image?: string; fromPricePerNight: number; stayCount: number;
};
export type Room = {
  _id: string; name: string; description?: string; image: string; images?: string[];
  pricePerNight: number; roomsLeft: number; isRefundable?: boolean;
  stayPrice?: { total: number };
  hotelName: string; hotelAddress?: string; partnerId: string;
};
export type Hotel = {
  _id: string; name: string; location: string; image: string; photos: string[];
  amenities?: string; rooms: Room[]; partnerId: string;
};
export type Quote = {
  roomId: string; hotelId: string; checkIn: string; checkOut: string; nights: number;
  rooms: number; roomsLeft: number; nightlyRate: number; roomCost: number;
  processingFee: number; total: number; currency: 'NGN'; refundable: boolean;
  refundPercentage: number; refundDeadline: string;
};
export type Booking = {
  _id: string; itemId: string; itemName: string; itemType: string;
  checkIn: string; checkOut: string; rooms?: number; adults?: number; children?: number;
  totalPrice: string; status: string; paymentReference?: string; clientName?: string;
  clientEmail?: string; clientPhone?: string; deliveryAddress?: string;
  refundStatus?: string; refundAmount?: number;
  /** Airgo booking reference the guest shows at the hotel, e.g. "AG-7K3P9Q". */
  bookingRef?: string;
};

/** The booking's Airgo reference (older bookings: the first 12 characters of the booking id). */
export function bookingReference(booking: Pick<Booking, 'bookingRef'> | null | undefined, bookingId: string) {
  return booking?.bookingRef || (bookingId ? bookingId.slice(0, 12).toUpperCase() : '—');
}
export type CancellationQuote = {
  eligible: boolean; paid: number; refund: number; cancellationCharge: number;
  refundDeadline: string; reason: string | null;
};

export const imageSource = (url?: string): ImageSourcePropType =>
  url ? { uri: mediaUrl(url) } : require('@/assets/images/serene-suites.jpg');

export const money = (value: number) => `₦${value.toLocaleString('en-NG')}`;
export const bookingAmount = (value: string) => Number(value.replace(/[^0-9.-]/g, '')) || 0;

export const staysApi = {
  home: () => api.get<{ featuredStays: Stay[]; popularDestinations: PopularDestination[] }>('home', { auth: false }),
  suggestions: (q: string) => api.get<{ suggestions: { type: string; id?: string; title: string; subtitle: string }[] }>(
    'destinations/suggest', { query: { q }, auth: false }),
  popularCities: () => api.get<{ city: string; state?: string }[]>('destinations/popular', { auth: false }),
  search: (input: { destination: string; checkIn: string; checkOut: string; rooms: number;
    type?: string | null; refundable?: boolean; sort?: string }) =>
    api.get<{ count: number; nights: number; stays: Stay[] }>('stays/search', {
      query: { ...input, type: input.type || undefined }, auth: false,
    }),
  hotel: (id: string, checkIn: string, checkOut: string, rooms: number) =>
    api.get<Hotel>(`hotels/${id}`, { query: { checkIn, checkOut, rooms }, auth: false }),
  room: (id: string) => api.get<Room>(`rooms/${id}`, { auth: false }),
  quote: (input: { roomId: string; checkIn: string; checkOut: string; rooms: number }) =>
    api.post<Quote>('bookings/quote', input, { auth: false }),
  sendCode: (phone: string) => api.post<{ phone: string; status: string }>('phone/send-code', { phone }, { auth: false }),
  verifyCode: (phone: string, code: string) => api.post<{ phone: string; verified: boolean; verificationToken: string }>(
    'phone/verify-code', { phone, code }, { auth: false }),
  createBooking: (input: { roomId: string; roomName: string; hotelName: string; partnerId: string;
    checkIn: string; checkOut: string; rooms: number; adults: number; children: number;
    fullName: string; email: string; phone: string; phoneVerificationToken?: string }) =>
    api.post<{ bookingId: string; bookingToken?: string }>('bookings', {
      itemId: input.roomId, itemName: `${input.hotelName} - ${input.roomName}`, itemType: 'hotel',
      partnerId: input.partnerId, checkIn: input.checkIn, checkOut: input.checkOut,
      rooms: input.rooms, adults: input.adults, children: input.children, guests: input.adults + input.children,
      clientName: input.fullName, clientEmail: input.email, clientPhone: input.phone,
      ...(input.phoneVerificationToken ? { phoneVerificationToken: input.phoneVerificationToken } : {}), totalPrice: '0',
    // Sent signed in, so the booking belongs to the customer's account. Signed-out (guest) bookings
    // could not be opened again once the app attached the customer's login to later requests,
    // which showed ₦0 on the payment screen.
    }),
  /** `callbackUrl`: where Paystack sends the customer back to when they finish paying. */
  initializePayment: (bookingId: string, method: string, callbackUrl?: string) =>
    api.post<{ authorizationUrl: string; reference: string; amount: number }>('payments/initialize',
      { bookingId, method, ...(callbackUrl ? { callbackUrl } : {}) }),
  paymentStatus: (reference: string) => api.get<{ status: string; bookingStatus: string }>(
    `payments/${encodeURIComponent(reference)}/status`),
  bookings: () => api.get<Booking[]>('bookings'),
  booking: (id: string) => api.get<Booking>(`bookings/${id}`),
  cancellationQuote: (id: string) => api.get<CancellationQuote>(`bookings/${id}/cancellation-quote`),
  cancel: (id: string) => api.post<{ refundAmount: number; refundStatus: string; bookingId: string }>(
    `bookings/${id}/cancel`, {}),
  refundStatus: (id: string) => api.get<{ refundAmount: number; refundStatus: string | null }>(
    `bookings/${id}/refund-status`),
};
