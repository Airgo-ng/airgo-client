/**
 * Mirrors the server's cancellation rule (mobileBooking quote): a refundable room gives 70% back
 * only when cancelled more than 48 hours before check-in. Cards use this so they never say
 * "70% refundable" for dates the checkout would show as non-refundable.
 */
export const REFUND_WINDOW_HOURS = 48;

export function isRefundableForDates(roomRefundable: boolean, checkIn: string, now = Date.now()) {
  const deadline = Date.parse(`${checkIn}T00:00:00.000Z`) - REFUND_WINDOW_HOURS * 3_600_000;
  return roomRefundable && Number.isFinite(deadline) && now < deadline;
}
