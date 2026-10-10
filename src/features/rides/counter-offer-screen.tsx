import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable } from 'react-native';
import { Text } from 'react-native-paper';

import { DriverSummary } from '@/features/rides/components/driver-summary';
import { RideBottomSheet } from '@/features/rides/components/ride-bottom-sheet';
import { RidePrimaryButton } from '@/features/rides/components/ride-primary-button';
import { bookingFare, ridesApi } from '@/features/rides/rides-api';
import { formatCountdown, replyDeadline, useSecondsLeft } from '@/lib/use-countdown';
import { useRideStore } from '@/store/ride-store';
import { tokens } from '@/theme/tokens';

import { makeStyles } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

/** Figma R5d: the driver answered the customer's offer with their own price. */
export function CounterOfferScreen() {
  const styles = useStyles();
  const driver = useRideStore((state) => state.selectedDriver);
  const offer = useRideStore((state) => state.offer);
  const rideBookingId = useRideStore((state) => state.rideBookingId);
  const setAgreedFare = useRideStore((state) => state.setAgreedFare);
  const [busy, setBusy] = useState<'' | 'accept' | 'decline'>('');
  const [error, setError] = useState('');
  const { data: booking } = useQuery({
    queryKey: ['ride-booking', rideBookingId],
    queryFn: () => ridesApi.booking(rideBookingId),
    enabled: !!rideBookingId,
    refetchInterval: 5000,
  });
  const counter = Number(booking?.counterPrice) || bookingFare(booking);
  const firstName = driver.name.split(' ')[0];
  // The driver's price waits 10 minutes for an answer, then cancels itself.
  const waiting = booking?.offerStatus === 'Pending Client';
  const secondsLeft = useSecondsLeft(waiting ? replyDeadline(booking?.negotiationUpdatedAt || booking?.updatedAt) : null);
  const expired = booking?.status === 'Cancelled' || secondsLeft === 0;
  const finalPrice = (booking?.driverCounterCount ?? 0) >= 2;

  async function answer(accept: boolean) {
    setBusy(accept ? 'accept' : 'decline'); setError('');
    try {
      // An expired price is already cancelled on the server; just move on.
      if (!(expired && !accept)) await ridesApi.answerCounter(rideBookingId, accept);
      if (accept) {
        setAgreedFare(counter);
        router.replace('/driver-on-way');
      } else {
        useRideStore.getState().resetTrip();
        router.replace('/finding-drivers');
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not send your answer.');
    } finally {
      setBusy('');
    }
  }

  return (
    <RideBottomSheet minHeight={330}>
      <DriverSummary driver={driver} />
      <Text style={styles.context}>You offered {money(offer)} · {firstName} {finalPrice ? 'sent a final price of' : 'counters with'}</Text>
      <Text style={styles.counter}>{counter ? money(counter) : '…'}</Text>
      <Text style={styles.description}>
        {expired ? 'This price expired because it was not answered in time. Find other drivers to try again.'
          : `Accept to confirm the ride. You pay when your trip ends.${secondsLeft !== null ? ` Answer within ${formatCountdown(secondsLeft)}.` : ''}`}
      </Text>
      {error ? <Text accessibilityRole="alert" style={styles.description}>{error}</Text> : null}
      {expired ? null : <RidePrimaryButton label={busy === 'accept' ? 'Accepting…' : `Accept ${money(counter)}`} onPress={() => void answer(true)} />}
      <Pressable accessibilityRole="button" disabled={!!busy} onPress={() => void answer(false)}
        style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}>
        <Text style={styles.secondaryText}>{busy === 'decline' ? 'Declining…' : 'Decline, find other drivers'}</Text>
      </Pressable>
    </RideBottomSheet>
  );
}

function money(value: number) {
  return `₦${value.toLocaleString('en-NG')}`;
}

const useStyles = makeStyles((tc) => ({
  context: { marginTop: 3, color: tc.fg.neutral[600], textAlign: 'center', fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  counter: { color: tc.fg.neutral[900], textAlign: 'center', fontFamily: fontFamily.semibold, fontSize: 30, lineHeight: 38 },
  description: { marginBottom: 20, color: tc.fg.neutral[400], textAlign: 'center', fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  secondary: {
    height: 52, alignItems: 'center', justifyContent: 'center', marginTop: 10,
    borderWidth: 1, borderColor: tc.bg.neutral[200], borderRadius: tokens.radius.small,
  },
  secondaryText: { color: tc.fg.neutral[900], fontFamily: fontFamily.medium, fontSize: 17, lineHeight: 24 },
  pressed: { opacity: 0.72 },
}));
