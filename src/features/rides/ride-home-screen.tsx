import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActiveTripBanner } from '@/features/active/active-trip-banner';
import { AppHeader } from '@/features/home/components/app-header';
import { BottomNavigation } from '@/features/home/components/bottom-navigation';
import { ServiceSwitcher } from '@/features/home/components/service-switcher';
import { RideMap } from '@/features/rides/components/ride-map';
import { RidePrimaryButton } from '@/features/rides/components/ride-primary-button';
import { useCurrentRideLocation } from '@/features/rides/use-current-ride-location';
import { useRideStore } from '@/store/ride-store';
import { tokens } from '@/theme/tokens';

import { makeStyles } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';
import { WelcomeOfferBanner } from '@/features/promos/welcome-offer';

export function RideHomeScreen() {
  const styles = useStyles();
  const pickup = useRideStore((state) => state.pickup);
  const dropoff = useRideStore((state) => state.dropoff);
  const pickupLocation = useRideStore((state) => state.pickupLocation);
  // Detect the pickup only when none is set, so a pickup the customer chose is never overwritten.
  const currentLocation = useCurrentRideLocation({ auto: !pickupLocation });
  const { height: screenHeight } = useWindowDimensions();

  function continueRide() {
    // Without a real pickup point drivers cannot find the customer (and the map would guess), so ask
    // for the pickup first.
    if (!pickupLocation) {
      router.push('/ride-destination-search?field=pickup');
      return;
    }
    router.push(dropoff ? '/choose-car' : '/ride-destination-search');
  }

  return (
    <SafeAreaView edges={['left', 'right']} style={styles.screen}>
      <StatusBar style="light" />
      <AppHeader subtitle="Verified drivers · pay when your trip ends" />
      <ServiceSwitcher />
      <RideMap height={screenHeight < 700 ? 260 : 324} nearby="label" />
      <ScrollView style={styles.searchScroll} contentContainerStyle={styles.searchArea} keyboardShouldPersistTaps="handled">
        <ActiveTripBanner kind="ride" />
        <WelcomeOfferBanner style={{ marginBottom: 12 }} />
        <View style={styles.routeCard}>
          <View style={styles.timeline}>
            <View style={styles.pickupDot} />
            <View style={styles.line} />
            <View style={styles.dropoffDot} />
          </View>
          <View style={styles.routeCopy}>
            <Pressable accessibilityRole="button" accessibilityLabel="Change pickup location"
              onPress={() => router.push('/ride-destination-search?field=pickup')}
              style={({ pressed }) => pressed && styles.pressed}>
              <Text style={styles.label}>PICKUP · TAP TO CHANGE</Text>
              <Text numberOfLines={1} style={[styles.value, !pickupLocation && styles.placeholder]}>
                {currentLocation.locating ? 'Getting your current location…' : (pickupLocation && pickup) || 'Set pickup location'}
              </Text>
            </Pressable>
            <View style={styles.divider} />
            <Pressable accessibilityRole="button" accessibilityLabel="Choose drop-off location"
              onPress={() => router.push('/ride-destination-search')}
              style={({ pressed }) => pressed && styles.pressed}>
              <Text style={styles.label}>DROP OFF</Text>
              <Text numberOfLines={1} style={[styles.value, !dropoff && styles.placeholder]}>{dropoff || 'Where to?'}</Text>
            </Pressable>
          </View>
        </View>
        {currentLocation.error ? (
          <Text accessibilityRole="alert" style={styles.locationError}>{currentLocation.error}</Text>
        ) : null}
        <RidePrimaryButton label="Find a ride" onPress={continueRide} />
      </ScrollView>
      <BottomNavigation />
    </SafeAreaView>
  );
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, backgroundColor: tc.bg.neutral[0] },
  searchScroll: { flex: 1 },
  searchArea: { flexGrow: 1, gap: 12, paddingHorizontal: 16, paddingTop: 20, paddingBottom: 12 },
  routeCard: {
    minHeight: 121, flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 15,
    borderRadius: tokens.radius.medium, backgroundColor: tc.bg.neutral[50],
  },
  pressed: { opacity: 0.82 },
  timeline: { width: 21, alignItems: 'center', paddingTop: 22, paddingBottom: 21 },
  pickupDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: tc.bg.success[600] },
  line: { flex: 1, width: 2, backgroundColor: tc.bg.neutral[200] },
  dropoffDot: { width: 10, height: 10, borderRadius: 2, backgroundColor: tc.bg.amber[400] },
  routeCopy: { flex: 1, paddingLeft: 9 },
  label: { color: tc.fg.neutral[400], fontFamily: fontFamily.medium, fontSize: 11, lineHeight: 16 },
  value: { color: tc.fg.neutral[900], fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 23 },
  placeholder: { color: tc.fg.neutral[400] },
  locationError: { color: tc.fg.danger, fontFamily: fontFamily.regular, fontSize: 12, lineHeight: 16 },
  divider: { height: 1, marginVertical: 10, backgroundColor: tc.bg.neutral[200] },
}));
