import { CalendarDate } from '@/features/date-picker/date-utils';

const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

export const BOOKING_REFERENCE = 'AGO-24681';

export function getBookingAmounts(roomPrice: number) {
  const paid = roomPrice + Math.round(roomPrice * 0.015);
  const refund = Math.floor(paid * 0.7);
  return { paid, refund, cancellationCharge: paid - refund };
}

export function formatMoney(value: number) {
  return `₦${value.toLocaleString('en-NG')}`;
}

export function formatStayRange(start: CalendarDate, end: CalendarDate) {
  const first = `${shortMonths[start.month]} ${start.day}`;
  const last = start.month === end.month ? String(end.day) : `${shortMonths[end.month]} ${end.day}`;
  return `${first} – ${last}`;
}

export function formatMonthDay(date: CalendarDate) {
  return `${shortMonths[date.month]} ${date.day}`;
}
