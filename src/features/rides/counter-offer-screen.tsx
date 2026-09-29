import { router } from 'expo-router';
import { Pressable } from 'react-native';
import { Text } from 'react-native-paper';

import { DriverSummary } from '@/features/rides/components/driver-summary';
import { RideBottomSheet } from '@/features/rides/components/ride-bottom-sheet';
import { RidePrimaryButton } from '@/features/rides/components/ride-primary-button';
import { useRideStore } from '@/store/ride-store';
import { tokens } from '@/theme/tokens';

import { makeStyles } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

export function CounterOfferScreen() {
  const styles = useStyles();
  const driver = useRideStore((state) => state.selectedDriver);
  const offer = useRideStore((state) => state.offer);
  const setAgreedFare = useRideStore((state) => state.setAgreedFare);
  const counter = Math.round(((driver.price + offer) / 2) / 100) * 100;

  function acceptCounter() {
    setAgreedFare(counter);
    router.replace('/confirm-ride');
  }

  return (
    <RideBottomSheet minHeight={330}>
      <DriverSummary driver={driver} />
      <Text style={styles.context}>You offered {money(offer)} · {driver.name.split(' ')[0]} counters with</Text>
      <Text style={styles.counter}>{money(counter)}</Text>
      <Text style={styles.description}>Meets you in the middle. Accept to confirm the ride.</Text>
      <RidePrimaryButton label={`Accept ${money(counter)}`} onPress={acceptCounter} />
      <Pressable accessibilityRole="button" onPress={() => router.replace('/driver-bids')}
        style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}>
        <Text style={styles.secondaryText}>Decline, see other bids</Text>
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
