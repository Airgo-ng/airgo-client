import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { RideBottomSheet } from '@/features/rides/components/ride-bottom-sheet';
import { RidePrimaryButton } from '@/features/rides/components/ride-primary-button';
import { useRideStore } from '@/store/ride-store';
import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

export function OfferDeclinedScreen() {
  const driver = useRideStore((state) => state.selectedDriver);
  const offer = useRideStore((state) => state.offer);
  const setOffer = useRideStore((state) => state.setOffer);
  const driverFirstName = driver.name.split(' ')[0];

  function sendHigherOffer() {
    setOffer(Math.min(driver.price - 500, offer + 500));
    router.replace('/send-price');
  }

  return (
    <RideBottomSheet minHeight={400}>
      <View style={styles.warningIcon}>
        <Icon source="alert-circle-outline" size={28} color={tokens.color.amber[600]} />
      </View>
      <Text style={styles.heading}>{driverFirstName} declined your offer</Text>
      <Text style={styles.body}>Your {money(offer)} offer was too low for {driverFirstName}. Try a higher price, or choose another driver.</Text>
      <View style={styles.hint}>
        <Text style={styles.hintText}>Most drivers here accept around {money(driver.price)}</Text>
      </View>
      <RidePrimaryButton label="Send a higher offer" onPress={sendHigherOffer} />
      <Pressable accessibilityRole="button" onPress={() => router.replace('/driver-bids')}
        style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}>
        <Text style={styles.secondaryText}>See other bids</Text>
      </Pressable>
    </RideBottomSheet>
  );
}

function money(value: number) {
  return `₦${value.toLocaleString('en-NG')}`;
}

const styles = StyleSheet.create({
  warningIcon: {
    width: 56, height: 56, alignSelf: 'center', alignItems: 'center', justifyContent: 'center',
    borderRadius: 28, backgroundColor: tokens.color.amber[50],
  },
  heading: { marginTop: 17, color: tokens.color.neutral[900], textAlign: 'center', fontFamily: fontFamily.semibold, fontSize: 17, lineHeight: 24 },
  body: { marginTop: 14, paddingHorizontal: 12, color: tokens.color.neutral[600], textAlign: 'center', fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  hint: { minHeight: 42, alignItems: 'center', justifyContent: 'center', marginTop: 25, marginBottom: 22, borderRadius: tokens.radius.small, backgroundColor: tokens.color.neutral[50] },
  hintText: { color: tokens.color.neutral[600], textAlign: 'center', fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  secondary: {
    height: 52, alignItems: 'center', justifyContent: 'center', marginTop: 10,
    borderWidth: 1, borderColor: tokens.color.neutral[200], borderRadius: tokens.radius.small,
  },
  secondaryText: { color: tokens.color.neutral[900], fontFamily: fontFamily.medium, fontSize: 17, lineHeight: 24 },
  pressed: { opacity: 0.72 },
});
