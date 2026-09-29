import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RideMap } from '@/features/rides/components/ride-map';
import { useRideStore } from '@/store/ride-store';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

export function OnTripScreen() {
  const tc = useColors();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const driver = useRideStore((state) => state.selectedDriver);
  const fare = useRideStore((state) => state.agreedFare);
  const dropoff = useRideStore((state) => state.dropoff) || 'Jabi Motor Park';
  const completeRide = useRideStore((state) => state.completeRide);

  function finishRide() {
    completeRide();
    router.replace('/ride-complete');
  }

  return (
    <View style={styles.screen}>
      <StatusBar style={tc.dark ? "light" : "dark"} />
      <RideMap height={572} />
      <View style={[styles.destinationBar, { top: insets.top + 17 }]}>
        <Text numberOfLines={1} style={styles.destination}>{dropoff}</Text>
        <View style={styles.destinationDot}><View style={styles.destinationDotInner} /></View>
        <Text style={styles.time}>14 min</Text>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()}
        style={({ pressed }) => [styles.back, { top: insets.top + 9 }, pressed && styles.pressed]}>
        <Icon source="arrow-left" size={25} color={tc.fg.neutral[900]} />
      </Pressable>
      <View style={styles.panel}>
        <Text style={styles.heading}>On the way to {dropoff}</Text>
        <Text style={styles.arrival}>Arriving about 11:26 am</Text>
        <View style={styles.driverRow}>
          <View style={styles.avatar} />
          <View style={styles.driverCopy}>
            <Text style={styles.driverName}>{driver.name} · ★ {driver.rating}</Text>
            <Text style={styles.car}>Gray {driver.car}</Text>
          </View>
          <View style={styles.plate}><Text style={styles.plateText}>YAB32FB</Text></View>
          <Text style={styles.fare}>{money(fare)}</Text>
        </View>
        <View style={styles.actions}>
          <Pressable accessibilityRole="button" onPress={() => router.push('/share-trip')}
            style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
            <Text style={styles.actionText}>Share trip</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => router.push('/ride-safety')}
            style={({ pressed }) => [styles.action, styles.safetyAction, pressed && styles.pressed]}>
            <Text style={[styles.actionText, styles.safetyText]}>Safety</Text>
          </Pressable>
        </View>
        <Pressable accessibilityRole="button" onPress={finishRide}
          style={({ pressed }) => [styles.arrived, pressed && styles.pressed]}>
          <Text style={styles.actionText}>Arrived at destination</Text>
        </Pressable>
      </View>
    </View>
  );
}

function money(value: number) {
  return `₦${value.toLocaleString('en-NG')}`;
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, alignItems: 'center', backgroundColor: tc.bg.neutral[0] },
  destinationBar: {
    position: 'absolute', left: 12, right: 12, zIndex: 2, height: 40, flexDirection: 'row',
    alignItems: 'center', paddingLeft: 43, paddingRight: 12, borderRadius: tokens.radius.small,
    backgroundColor: tc.bg.neutral[0], shadowColor: tokens.color.neutral[900],
    shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 7, elevation: 3,
  },
  destination: { flex: 1, color: tc.fg.neutral[900], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  destinationDot: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center', marginHorizontal: 12, borderRadius: 14, backgroundColor: tc.bg.navy[50] },
  destinationDotInner: { width: 9, height: 9, borderRadius: 5, backgroundColor: tc.bg.neutral[0] },
  time: { color: tc.fg.neutral[900], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  back: {
    position: 'absolute', left: 16, zIndex: 3, width: 40, height: 40, alignItems: 'center', justifyContent: 'center',
    borderRadius: 20, backgroundColor: tc.bg.neutral[0], shadowColor: tokens.color.neutral[900],
    shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.12, shadowRadius: 7, elevation: 4,
  },
  panel: { width: '100%', maxWidth: 390, flex: 1, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12 },
  heading: { color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 20, lineHeight: 28 },
  arrival: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  driverRow: { minHeight: 62, flexDirection: 'row', alignItems: 'center', marginTop: 3 },
  avatar: { width: 44, height: 44, marginRight: 11, borderRadius: 22, backgroundColor: tc.bg.neutral[200] },
  driverCopy: { flex: 1 },
  driverName: { color: tc.fg.neutral[900], fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 22 },
  car: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  plate: { height: 27, justifyContent: 'center', paddingHorizontal: 9, borderRadius: 6, backgroundColor: tokens.color.neutral[900] },
  plateText: { color: tc.fg.neutral[0], fontFamily: fontFamily.medium, fontSize: 11, lineHeight: 16, letterSpacing: 0.5 },
  fare: { marginLeft: 10, color: tc.fg.neutral[900], fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 22 },
  actions: { flexDirection: 'row', gap: 9, marginTop: 4 },
  action: { flex: 1, height: 52, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: tc.bg.neutral[200], borderRadius: tokens.radius.small },
  actionText: { color: tc.fg.neutral[900], fontFamily: fontFamily.medium, fontSize: 16, lineHeight: 22 },
  safetyAction: { borderColor: tc.bg.danger },
  safetyText: { color: tc.fg.danger },
  arrived: { height: 52, alignItems: 'center', justifyContent: 'center', marginTop: 12, borderWidth: 1, borderColor: tc.bg.neutral[200], borderRadius: tokens.radius.small },
  pressed: { opacity: 0.72 },
}));
