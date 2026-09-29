import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { DriverSummary } from '@/features/rides/components/driver-summary';
import { RideBottomSheet } from '@/features/rides/components/ride-bottom-sheet';
import { RidePrimaryButton } from '@/features/rides/components/ride-primary-button';
import { useRideStore } from '@/store/ride-store';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

export function SendPriceScreen() {
  const tc = useColors();
  const styles = useStyles();
  const driver = useRideStore((state) => state.selectedDriver);
  const savedOffer = useRideStore((state) => state.offer);
  const setOffer = useRideStore((state) => state.setOffer);
  const [amount, setAmount] = useState(savedOffer);

  function submitOffer() {
    setOffer(amount);
    router.replace('/waiting-driver');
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
        <Text style={styles.askingLabel}>{driver.name.split(' ')[0]} asked for</Text>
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
      <Text style={styles.helper}>{driver.name.split(' ')[0]} can accept, decline, or send another price</Text>
      <RidePrimaryButton label={`Send ${money(amount)} offer`} onPress={submitOffer} />
    </RideBottomSheet>
  );
}

function money(value: number) {
  return `₦${value.toLocaleString('en-NG')}`;
}

const useStyles = makeStyles((tc) => ({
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
