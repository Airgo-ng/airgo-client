import { useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { startCall, useIncomingCallWatcher } from '@/features/calls/calls-api';
import { formatCountdown, replyDeadline, useSecondsLeft } from '@/lib/use-countdown';
import { api } from '@/lib/api-client';
import { TripRating } from '@/features/rides/components/trip-rating';
import { bookingFare, ridesApi, splitVehicle, type RideBooking } from '@/features/rides/rides-api';
import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';
import { offerSplit, WelcomeOfferPayNote } from '@/features/promos/welcome-offer';

type Props = {
  bookingId: string;
  pickup?: string;
  dropoff?: string;
  riderPhone?: string;
  working: boolean;
  error?: string;
  onCancel: () => void;
  onFinished: () => void;
};

const money = (value: number) => `₦${value.toLocaleString('en-NG')}`;
const UNDER_WAY = ['Accepted', 'Trip Start Pending', 'Trip Started', 'Trip End Pending', 'Trip Ended', 'Completed',
  'Completed & Awaiting Disbursement', 'Completed & Disbursed', 'Paid Out'];
const IN_TRANSIT = ['Trip Started', 'Trip End Pending'];
const DELIVERED = ['Trip Ended', 'Completed', 'Completed & Awaiting Disbursement', 'Completed & Disbursed', 'Paid Out'];

/**
 * A delivery after the customer picked or countered a rider: follows the booking live, so the
 * rider's answer (accept, decline or a new price) always reaches the customer, who can answer it.
 */
export function SendOfferScreen({ bookingId, pickup, dropoff, working, error, onCancel, onFinished }: Props) {
  const queryClient = useQueryClient();
  const [counter, setCounter] = useState<number>();
  const [answering, setAnswering] = useState(false);
  const [answerError, setAnswerError] = useState<string>();
  const { data: booking, isLoading } = useQuery({
    queryKey: ['delivery-booking', bookingId],
    queryFn: () => ridesApi.booking(bookingId),
    refetchInterval: 3000,
  });
  useIncomingCallWatcher(Boolean(bookingId));
  // A rider's price waits 10 minutes for the customer's answer, then cancels itself.
  const awaitingCustomer = booking?.offerStatus === 'Pending Client';
  const secondsLeft = useSecondsLeft(awaitingCustomer ? replyDeadline(booking?.negotiationUpdatedAt || booking?.updatedAt) : null);

  async function answer(body: Record<string, unknown>) {
    setAnswering(true);
    setAnswerError(undefined);
    try {
      const response = await api.put<{ booking: RideBooking }>(`bookings/${encodeURIComponent(bookingId)}`, body);
      queryClient.setQueryData(['delivery-booking', bookingId], response.booking);
      setCounter(undefined);
    } catch (caught) {
      setAnswerError(caught instanceof Error ? caught.message : 'Could not send your answer.');
    } finally {
      setAnswering(false);
    }
  }

  if (isLoading || !booking) {
    return <SafeAreaView style={styles.screen}><ActivityIndicator size="large" color={tokens.color.navy[700]} /></SafeAreaView>;
  }

  const rider = booking.driverName || 'Your rider';
  const fare = bookingFare(booking);
  // Welcome offer: once the price is agreed, the customer pays the rider less and Airgo pays the rest.
  const pay = offerSplit(booking)?.pay ?? fare;
  const declined = booking.offerStatus === 'Rejected' || booking.status === 'Cancelled';
  const waitingForRider = booking.offerStatus === 'Pending Partner';
  const riderCountered = booking.offerStatus === 'Pending Client';
  const confirmed = !declined && !waitingForRider && !riderCountered && UNDER_WAY.includes(String(booking.status));
  const delivered = confirmed && DELIVERED.includes(String(booking.status));
  const inTransit = confirmed && !delivered && IN_TRANSIT.includes(String(booking.status));
  const atPickup = confirmed && !delivered && !inTransit && Boolean(booking.driverArrivedAt);
  // After a restart the addresses aren't in memory, so read them from the booking ("Package Delivery: A ➔ B").
  const [routeFrom, routeTo] = String(booking.itemName || '').replace(/^Package Delivery:\s*/, '').split(' ➔ ');
  const from = pickup || routeFrom || 'Pickup';
  const to = dropoff || routeTo || 'Drop-off';
  const step = delivered ? 3 : inTransit ? 2 : 1;
  // The rider's bike (colour and plate) so the customer can check it is the right rider.
  const bike = splitVehicle(booking.vehicleNumber);
  const bikeLine = bike.plate ? [bike.car, bike.plate].filter(Boolean).join(' · ') : '';

  let icon = 'clock-outline';
  let title = `Waiting for ${rider}`;
  let body = `${rider} has your ${money(fare)} offer and can accept, decline or send another price.`;
  const canCounter = (booking.clientCounterCount ?? 0) < 2;
  const ridersFinal = (booking.driverCounterCount ?? 0) >= 2;
  if (riderCountered) {
    icon = 'cash-multiple';
    title = ridersFinal ? `${rider}'s final price` : `${rider} sent a new price`;
    body = `${rider} will deliver for ${money(fare)}. ${canCounter ? 'Accept it, send your own price or decline.' : 'You have used both of your counter-offers, so accept or decline.'}`
      + (secondsLeft !== null ? ` Answer within ${formatCountdown(secondsLeft)} or this price is cancelled.` : '');
  } else if (delivered) {
    icon = 'package-variant-closed-check';
    title = 'Package delivered';
    body = `${rider} delivered your package to ${to}. If you haven't yet, pay ${rider} ${money(pay)} in cash or by transfer.`;
  } else if (inTransit) {
    icon = 'moped';
    title = 'Package on the way';
    body = `${rider} has your package and is heading to ${to}.`;
  } else if (atPickup) {
    icon = 'map-marker-check';
    title = `${rider} is at the pickup`;
    body = `Hand your package to ${rider} at ${from}. You pay ${money(pay)} in cash or by transfer.`;
  } else if (confirmed) {
    icon = 'check';
    title = 'Rider confirmed';
    body = `${rider} is on the way to pick up your package. You pay the rider ${money(pay)} in cash or by transfer.`;
  } else if (declined) {
    icon = 'close';
    title = 'Offer declined';
    body = `${rider} declined. Request again to get new bids from riders nearby.`;
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={[styles.badge, declined && styles.badgeDeclined]}>
        <Icon source={icon} size={34} color={declined ? tokens.color.danger : tokens.color.success[600]} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.body}>{body}</Text>
      {confirmed && !delivered && bikeLine ? <Text style={styles.vehicle}>Look for: {bikeLine}</Text> : null}
      <View style={styles.summary}>
        <Text style={styles.summaryText}>{from}</Text>
        <Icon source="arrow-down" size={18} color={tokens.color.neutral[600]} />
        <Text style={styles.summaryText}>{to}</Text>
        <Text style={styles.fare}>{money(fare)}</Text>
      </View>
      {confirmed ? <WelcomeOfferPayNote booking={booking} style={{ marginTop: 12, alignSelf: 'stretch' }} /> : null}

      {riderCountered && counter === undefined ? (
        <View style={styles.actions}>
          <Pressable disabled={answering} onPress={() => void answer({ offerStatus: 'Accepted' })} style={styles.primary}>
            {answering ? <ActivityIndicator /> : <Text style={styles.primaryText}>Accept {money(fare)}</Text>}
          </Pressable>
          <View style={styles.row}>
            {canCounter ? (
              <Pressable disabled={answering} onPress={() => setCounter(Math.max(500, fare - 100))} style={styles.secondary}>
                <Text style={styles.secondaryText}>{(booking.clientCounterCount ?? 0) === 1 ? 'Final counter' : 'Counter'}</Text>
              </Pressable>
            ) : null}
            <Pressable disabled={answering} onPress={() => void answer({ offerStatus: 'Rejected' })} style={styles.secondary}>
              <Text style={[styles.secondaryText, styles.dangerText]}>Decline</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      {riderCountered && counter !== undefined ? (
        <View style={styles.actions}>
          <View style={styles.stepper}>
            <Pressable onPress={() => setCounter((value) => Math.max(500, (value ?? fare) - 50))} style={styles.step}><Text style={styles.stepText}>−</Text></Pressable>
            <Text style={styles.offer}>{money(counter)}</Text>
            <Pressable onPress={() => setCounter((value) => (value ?? fare) + 50)} style={styles.step}><Text style={styles.stepText}>+</Text></Pressable>
          </View>
          <Pressable disabled={answering} onPress={() => void answer({ offerStatus: 'Pending Partner', counterPrice: String(counter) })} style={styles.primary}>
            {answering ? <ActivityIndicator /> : <Text style={styles.primaryText}>Send {money(counter)}</Text>}
          </Pressable>
          <Pressable onPress={() => setCounter(undefined)}><Text style={styles.link}>Back</Text></Pressable>
        </View>
      ) : null}

      {confirmed ? (
        <View style={styles.progress} accessibilityLabel={`Delivery step ${step} of 3`}>
          {['Rider assigned', 'Picked up', 'Delivered'].map((label, index) => (
            <View key={label} style={styles.progressStep}>
              <View style={[styles.progressBar, index < step && styles.progressDone]} />
              <Text style={[styles.progressText, index < step && styles.progressTextDone]}>{label}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {delivered ? (
        <>
          <TripRating light bookingId={bookingId} name={rider.split(' ')[0] || rider}
            question={`How was your delivery with ${rider.split(' ')[0] || rider}?`} style={styles.rating} />
          <Pressable onPress={onFinished} style={styles.primaryWide}><Text style={styles.primaryText}>Done</Text></Pressable>
        </>
      ) : null}

      {confirmed && !delivered ? (
        <View style={styles.actions}>
          <Pressable onPress={() => router.push({ pathname: '/chat', params: { bookingId } })} style={styles.primary}>
            <Text style={styles.primaryText}>Message {rider}</Text>
          </Pressable>
          <Pressable onPress={() => startCall(bookingId, rider)} style={styles.secondaryWide}>
            <Text style={styles.secondaryText}>Call {rider}</Text>
          </Pressable>
        </View>
      ) : null}

      {answerError || error ? <Text style={styles.error}>{answerError || error}</Text> : null}
      {declined ? (
        <Pressable onPress={onFinished} style={styles.primaryWide}><Text style={styles.primaryText}>Request again</Text></Pressable>
      ) : inTransit || delivered ? null : (
        <Pressable disabled={working} onPress={onCancel} style={styles.cancel}>
          <Text style={styles.cancelText}>{working ? 'Cancelling…' : 'Cancel delivery'}</Text>
        </Pressable>
      )}
      <Pressable onPress={() => router.replace('/send')}><Text style={styles.link}>Back to home</Text></Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 28, backgroundColor: tokens.color.neutral[50] },
  badge: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', backgroundColor: '#e8f6ef' },
  badgeDeclined: { backgroundColor: '#fdecec' },
  title: { color: tokens.color.neutral[900], fontFamily: fontFamily.bold, fontSize: 24, textAlign: 'center' },
  body: { color: tokens.color.neutral[600], fontFamily: fontFamily.regular, fontSize: 15, textAlign: 'center' },
  summary: { width: '100%', gap: 6, padding: 18, borderRadius: 18, backgroundColor: '#fff' },
  summaryText: { color: tokens.color.neutral[900], fontFamily: fontFamily.regular, fontSize: 15 },
  fare: { marginTop: 6, color: tokens.color.neutral[900], fontFamily: fontFamily.bold, fontSize: 26 },
  actions: { width: '100%', gap: 10, alignItems: 'center' },
  row: { width: '100%', flexDirection: 'row', gap: 10 },
  primary: { alignSelf: 'stretch', minHeight: 52, alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: tokens.color.amber[400] },
  primaryWide: { alignSelf: 'stretch', minHeight: 52, alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: tokens.color.amber[400] },
  primaryText: { color: tokens.color.neutral[900], fontFamily: fontFamily.medium, fontSize: 16 },
  secondary: { flex: 1, minHeight: 50, alignItems: 'center', justifyContent: 'center', borderRadius: 14, borderWidth: 1, borderColor: tokens.color.neutral[200], backgroundColor: '#fff' },
  secondaryWide: { alignSelf: 'stretch', minHeight: 50, alignItems: 'center', justifyContent: 'center', borderRadius: 14, borderWidth: 1, borderColor: tokens.color.neutral[200], backgroundColor: '#fff' },
  secondaryText: { color: tokens.color.neutral[900], fontFamily: fontFamily.medium, fontSize: 15 },
  dangerText: { color: tokens.color.danger },
  stepper: { alignSelf: 'stretch', height: 80, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, borderRadius: 16, backgroundColor: '#fff' },
  step: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: tokens.color.neutral[200] },
  stepText: { color: tokens.color.neutral[900], fontSize: 26 },
  rating: { backgroundColor: '#fff' },
  vehicle: { color: tokens.color.neutral[900], fontFamily: fontFamily.medium, fontSize: 15, textAlign: 'center' },
  offer: { color: tokens.color.neutral[900], fontFamily: fontFamily.bold, fontSize: 26 },
  error: { color: tokens.color.danger, fontFamily: fontFamily.regular, textAlign: 'center' },
  cancel: { padding: 10 },
  cancelText: { color: tokens.color.danger, fontFamily: fontFamily.medium },
  link: { color: tokens.color.navy[700], fontFamily: fontFamily.medium, padding: 6 },
  progress: { width: '100%', flexDirection: 'row', gap: 8 },
  progressStep: { flex: 1, gap: 6 },
  progressBar: { height: 6, borderRadius: 3, backgroundColor: tokens.color.neutral[200] },
  progressDone: { backgroundColor: tokens.color.success[600] },
  progressText: { color: tokens.color.neutral[500], fontFamily: fontFamily.regular, fontSize: 12, textAlign: 'center' },
  progressTextDone: { color: tokens.color.neutral[900], fontFamily: fontFamily.medium },
});
