import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { RidePrimaryButton } from '@/features/rides/components/ride-primary-button';
import { bookingFare, ridesApi } from '@/features/rides/rides-api';
import { useRideStore } from '@/store/ride-store';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

/** Figma R8: trip finished. The passenger pays the driver directly, by transfer or cash. */
export function RideCompleteScreen() {
  const tc = useColors();
  const styles = useStyles();
  const paymentMethod = useRideStore((state) => state.paymentMethod);
  const insets = useSafeAreaInsets();
  const driver = useRideStore((state) => state.selectedDriver);
  const storedFare = useRideStore((state) => state.agreedFare);
  const rating = useRideStore((state) => state.rating);
  const setRating = useRideStore((state) => state.setRating);
  const rideBookingId = useRideStore((state) => state.rideBookingId);
  const driverFirstName = driver.name.split(' ')[0] || 'your driver';

  const { data: booking } = useQuery({
    queryKey: ['ride-booking', rideBookingId],
    queryFn: () => ridesApi.booking(rideBookingId),
    enabled: !!rideBookingId,
  });
  const fare = bookingFare(booking) || storedFare;
  const dropoff = (booking?.deliveryAddress?.match(/To:\s*([^|]+)/)?.[1] || '').split(',')[0].trim();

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
        {dropoff ? <Text style={styles.paid}>{dropoff}</Text> : null}
        <View style={styles.payCard}>
          <Text style={styles.payLabel}>Pay {driverFirstName} directly</Text>
          <Text style={styles.payAmount}>{money(fare)}</Text>
          <View style={styles.settleRow}>
            <Icon source={paymentMethod === 'Bank transfer' ? 'bank-outline' : 'cash'} size={22} color={tc.fg.neutral[600]} />
            <View>
              <Text style={styles.settleTitle}>{paymentMethod === 'Bank transfer' ? 'Transfer to your driver' : 'Pay your driver in cash'}</Text>
              <Text style={styles.settleCopy}>As you chose when booking</Text>
            </View>
          </View>
        </View>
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
      </View>
      <View style={[styles.footer, { paddingBottom: Math.max(11, insets.bottom + 8) }]}>
        <RidePrimaryButton label="Done" onPress={done} />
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
  content: { flex: 1, alignItems: 'center', paddingHorizontal: 16, paddingTop: 72 },
  iconCircle: { width: 64, height: 64, alignItems: 'center', justifyContent: 'center', borderRadius: 32, backgroundColor: tc.bg.success[50] },
  heading: { marginTop: 18, color: tc.fg.neutral[900], textAlign: 'center', fontFamily: fontFamily.semibold, fontSize: 28, lineHeight: 36, letterSpacing: -0.5 },
  paid: { marginTop: 13, color: tc.fg.neutral[600], textAlign: 'center', fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 22 },
  strike: { textDecorationLine: 'line-through' },
  payCard: { width: '100%', alignItems: 'center', gap: 8, marginTop: 24, padding: 16, borderRadius: tokens.radius.medium, backgroundColor: tc.bg.neutral[0] },
  payLabel: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  payAmount: { color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 36, lineHeight: 44, letterSpacing: -0.5 },
  settleRow: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 4, padding: 12, borderRadius: tokens.radius.small, backgroundColor: tc.bg.neutral[50] },
  settleTitle: { color: tc.fg.neutral[900], fontFamily: fontFamily.regular, fontSize: 15, lineHeight: 20 },
  settleCopy: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 12, lineHeight: 16 },
  ratingCard: { width: '100%', minHeight: 106, alignItems: 'center', justifyContent: 'center', gap: 13, marginTop: 12, borderRadius: tokens.radius.medium, backgroundColor: tc.bg.neutral[0] },
  ratingQuestion: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  stars: { flexDirection: 'row', gap: 11 },
  fareCard: { width: '100%', minHeight: 68, justifyContent: 'center', gap: 8, marginTop: 12, paddingHorizontal: 12, borderRadius: tokens.radius.medium, backgroundColor: tc.bg.neutral[0] },
  fareRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  fareLabel: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  fareValue: { color: tc.fg.neutral[900], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  released: { color: tc.fg.success[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  footer: { minHeight: 90, justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 11, borderTopWidth: 1, borderTopColor: tc.bg.neutral[200], backgroundColor: tc.bg.neutral[0] },
}));
