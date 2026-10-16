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
  /** How many counter-offers the customer has sent (two at most). */
  clientCounterCount?: number;
  /** When the last price was sent; an owner's price waits 12 hours for the customer. */
  negotiationUpdatedAt?: string;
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

export function carImages(car: Car): string[] {
  const rawList = [car.previewImage, car.image, ...(car.images || [])];
  const list = rawList
    .filter((img): img is string => typeof img === "string" && img.trim().length > 0)
    .map(mediaUrl)
    .filter((url): url is string => typeof url === "string" && url.trim().length > 0);
  const unique = Array.from(new Set(list));
  return unique.length > 0 ? unique : [carImage(car)].filter(Boolean);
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
      // Car hire is priced by bidding: the request carries no price, the owner sends one and the
      // customer accepts or counters it before anything is paid.
      totalPrice: "0",
      isOffer: true,
      offeredPrice: "0",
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
