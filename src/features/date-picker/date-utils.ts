export type CalendarDate = {
  year: number;
  month: number;
  day: number;
};

const monthNames = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;

const shortMonthNames = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
] as const;

const weekdayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export function parseCalendarDate(value: string): CalendarDate {
  const [year, month, day] = value.split('-').map(Number);
  return { year, month: month - 1, day };
}

export function serializeCalendarDate(date: CalendarDate) {
  return `${date.year}-${String(date.month + 1).padStart(2, '0')}-${String(date.day).padStart(2, '0')}`;
}

export function dateKey(date: CalendarDate) {
  return date.year * 10_000 + (date.month + 1) * 100 + date.day;
}

export function getNightCount(start: CalendarDate, end: CalendarDate | null) {
  if (!end) return 0;
  const startTime = Date.UTC(start.year, start.month, start.day);
  const endTime = Date.UTC(end.year, end.month, end.day);
  return Math.round((endTime - startTime) / 86_400_000);
}

export function getMonthName(month: number) {
  return monthNames[month];
}

export function getDateLabel(date: CalendarDate) {
  const weekday = weekdayNames[new Date(Date.UTC(date.year, date.month, date.day)).getUTCDay()];
  return `${weekday}, ${shortMonthNames[date.month]} ${date.day}`;
}
