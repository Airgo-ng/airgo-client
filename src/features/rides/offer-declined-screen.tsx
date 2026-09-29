import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { RideBottomSheet } from '@/features/rides/components/ride-bottom-sheet';
import { RidePrimaryButton } from '@/features/rides/components/ride-primary-button';
import { useRideStore } from '@/store/ride-store';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

/** Figma R5c. Once a driver declines, that booking is closed, so the way forward is a fresh search. */
export function OfferDeclinedScreen() {
  const tc = useColors();
  const styles = useStyles();
  const driver = useRideStore((state) => state.selectedDriver);
  const offer = useRideStore((state) => state.offer);
  const driverFirstName = driver.name.split(' ')[0];

  function searchAgain() {
    useRideStore.getState().resetTrip();
    router.replace('/finding-drivers');
  }

  return (
    <RideBottomSheet minHeight={400}>
      <View style={styles.warningIcon}>
        <Icon source="alert-circle-outline" size={28} color={tc.fg.amber[600]} />
      </View>
      <Text style={styles.heading}>{driverFirstName} declined your offer</Text>
      <Text style={styles.body}>Your {money(offer)} offer was too low for {driverFirstName}. Search again and try a higher price, or accept another driver&apos;s bid.</Text>
      {driver.price ? (
        <View style={styles.hint}>
          <Text style={styles.hintText}>{driverFirstName} asked for {money(driver.price)}</Text>
        </View>
      ) : null}
      <RidePrimaryButton label="Find drivers again" onPress={searchAgain} />
      <Pressable accessibilityRole="button" onPress={() => { useRideStore.getState().resetTrip(); router.replace('/'); }}
        style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}>
        <Text style={styles.secondaryText}>Back to home</Text>
      </Pressable>
    </RideBottomSheet>
  );
}

function money(value: number) {
  return `₦${value.toLocaleString('en-NG')}`;
}

const useStyles = makeStyles((tc) => ({
  warningIcon: {
    width: 56, height: 56, alignSelf: 'center', alignItems: 'center', justifyContent: 'center',
    borderRadius: 28, backgroundColor: tc.bg.amber[50],
  },
  heading: { marginTop: 17, color: tc.fg.neutral[900], textAlign: 'center', fontFamily: fontFamily.semibold, fontSize: 17, lineHeight: 24 },
  body: { marginTop: 14, paddingHorizontal: 12, color: tc.fg.neutral[600], textAlign: 'center', fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  hint: { minHeight: 42, alignItems: 'center', justifyContent: 'center', marginTop: 25, marginBottom: 22, borderRadius: tokens.radius.small, backgroundColor: tc.bg.neutral[50] },
  hintText: { color: tc.fg.neutral[600], textAlign: 'center', fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  secondary: {
    height: 52, alignItems: 'center', justifyContent: 'center', marginTop: 10,
    borderWidth: 1, borderColor: tc.bg.neutral[200], borderRadius: tokens.radius.small,
  },
  secondaryText: { color: tc.fg.neutral[900], fontFamily: fontFamily.medium, fontSize: 17, lineHeight: 24 },
  pressed: { opacity: 0.72 },
}));
