import type { Cabin, Passengers } from '@/features/flights/flights-api';

export const money = (value: number) => `₦${Math.round(value).toLocaleString('en-NG')}`;

/** ₦98k / ₦1.25m, for small spaces like the calendar and date strip. */
export function shortMoney(value: number) {
  if (value >= 1_000_000) return `₦${(value / 1_000_000).toFixed(value >= 10_000_000 ? 1 : 2).replace(/\.?0+$/, '')}m`;
  if (value >= 1000) return `₦${Math.round(value / 1000)}k`;
  return `₦${value}`;
}

/** "07:15" from a local ISO time like 2026-11-13T07:15:00+01:00 (the airport's own time). */
export const clock = (iso: string) => iso.slice(11, 16);

/** "+1" when the arrival is on a later day than the departure (local dates). */
export function dayShift(departAt: string, arriveAt: string) {
  const days = Math.round((Date.parse(arriveAt.slice(0, 10)) - Date.parse(departAt.slice(0, 10))) / 86_400_000);
  return days > 0 ? `+${days}` : '';
}

export function duration(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}m`;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const LONG_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const parts = (date: string) => date.slice(0, 10).split('-').map(Number) as [number, number, number];
const utc = (date: string) => { const [y, m, d] = parts(date); return new Date(Date.UTC(y, m - 1, d)); };

/** "Fri 13 Nov" */
export function dayLabel(date: string) {
  if (!date) return 'Add date';
  const d = utc(date);
  return `${WEEKDAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}
/** "13 Nov 2026" */
export function longDate(date: string) {
  const d = utc(date);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}
export const weekday = (date: string) => WEEKDAYS[utc(date).getUTCDay()];
export const dayOfMonth = (date: string) => utc(date).getUTCDate();
export const monthTitle = (month: string) => { const [y, m] = month.split('-').map(Number); return `${LONG_MONTHS[m - 1]} ${y}`; };

export function addDays(date: string, days: number) {
  const d = utc(date);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
export function addMonths(month: string, count: number) {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1 + count, 1));
  return d.toISOString().slice(0, 7);
}
/** Today in Nigeria (YYYY-MM-DD). */
export const todayLagos = () => new Date(Date.now() + 3_600_000).toISOString().slice(0, 10);

export function nightsBetween(a: string, b: string) {
  return Math.round((utc(b).getTime() - utc(a).getTime()) / 86_400_000);
}

export const cabinLabel: Record<Cabin, string> = {
  economy: 'Economy',
  premium_economy: 'Premium economy',
  business: 'Business',
  first: 'First',
};

export function travellerCount(p: Passengers) {
  return p.adults + p.children + p.infants;
}

export function travellersLabel(p: Passengers, cabin?: Cabin) {
  const bits = [`${p.adults} adult${p.adults === 1 ? '' : 's'}`];
  if (p.children) bits.push(`${p.children} child${p.children === 1 ? '' : 'ren'}`);
  if (p.infants) bits.push(`${p.infants} infant${p.infants === 1 ? '' : 's'}`);
  return cabin ? `${bits.join(', ')} · ${cabinLabel[cabin]}` : bits.join(', ');
}

export function stopsLabel(stops: number, airports: string[] = []) {
  if (!stops) return 'Direct';
  return `${stops} stop${stops > 1 ? 's' : ''}${airports.length ? ` · ${airports.join(', ')}` : ''}`;
}

/** Traveller labels in booking order: Adult 1, Adult 2, Child 1, Infant 1. */
export function travellerLabels(p: Passengers) {
  return [
    ...Array.from({ length: p.adults }, (_, i) => `Adult ${i + 1}`),
    ...Array.from({ length: p.children }, (_, i) => `Child ${i + 1}`),
    ...Array.from({ length: p.infants }, (_, i) => `Infant ${i + 1}`),
  ];
}

export const ID_TYPES = [
  { key: 'nin', label: 'National ID (NIN)' },
  { key: 'passport', label: 'International passport' },
  { key: 'drivers_licence', label: "Driver's licence" },
  { key: 'voters_card', label: "Voter's card" },
] as const;

export const COUNTRIES: [string, string][] = [
  ['NG', 'Nigeria'], ['GH', 'Ghana'], ['GB', 'United Kingdom'], ['US', 'United States'], ['CA', 'Canada'], ['ZA', 'South Africa'],
  ['KE', 'Kenya'], ['CM', 'Cameroon'], ['BJ', 'Benin'], ['TG', 'Togo'], ['SN', 'Senegal'], ['CI', "Côte d'Ivoire"], ['LR', 'Liberia'],
  ['SL', 'Sierra Leone'], ['GM', 'The Gambia'], ['NE', 'Niger'], ['TD', 'Chad'], ['ET', 'Ethiopia'], ['EG', 'Egypt'], ['MA', 'Morocco'],
  ['AE', 'United Arab Emirates'], ['QA', 'Qatar'], ['SA', 'Saudi Arabia'], ['TR', 'Türkiye'], ['IN', 'India'], ['CN', 'China'],
  ['FR', 'France'], ['DE', 'Germany'], ['NL', 'Netherlands'], ['IE', 'Ireland'], ['IT', 'Italy'], ['ES', 'Spain'], ['BR', 'Brazil'],
];
