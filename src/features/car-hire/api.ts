import { api } from "@/lib/api-client";
import { mediaUrl } from "@/lib/media-url";

export type Car = {
  _id: string;
  name: string;
  type: string;
  price: number;
  retailPrice?: number;
  vehicleCategory: "car" | "shuttle";
  image: string;
  images?: string[];
  previewImage?: string;
  capacity?: string;
  features?: string;
  location?: string;
  state?: string;
  partnerId: string;
  driverId?: string;
  driverName?: string;
  driverPhone?: string;
  discountPercentage?: number;
};

export type CarHireDraft = {
  pickupAddress: string;
  destinationAddress: string;
  stops: string[];
  pickupAt: string;
  durationUnit: "hour" | "day";
  durationValue: number;
  passengers: number;
  interstate: boolean;
};

export type CarHireBooking = {
  _id: string;
  itemId: string;
  itemName: string;
  partnerId: string;
  partnerName?: string;
  driverName?: string;
  driverPhone?: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  totalPrice: string;
  status: string;
  paymentReference?: string;
  pickupAddress?: string;
  destinationAddress?: string;
  stops?: string[];
  durationUnit?: "hour" | "day";
  durationValue?: number;
  travelScope?: string;
  offerStatus?: "Pending Partner" | "Pending Client" | "Accepted" | "Rejected" | "None" | string;
  counterPrice?: string;
  offeredPrice?: string;
  isOffer?: boolean;
  createdAt: string;
};

type CreateBookingResponse = {
  success: boolean;
  message: string;
  bookingId: string;
};

type PaymentResponse = {
  bookingId: string;
  amount: number;
  currency: string;
  authorizationUrl: string;
  accessCode: string;
  reference: string;
};

// Photos the server kept itself come back as /uploads/…, which only load with the server's address.
export function carImage(car: Car) {
  return mediaUrl(car.previewImage || car.images?.[0] || car.image);
}

export function carPrice(car: Car) {
  const base = Number(car.retailPrice ?? car.price) || 0;
  return Math.round(base * (1 - (Number(car.discountPercentage) || 0) / 100));
}

/**
 * The customer's starting price for a hire, using the same formula as the backend:
 * daily rate (after discount) + ₦35,000/day out of state; hourly hires are a tenth of that per hour.
 * The owner then accepts it or sends their own price (Figma CH5–CH8).
 */
export function estimateHire(car: Car, draft: Pick<CarHireDraft, "durationUnit" | "durationValue" | "interstate">) {
  const daily = carPrice(car) + (draft.interstate ? 35000 : 0);
  const units = Math.max(1, draft.durationValue);
  return draft.durationUnit === "hour" ? Math.round((daily / 10) * units) : daily * units;
}

export const money = (value: number) => `₦${Math.round(value).toLocaleString("en-NG")}`;
export const bookingAmount = (value?: string) => Number(String(value ?? "").replace(/[^0-9.]/g, "")) || 0;

export const carHireApi = {
  listCars: () => api.get<Car[]>("cars", { auth: false }),
  getCar: (id: string) => api.get<Car>(`cars/${encodeURIComponent(id)}`, { auth: false }),
  createBooking: (payload: {
    userId: string;
    car: Car;
    draft: CarHireDraft;
    clientName: string;
    clientEmail: string;
    clientPhone?: string;
  }) => {
    const { car, draft } = payload;
    const start = new Date(draft.pickupAt);
    const end = new Date(start);
    if (draft.durationUnit === "hour") {
      end.setHours(end.getHours() + draft.durationValue);
    } else {
      end.setDate(end.getDate() + draft.durationValue);
    }
    return api.post<CreateBookingResponse>("bookings", {
      userId: payload.userId,
      itemId: car._id,
      itemName: car.name,
      itemType: "car",
      partnerId: car.partnerId,
      checkIn: start.toISOString(),
      checkOut: end.toISOString(),
      guests: draft.passengers,
      totalPrice: String(estimateHire(car, draft)),
      // A price request: the owner accepts it or sends their own price before anything is paid.
      isOffer: true,
      offeredPrice: String(estimateHire(car, draft)),
      clientName: payload.clientName,
      clientEmail: payload.clientEmail,
      clientPhone: payload.clientPhone,
      deliveryAddress: draft.pickupAddress,
      pickupAddress: draft.pickupAddress,
      destinationAddress: draft.destinationAddress,
      stops: draft.stops,
      durationUnit: draft.durationUnit,
      durationValue: draft.durationValue,
      travelScope: draft.interstate ? "Inter-State" : "Intra-City",
      city: car.state || car.location || "",
      rentalType: "Chauffeur Driven",
    });
  },
  /** Accept or decline the owner's price. */
  answerOffer: (bookingId: string, accept: boolean) =>
    api.put<{ booking: CarHireBooking }>(`bookings/${encodeURIComponent(bookingId)}`, { offerStatus: accept ? "Accepted" : "Rejected" }),
  /** Send the owner a different price; it goes back to them to accept, decline or counter. */
  counterOffer: (bookingId: string, amount: number) =>
    api.put<{ booking: CarHireBooking }>(`bookings/${encodeURIComponent(bookingId)}`, { offerStatus: "Pending Partner", counterPrice: String(Math.round(amount)) }),
  getBooking: (id: string) =>
    api.get<CarHireBooking>(`bookings/${encodeURIComponent(id)}`),
  initializePayment: (bookingId: string, method: "Bank transfer" | "Debit or credit card", callbackUrl: string) =>
    api.post<PaymentResponse>("payments/initialize", { bookingId, method, callbackUrl }),
  paymentStatus: (reference: string) =>
    api.get<{ status: string; bookingStatus: string }>(
      `payments/${encodeURIComponent(reference)}/status`,
    ),
};
