import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { DriverSummary } from '@/features/rides/components/driver-summary';
import { RideBottomSheet } from '@/features/rides/components/ride-bottom-sheet';
import { RidePrimaryButton } from '@/features/rides/components/ride-primary-button';
import { ridesApi } from '@/features/rides/rides-api';
import { useRideStore } from '@/store/ride-store';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

export function SendPriceScreen() {
  const tc = useColors();
  const styles = useStyles();
  const driver = useRideStore((state) => state.selectedDriver);
  const rideRequestId = useRideStore((state) => state.rideRequestId);
  const savedOffer = useRideStore((state) => state.offer);
  const setOffer = useRideStore((state) => state.setOffer);
  const setRideBookingId = useRideStore((state) => state.setRideBookingId);
  const [amount, setAmount] = useState(savedOffer || Math.max(500, driver.price - 500));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const firstName = driver.name.split(' ')[0];

  async function submitOffer() {
    setBusy(true); setError('');
    try {
      // The backend books this driver at the countered price and waits for them to accept, decline or counter.
      const { booking } = await ridesApi.selectDriver(rideRequestId, driver.id, amount);
      setOffer(amount);
      setRideBookingId(booking._id);
      router.replace('/waiting-driver');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not send your offer.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <RideBottomSheet minHeight={423} onClose={() => router.back()}>
      <View style={styles.header}>
        <Text style={styles.heading}>Send your price</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Close" hitSlop={12} onPress={() => router.back()}>
          <Icon source="close" size={25} color={tc.fg.neutral[900]} />
        </Pressable>
      </View>
      <DriverSummary driver={driver} />
      <View style={styles.asking}>
        <Text style={styles.askingLabel}>{firstName} asked for</Text>
        <Text style={styles.askingPrice}>{money(driver.price)}</Text>
      </View>
      <Text style={styles.offerLabel}>Your offer</Text>
      <View style={styles.stepper}>
        <Pressable accessibilityRole="button" accessibilityLabel="Decrease offer"
          onPress={() => setAmount((value) => Math.max(500, value - 500))} style={styles.stepButton}>
          <Icon source="minus" size={26} color={tc.fg.neutral[900]} />
        </Pressable>
        <Text style={styles.amount}>{money(amount)}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Increase offer"
          onPress={() => setAmount((value) => value + 500)} style={styles.stepButton}>
          <Icon source="plus" size={26} color={tc.fg.neutral[900]} />
        </Pressable>
      </View>
      <Text style={styles.helper}>{firstName} can accept, decline, or send another price</Text>
      {error ? <Text accessibilityRole="alert" style={styles.errorText}>{error}</Text> : null}
      <RidePrimaryButton label={busy ? 'Sending…' : `Send ${money(amount)} offer`} onPress={() => void submitOffer()} />
    </RideBottomSheet>
  );
}

function money(value: number) {
  return `₦${value.toLocaleString('en-NG')}`;
}

const useStyles = makeStyles((tc) => ({
  errorText: { color: tc.fg.danger, fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20, textAlign: 'center' },
  header: { height: 43, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  heading: { color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 20, lineHeight: 28 },
  asking: { alignItems: 'center', marginTop: 12, marginBottom: 17 },
  askingLabel: { color: tc.fg.neutral[600], fontFamily: fontFamily.medium, fontSize: 11, lineHeight: 17 },
  askingPrice: { color: tc.fg.neutral[400], textDecorationLine: 'line-through', fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 22 },
  offerLabel: { marginBottom: 7, color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  stepper: {
    height: 62, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 12, borderRadius: tokens.radius.small, backgroundColor: tc.bg.neutral[50],
  },
  stepButton: {
    width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5,
    borderColor: tc.bg.neutral[200], borderRadius: 19, backgroundColor: tc.bg.neutral[0],
  },
  amount: { color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 29, lineHeight: 38 },
  helper: { marginVertical: 10, textAlign: 'center', color: tc.fg.neutral[400], fontFamily: fontFamily.medium, fontSize: 11, lineHeight: 17 },
}));
