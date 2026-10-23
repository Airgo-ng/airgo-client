import { useQuery } from '@tanstack/react-query';
import { router, type Href } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { activeTripApi, type ActiveTrip } from '@/features/active/active-trip-api';
import { openCarHire } from '@/features/car-hire/resume';
import { bookingFare, driverFromOffer, splitVehicle } from '@/features/rides/rides-api';

/** Car and plate from the booking's "Toyota Corolla · Silver (ABC 123 DE)". */
const vehicleOf = (details?: string) => {
  if (!details) return { car: '' };
  const { car, plate } = splitVehicle(details);
  return plate ? { car, plate } : { car: '' };
};
import { useDeliveryStore } from '@/store/delivery-store';
import { useRideStore } from '@/store/ride-store';
import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

const TRIP_UNDER_WAY = ['Trip Started', 'Trip End Pending'];

type Placed = {
  fromAddress?: string;
  toAddress?: string;
  deliveryAddress?: string;
  pickupCoords?: { coordinates?: number[] };
  dropoffCoords?: { coordinates?: number[] };
};

function place(label: string | undefined, coords?: { coordinates?: number[] }) {
  const [longitude, latitude] = coords?.coordinates ?? [];
  if (!label || !Number.isFinite(latitude) || !Number.isFinite(longitude) || (latitude === 0 && longitude === 0)) return null;
  return { label, address: label, latitude: latitude as number, longitude: longitude as number };
}

/** Pickup and drop-off of an open request or booking, so the screens it opens show the right trip. */
function placesOf(item: Placed) {
  const route = item.deliveryAddress?.match(/From:\s*(.*?)\s*\|\s*To:\s*(.*?)\s*(\||$)/i);
  const from = item.fromAddress || route?.[1];
  const to = item.toAddress || route?.[2];
  return { from, to, pickup: place(from, item.pickupCoords), dropoff: place(to, item.dropoffCoords) };
}

function restoreRidePlaces(item: Placed) {
  const ride = useRideStore.getState();
  const { from, to, pickup, dropoff } = placesOf(item);
  if (pickup) ride.setPickupLocation(pickup); else if (from) ride.setPickup(from);
  if (dropoff) ride.setDropoffLocation(dropoff); else if (to) ride.setDropoff(to);
}

function restoreDeliveryPlaces(item: Placed) {
  const delivery = useDeliveryStore.getState();
  const { pickup, dropoff } = placesOf(item);
  if (pickup) delivery.setPickupLocation(pickup);
  if (dropoff) delivery.setDropoffLocation(dropoff);
}

/** Restores the app's state for the open ride/delivery and returns the screen to show. */
function resumeTrip({ request, booking }: ActiveTrip): Href | null {
  if (booking) {
    if (booking.requestType === 'delivery') {
      restoreDeliveryPlaces(booking as Placed);
      const delivery = useDeliveryStore.getState();
      delivery.setRequestId(booking.rideRequestId || request?._id || null);
      delivery.setBookingId(booking._id);
      return '/rider-search';
    }
    restoreRidePlaces(booking as Placed);
    const ride = useRideStore.getState();
    ride.setRideRequestId(booking.rideRequestId || '');
    ride.setRideBookingId(booking._id);
    // The driver from their bid (photo, rating, car). Without it, never keep another trip's driver details.
    const offer = request?.driverOffers?.find((item) => item.driverId === booking.driverId);
    ride.setSelectedDriver(offer ? driverFromOffer(offer)
      : ride.selectedDriver.id === booking.driverId ? { ...ride.selectedDriver, name: booking.driverName || ride.selectedDriver.name }
        : { id: booking.driverId || '', name: booking.driverName || 'Your driver', rating: '', arrival: '', price: bookingFare(booking), ...vehicleOf(booking.vehicleNumber) });
    const fare = bookingFare(booking);
    if (fare) ride.setOffer(fare);
    if (booking.offerStatus === 'Pending Partner') return '/waiting-driver';
    if (booking.offerStatus === 'Pending Client') return '/counter-offer';
    if (TRIP_UNDER_WAY.includes(String(booking.status))) {
      ride.setAgreedFare(fare);
      return '/on-trip';
    }
    ride.setAgreedFare(fare);
    return '/driver-on-way';
  }
  if (request) {
    if (request.requestType === 'delivery') {
      restoreDeliveryPlaces(request as Placed);
      useDeliveryStore.getState().setRequestId(request._id);
      useDeliveryStore.getState().setBookingId(null);
      return '/rider-search';
    }
    restoreRidePlaces(request as Placed);
    useRideStore.getState().setRideRequestId(request._id);
    // No bids yet: back to the search screen (timer and Cancel); otherwise straight to the bids.
    return request.driverOffers?.length ? '/driver-bids' : '/finding-drivers';
  }
  return null;
}

/** Opened from "View your active request" links and notifications. */
export function ActiveRideScreen() {
  const active = useQuery({ queryKey: ['active-trip'], queryFn: activeTripApi.get, gcTime: 0, staleTime: 0 });

  useEffect(() => {
    if (!active.data) return;
    const next = resumeTrip(active.data);
    if (next) router.replace(next);
    else if (active.data.carHire) void openCarHire(active.data.carHire, { replace: true });
  }, [active.data]);

  const nothingOpen = active.data && !active.data.request && !active.data.booking && !active.data.carHire;
  return (
    <SafeAreaView style={styles.screen}>
      {active.isLoading || (active.data && !nothingOpen) ? <ActivityIndicator size="large" color={tokens.color.navy[700]} /> : null}
      {nothingOpen ? (
        <View style={styles.block}>
          <Text style={styles.title}>Nothing in progress</Text>
          <Text style={styles.body}>You have no open ride or delivery. Earlier offers that nobody answered close on their own after 30 minutes.</Text>
        </View>
      ) : null}
      {active.isError ? <Text style={styles.body}>{active.error instanceof Error ? active.error.message : 'Could not load your request.'}</Text> : null}
      {nothingOpen || active.isError ? (
        <Pressable accessibilityRole="button" onPress={() => router.replace('/')} style={styles.button}>
          <Text style={styles.buttonText}>Back to home</Text>
        </Pressable>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20, padding: 32, backgroundColor: tokens.color.neutral[50] },
  block: { gap: 10, alignItems: 'center' },
  title: { color: tokens.color.neutral[900], fontFamily: fontFamily.bold, fontSize: 22, textAlign: 'center' },
  body: { color: tokens.color.neutral[600], fontFamily: fontFamily.regular, fontSize: 15, textAlign: 'center' },
  button: { minHeight: 52, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: tokens.color.amber[400] },
  buttonText: { color: tokens.color.neutral[900], fontFamily: fontFamily.medium, fontSize: 16 },
});
