import type { Offer } from '@/features/flights/flights-api';
import type { FlightFilters } from '@/store/flight-store';

export type TimeBucket = FlightFilters['times'][number];

export const TIME_BUCKETS: { key: TimeBucket; label: string; range: string; icon: string }[] = [
  { key: 'morning', label: 'Morning', range: '05–12', icon: 'weather-sunset-up' },
  { key: 'afternoon', label: 'Afternoon', range: '12–17', icon: 'weather-sunny' },
  { key: 'evening', label: 'Evening', range: '17–21', icon: 'weather-sunset-down' },
  { key: 'night', label: 'Night', range: '21–05', icon: 'weather-night' },
];

export function timeBucket(iso: string): TimeBucket {
  const hour = Number(iso.slice(11, 13));
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 21) return 'evening';
  return 'night';
}

export function applyFilters(offers: Offer[], f: FlightFilters) {
  return offers.filter((offer) => {
    const maxStops = Math.max(...offer.slices.map((s) => s.stops));
    if (f.stops === 'direct' && maxStops > 0) return false;
    if (f.stops === 'one' && maxStops > 1) return false;
    if (f.airlines.includes(offer.airline.code)) return false;
    if (f.times.length && !f.times.includes(timeBucket(offer.slices[0].departAt))) return false;
    if (f.maxPrice && offer.fares[0].total > f.maxPrice) return false;
    if (f.bagIncluded && !offer.includesCheckedBag) return false;
    return true;
  });
}

export function sortOffers(offers: Offer[], sort: 'best' | 'cheapest' | 'fastest') {
  const list = [...offers];
  if (sort === 'cheapest') list.sort((a, b) => a.fares[0].total - b.fares[0].total);
  if (sort === 'fastest') list.sort((a, b) => (a.totalMinutes ?? 0) - (b.totalMinutes ?? 0) || a.fares[0].total - b.fares[0].total);
  return list;
}

export function activeFilterCount(f: FlightFilters) {
  return (f.stops !== 'any' ? 1 : 0) + (f.airlines.length ? 1 : 0) + (f.times.length ? 1 : 0) + (f.maxPrice ? 1 : 0) + (f.bagIncluded ? 1 : 0);
}
