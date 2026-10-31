import { api } from '@/lib/api-client';

export type Cabin = 'economy' | 'premium_economy' | 'business' | 'first';
export type Passengers = { adults: number; children: number; infants: number };
export type SearchSlice = { from: string; to: string; date: string };
export type FlightSearch = { slices: SearchSlice[]; passengers: Passengers; cabin: Cabin };

export type Airport = { code: string; city: string; name: string; country: string; countryName: string };

export type Segment = {
  airline: { code: string; name: string };
  flightNumber: string;
  aircraft: string;
  from: string;
  to: string;
  departAt: string;
  arriveAt: string;
  departUtc: string;
  arriveUtc: string;
  durationMinutes: number;
};

export type Slice = {
  from: string;
  to: string;
  departAt: string;
  arriveAt: string;
  durationMinutes: number;
  stops: number;
  stopAirports: string[];
  segments: Segment[];
};

export type FareConditions = {
  cabinBag: string;
  checkedBags: number;
  checkedBagKg: number;
  changeFee: number;
  changeable: boolean;
  refundable: boolean;
  refundFee: number;
  freeSeat: boolean;
};

export type Fare = {
  key: 'lite' | 'standard' | 'flex';
  name: string;
  conditions: FareConditions;
  lines: { ok: boolean; text: string }[];
  perAdult: number;
  perChild: number;
  perInfant: number;
  /** Everything for every traveller, including Airgo's fee. */
  total: number;
  /** The airline's part of `total`. */
  fareTotal: number;
  perTraveller: number;
};

export type Offer = {
  id: string;
  domestic: boolean;
  cabin: Cabin;
  airline: { code: string; name: string; color: string };
  slices: Slice[];
  fares: Fare[];
  passengers: Passengers;
  serviceFee: { each: number; total: number };
  includesCheckedBag: boolean;
  tags?: ('best' | 'cheapest' | 'fastest')[];
  totalMinutes?: number;
};

export type SearchResult = {
  search: FlightSearch;
  offers: Offer[];
  lowest: number | null;
  dates: { date: string; lowest: number | null }[];
  insight: { level: 'low' | 'typical' | 'high'; lowest: number; average: number; difference: number } | null;
  nearby: { kind: 'date' | 'airport'; from: string; to: string; date: string; stops: number; lowest: number }[];
  testMode: boolean;
  count: number;
};

export type FlightConfig = {
  enabled: boolean;
  /** False while only the test supplier is connected and Paystack takes real money. */
  bookable: boolean;
  testMode: boolean;
  serviceFee: { domestic: number; international: number };
  protection: { domestic: number; international: number; termsUrl: string } | null;
  maxPassengers: number;
  holdMinutes: number;
};

export type CalendarDay = { price: number; level: 'low' | 'typical' | 'high' } | null;

export type Seat = { id: string; taken: boolean; extraLegroom: boolean; position: 'window' | 'aisle' | 'middle'; price: number };
export type SeatMap = {
  sliceIndex: number;
  segmentIndex: number;
  flightNumber: string;
  aircraft: string;
  from: string;
  to: string;
  columns: (string | null)[];
  rows: { row: number; exit: boolean; seats: (Seat | null)[] }[];
};
export type BagOption = { id: string; kg: number; label: string; price: number };
export type Extras = {
  fareKey: string;
  seatMaps: SeatMap[];
  bags: { sliceIndex: number; from: string; to: string; options: BagOption[] }[];
  protection: { perTraveller: number; termsUrl: string } | null;
};

export type SeatChoice = { sliceIndex: number; segmentIndex: number; passengerIndex: number; seatId: string; price?: number };
export type BagChoice = { sliceIndex: number; passengerIndex: number; optionId: string; kg?: number; price?: number };

export type Price = { fare: number; seats: number; bags: number; protection: number; serviceFee: number; total: number; currency: 'NGN' };

export type TravellerInput = {
  type: 'adult' | 'child' | 'infant';
  title: string;
  givenName: string;
  familyName: string;
  dateOfBirth: string;
  gender: 'm' | 'f' | '';
  idType?: string;
  idNumber?: string;
  nationality?: string;
  passportNumber?: string;
  passportCountry?: string;
  passportExpiry?: string;
};

export type BoardingPass = {
  sliceIndex: number;
  segmentIndex: number;
  passengerIndex: number;
  flightNumber: string;
  from: string;
  to: string;
  departAt: string;
  boardingAt: string;
  gateClosesAt: string;
  seat: string;
  gate: string;
  group: string;
  sequence: string;
  barcode: string;
  qr?: { size: number; bits: string };
};

export type OrderStatus = 'awaiting_payment' | 'ticketing' | 'ticketed' | 'ticket_failed' | 'expired' | 'cancelled';
export type FlightRequestType = 'change_dates' | 'add_bags' | 'change_seat' | 'help' | 'name_correction';

export type FlightOrder = {
  id: string;
  ref: string;
  status: OrderStatus;
  route: string;
  airline: { code: string; name: string; color: string };
  domestic: boolean;
  cabin: Cabin;
  slices: (Slice & {
    fromAirport: Airport | null;
    toAirport: Airport | null;
    checkIn: { opensAt: string; closesAt: string; open: boolean; done: boolean; passed: boolean };
  })[];
  fare: { key: string; name: string; conditions: FareConditions; lines: { ok: boolean; text: string }[] };
  passengers: { index: number; type: string; title: string; givenName: string; familyName: string; ticketNumber: string }[];
  contact: { email: string; phone: string };
  seats: SeatChoice[];
  bags: BagChoice[];
  protection: boolean;
  rideReminder: boolean;
  price: Price;
  holdExpiresAt: string | null;
  pnr: string;
  testBooking: boolean;
  payment: { reference?: string; method?: string; paidAt?: string; amount?: number };
  ticketedAt?: string;
  checkIns: { sliceIndex: number; at: string; passes: BoardingPass[] }[];
  requests: { id: string; type: FlightRequestType; note: string; status: 'open' | 'done' | 'declined'; reply: string; createdAt: string; resolvedAt?: string }[];
  cancellation: { at: string; reason: string } | null;
  refund: { amount: number; status: 'pending' | 'processed' | 'failed'; reason: string } | null;
  cancelQuote: { cancellable: boolean; refund?: number; note?: string; reason?: string } | null;
  createdAt: string;
};

export type PaymentStart = { orderId: string; reference: string; amount: number; authorizationUrl: string; accessCode: string };

export type CreateOrderInput = {
  offerId: string;
  fareKey: string;
  passengers: TravellerInput[];
  contact: { email: string; phone: string };
  seats: SeatChoice[];
  bags: BagChoice[];
  protection: boolean;
  rideReminder: boolean;
};

export const flightsApi = {
  config: () => api.get<FlightConfig>('flights/config', { auth: false }),
  airports: (q: string) => api.get<{ airports: Airport[] }>('flights/airports', { auth: false, query: { q } }),
  calendar: (from: string, to: string, month: string) =>
    api.get<{ from: string; to: string; month: string; available: boolean; days: Record<string, CalendarDay> }>('flights/calendar', { auth: false, query: { from, to, month } }),
  search: (search: FlightSearch) => api.post<SearchResult>('flights/search', search, { auth: false, timeoutMs: 30_000 }),
  offer: (id: string) => api.get<{ offer: Offer }>(`flights/offers/${encodeURIComponent(id)}`, { auth: false }),
  extras: (id: string, fare: string) => api.get<Extras>(`flights/offers/${encodeURIComponent(id)}/extras`, { auth: false, query: { fare } }),
  quote: (input: { offerId: string; fareKey: string; seats: SeatChoice[]; bags: BagChoice[]; protection: boolean }) =>
    api.post<{ price: Price; seats: SeatChoice[]; bags: BagChoice[]; protection: boolean }>('flights/quote', input, { auth: false }),
  createOrder: (input: CreateOrderInput) => api.post<{ order: FlightOrder }>('flights/orders', input),
  orders: () => api.get<{ orders: FlightOrder[] }>('flights/orders'),
  order: (id: string) => api.get<{ order: FlightOrder }>(`flights/orders/${id}`),
  pay: (id: string, method: string, callbackUrl: string) => api.post<PaymentStart>(`flights/orders/${id}/pay`, { method, callbackUrl }),
  paymentStatus: (id: string, reference?: string) =>
    api.get<{ status: OrderStatus; paystackStatus: string | null; order: FlightOrder }>(`flights/orders/${id}/payment-status`, { query: { reference } }),
  cancelQuote: (id: string) => api.get<{ cancellable: boolean; refund?: number; note?: string; reason?: string }>(`flights/orders/${id}/cancel-quote`),
  cancel: (id: string, reason: string) => api.post<{ order: FlightOrder }>(`flights/orders/${id}/cancel`, { reason }),
  checkIn: (id: string, sliceIndex: number) => api.post<{ passes: BoardingPass[]; order: FlightOrder }>(`flights/orders/${id}/check-in`, { sliceIndex }),
  request: (id: string, type: FlightRequestType, note: string) => api.post<{ order: FlightOrder }>(`flights/orders/${id}/requests`, { type, note }),
  trackPrices: (search: FlightSearch) => api.post<{ alert: { id: string; lastPrice: number }; already?: boolean }>('flights/alerts', search),
};
