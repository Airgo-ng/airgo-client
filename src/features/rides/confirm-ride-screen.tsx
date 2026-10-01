import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { DriverSummary } from '@/features/rides/components/driver-summary';
import { RideBottomSheet } from '@/features/rides/components/ride-bottom-sheet';
import { RidePrimaryButton } from '@/features/rides/components/ride-primary-button';
import { useRideStore } from '@/store/ride-store';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

export function ConfirmRideScreen() {
  const tc = useColors();
  const styles = useStyles();
  const driver = useRideStore((state) => state.selectedDriver);
  const fare = useRideStore((state) => state.agreedFare);
  const paymentMethod = useRideStore((state) => state.paymentMethod);
  const fareLabel = money(fare);

  function confirmRide() {
    router.replace('/driver-on-way');
  }

  return (
    <RideBottomSheet minHeight={480} onClose={() => router.back()}>
      <View style={styles.header}>
        <Text style={styles.heading}>Confirm your ride</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Close" hitSlop={12} onPress={() => router.back()}>
          <Icon source="close" size={25} color={tc.fg.neutral[900]} />
        </Pressable>
      </View>
      <DriverSummary card driver={driver} />
      <View style={styles.fareRow}>
        <Text style={styles.fareLabel}>Agreed fare</Text>
        <Text style={styles.fare}>{fareLabel}</Text>
      </View>
      <View style={styles.paymentCard}>
        <Icon source="bank-outline" size={24} color={tc.fg.neutral[600]} />
        <View style={styles.paymentCopy}>
          <Text style={styles.paymentMethod}>{paymentMethod}</Text>
          <Text style={styles.paymentDetail}>Paystack secured</Text>
        </View>
        <Pressable accessibilityRole="button" onPress={() => router.push('/ride-payment')} hitSlop={10}>
          <Text style={styles.change}>Change</Text>
        </Pressable>
      </View>
      <View style={styles.escrowCard}>
        <Icon source="shield-check-outline" size={24} color={tc.fg.navy[700]} />
        <View style={styles.escrowCopy}>
          <Text style={styles.escrowTitle}>Held in escrow, not paid yet</Text>
          <Text style={styles.escrowText}>Airgo holds your {fareLabel} now and releases it to {driver.name.split(' ')[0]} only when you arrive. Cancel before pickup and you get it all back.</Text>
        </View>
      </View>
      <RidePrimaryButton label={`Confirm and hold ${fareLabel}`} onPress={confirmRide} />
    </RideBottomSheet>
  );
}

function money(value: number) {
  return `₦${value.toLocaleString('en-NG')}`;
}

const useStyles = makeStyles((tc) => ({
  header: { height: 43, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  heading: { color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 20, lineHeight: 28 },
  fareRow: { minHeight: 68, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  fareLabel: { color: tc.fg.neutral[900], fontFamily: fontFamily.regular, fontSize: 15, lineHeight: 21 },
  fare: { color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 30, lineHeight: 38 },
  paymentCard: {
    minHeight: 62, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12,
    borderWidth: 1, borderColor: tc.bg.neutral[200], borderRadius: tokens.radius.small,
  },
  paymentCopy: { flex: 1 },
  paymentMethod: { color: tc.fg.neutral[900], fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 22 },
  paymentDetail: { color: tc.fg.neutral[600], fontFamily: fontFamily.medium, fontSize: 11, lineHeight: 17 },
  change: { color: tc.fg.navy[700], fontFamily: fontFamily.medium, fontSize: 14, lineHeight: 20 },
  escrowCard: {
    minHeight: 102, flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginVertical: 16,
    padding: 12, borderRadius: tokens.radius.medium, backgroundColor: tc.bg.navy[50],
  },
  escrowCopy: { flex: 1 },
  escrowTitle: { color: tc.fg.neutral[900], fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 22 },
  escrowText: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 18 },
}));
