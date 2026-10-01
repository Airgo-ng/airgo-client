import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RidePrimaryButton } from '@/features/rides/components/ride-primary-button';
import { bookingFare, ridesApi } from '@/features/rides/rides-api';
import { staysApi } from '@/features/stays/stays-api';
import { useRideStore } from '@/store/ride-store';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

/** Figma R8: trip finished. Rides are paid after the trip, through Paystack. */
export function RideCompleteScreen() {
  const tc = useColors();
  const styles = useStyles();
  const driver = useRideStore((state) => state.selectedDriver);
  const storedFare = useRideStore((state) => state.agreedFare);
  const rating = useRideStore((state) => state.rating);
  const setRating = useRideStore((state) => state.setRating);
  const paymentMethod = useRideStore((state) => state.paymentMethod);
  const rideBookingId = useRideStore((state) => state.rideBookingId);
  const [reference, setReference] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const driverFirstName = driver.name.split(' ')[0];

  const { data: booking } = useQuery({
    queryKey: ['ride-booking', rideBookingId],
    queryFn: () => ridesApi.booking(rideBookingId),
    enabled: !!rideBookingId,
  });
  const activeReference = reference || booking?.paymentReference || '';
  const payment = useQuery({
    queryKey: ['payment-status', activeReference],
    queryFn: () => staysApi.paymentStatus(activeReference),
    enabled: !!activeReference,
    refetchInterval: (query) => (query.state.data?.status === 'success' ? false : 3000),
  });
  const fare = bookingFare(booking) || storedFare;
  const paid = payment.data?.status === 'success';

  async function pay() {
    setBusy(true); setError('');
    try {
      const initialized = await staysApi.initializePayment(rideBookingId, paymentMethod);
      setReference(initialized.reference);
      await Linking.openURL(initialized.authorizationUrl);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not open payment.');
    } finally {
      setBusy(false);
    }
  }

  function done() {
    useRideStore.getState().resetTrip();
    router.replace('/activity');
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <StatusBar style={tc.dark ? "light" : "dark"} />
      <View style={styles.content}>
        <View style={styles.iconCircle}>
          <Icon source="check-circle-outline" size={28} color={tc.fg.success[600]} />
        </View>
        <Text style={styles.heading}>You have arrived</Text>
        <Text style={styles.paid}>
          {paid ? `${money(fare)} has been paid to ${driverFirstName}` : `Pay ${money(fare)} to finish your trip with ${driverFirstName}`}
        </Text>
        <View style={styles.ratingCard}>
          <Text style={styles.ratingQuestion}>How was your trip with {driverFirstName}?</Text>
          <View style={styles.stars}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Pressable key={star} accessibilityRole="button" accessibilityLabel={`${star} stars`}
                onPress={() => setRating(star)} hitSlop={5}>
                <Icon source={star <= rating ? 'star' : 'star-outline'} size={28}
                  color={star <= rating ? tc.fg.amber[400] : tc.fg.neutral[200]} />
              </Pressable>
            ))}
          </View>
        </View>
        <View style={styles.fareCard}>
          <View style={styles.fareRow}>
            <Text style={styles.fareLabel}>Trip fare</Text>
            <Text style={styles.fareValue}>{money(fare)}</Text>
          </View>
          <View style={styles.fareRow}>
            <Text style={styles.fareLabel}>Payment</Text>
            <Text style={paid ? styles.released : styles.fareLabel}>
              {paid ? 'Paid' : activeReference ? 'Waiting for confirmation…' : `Due now · ${paymentMethod}`}
            </Text>
          </View>
        </View>
        {error ? <Text accessibilityRole="alert" style={styles.errorText}>{error}</Text> : null}
      </View>
      <View style={styles.footer}>
        {paid ? (
          <RidePrimaryButton label="Done" onPress={done} />
        ) : (
          <RidePrimaryButton label={busy ? 'Opening payment…' : `Pay ${money(fare)}`} onPress={() => void pay()} />
        )}
      </View>
    </SafeAreaView>
  );
}

function money(value: number) {
  return `₦${value.toLocaleString('en-NG')}`;
}

const useStyles = makeStyles((tc) => ({
  errorText: { color: tc.fg.danger, fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20, textAlign: 'center', marginTop: 12 },
  screen: { flex: 1, backgroundColor: tc.bg.neutral[50] },
  content: { flex: 1, alignItems: 'center', paddingHorizontal: 16, paddingTop: 158 },
  iconCircle: { width: 64, height: 64, alignItems: 'center', justifyContent: 'center', borderRadius: 32, backgroundColor: tc.bg.success[50] },
  heading: { marginTop: 18, color: tc.fg.neutral[900], textAlign: 'center', fontFamily: fontFamily.semibold, fontSize: 28, lineHeight: 36, letterSpacing: -0.5 },
  paid: { marginTop: 13, color: tc.fg.neutral[600], textAlign: 'center', fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 22 },
  strike: { textDecorationLine: 'line-through' },
  ratingCard: { width: '100%', minHeight: 106, alignItems: 'center', justifyContent: 'center', gap: 13, marginTop: 29, borderRadius: tokens.radius.medium, backgroundColor: tc.bg.neutral[0] },
  ratingQuestion: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  stars: { flexDirection: 'row', gap: 11 },
  fareCard: { width: '100%', minHeight: 68, justifyContent: 'center', gap: 8, marginTop: 12, paddingHorizontal: 12, borderRadius: tokens.radius.medium, backgroundColor: tc.bg.neutral[0] },
  fareRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  fareLabel: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  fareValue: { color: tc.fg.neutral[900], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  released: { color: tc.fg.success[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  footer: { minHeight: 90, justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 11, borderTopWidth: 1, borderTopColor: tc.bg.neutral[200], backgroundColor: tc.bg.neutral[0] },
}));
