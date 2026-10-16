import { router, type Href } from "expo-router";

import { carHireApi, type CarHireBooking } from "@/features/car-hire/api";
import { useCarHireStore } from "@/store/car-hire-store";

const PAID = ["Paid", "Paid - Escrow Secured", "Approved for Disbursement", "Trip Start Pending", "Trip Started",
  "Trip End Pending", "Trip Ended", "Completed", "Completed & Awaiting Disbursement", "Completed & Disbursed", "Paid Out"];

/** The car-hire screen for where a request is now. */
export function carHireRoute(booking: Pick<CarHireBooking, "offerStatus" | "status">): Href {
  if (booking.offerStatus === "Pending Client") return "/car-hire-offer";
  if (booking.offerStatus === "Pending Partner") return "/car-hire-sending";
  if (booking.offerStatus === "Accepted" && !PAID.includes(booking.status)) return "/car-hire-payment";
  if (booking.offerStatus === "Rejected" || booking.status === "Cancelled") return "/car-hire-sending";
  return "/car-hire-booking-detail";
}

/** Whether a car-hire request still needs the customer (or the owner) to do something before the hire. */
export function isOpenCarHire(booking: Pick<CarHireBooking, "offerStatus" | "status">) {
  if (booking.status === "Cancelled") return false;
  return booking.offerStatus === "Pending Partner" || booking.offerStatus === "Pending Client" ||
    (booking.offerStatus === "Accepted" && !PAID.includes(booking.status));
}

/**
 * Takes the customer back to a car-hire request from anywhere (home banner, Activity, a notification):
 * loads the latest booking and its car into the car-hire screens' store, then opens the right step.
 */
export async function openCarHire(bookingOrId: CarHireBooking | string, { replace = false } = {}) {
  const id = typeof bookingOrId === "string" ? bookingOrId : bookingOrId._id;
  const booking = await carHireApi.getBooking(id).catch(() => (typeof bookingOrId === "string" ? null : bookingOrId));
  if (!booking) {
    router.push("/activity");
    return;
  }
  const store = useCarHireStore.getState();
  store.setBooking(booking);
  if (store.selectedCar?._id !== booking.itemId) {
    const car = await carHireApi.getCar(booking.itemId).catch(() => null);
    if (car) store.selectCar(car);
  }
  const next = carHireRoute(booking);
  if (replace) router.replace(next); else router.push(next);
}
