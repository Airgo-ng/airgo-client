import { api } from "@/lib/api-client";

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
  offerStatus?: string;
  counterPrice?: string;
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

export function carImage(car: Car) {
  return car.previewImage || car.images?.[0] || car.image;
}

export function carPrice(car: Car) {
  const base = Number(car.retailPrice ?? car.price) || 0;
  return Math.round(base * (1 - (Number(car.discountPercentage) || 0) / 100));
}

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
      totalPrice: String(carPrice(car)),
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
  getBooking: (id: string) =>
    api.get<CarHireBooking>(`bookings/${encodeURIComponent(id)}`),
  initializePayment: (bookingId: string, method: "Bank transfer" | "Debit or credit card", callbackUrl: string) =>
    api.post<PaymentResponse>("payments/initialize", { bookingId, method, callbackUrl }),
  paymentStatus: (reference: string) =>
    api.get<{ status: string; bookingStatus: string }>(
      `payments/${encodeURIComponent(reference)}/status`,
    ),
};
