import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Linking, Pressable, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RideMap } from '@/features/rides/components/ride-map';
import { useRideStore } from '@/store/ride-store';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

export function DriverOnWayScreen() {
  const tc = useColors();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const driver = useRideStore((state) => state.selectedDriver);
  const fare = useRideStore((state) => state.agreedFare);

  return (
    <View style={styles.screen}>
      <StatusBar style={tc.dark ? "light" : "dark"} />
      <RideMap height={446} />
      <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()}
        style={({ pressed }) => [styles.back, { top: insets.top + 9 }, pressed && styles.pressed]}>
        <Icon source="arrow-left" size={25} color={tc.fg.neutral[900]} />
      </Pressable>
      <View style={styles.panel}>
        <Text style={styles.heading}>{driver.name.split(' ')[0]} is 4 minutes away</Text>
        <Text style={styles.pickup}>Meet at Ibrahim Otaru Saliu Cres</Text>
        <View style={styles.driverRow}>
          <View style={styles.avatar} />
          <View style={styles.driverCopy}>
            <Text style={styles.driverName}>{driver.name} · ★ {driver.rating}</Text>
            <Text style={styles.car}>Gray {driver.car}</Text>
          </View>
          <View style={styles.plate}><Text style={styles.plateText}>YAB32FB</Text></View>
        </View>
        <View style={styles.divider} />
        <View style={styles.contactActions}>
          <OutlinedAction label="Call" onPress={() => void Linking.openURL('tel:+2348031234567')} />
          <OutlinedAction label="Message" onPress={() => void Linking.openURL('sms:+2348031234567')} />
        </View>
        <View style={styles.escrowBanner}>
          <Icon source="shield-check-outline" size={22} color={tc.fg.navy[700]} />
          <Text style={styles.escrowText}>{money(fare)} held by Airgo. Paid to {driver.name.split(' ')[0]} when you arrive.</Text>
        </View>
        <Pressable accessibilityRole="button" onPress={() => router.push('/cancel-ride')}
          style={({ pressed }) => [styles.cancel, pressed && styles.pressed]}>
          <Text style={styles.cancelText}>Cancel ride</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => router.replace('/on-trip')}
          style={({ pressed }) => [styles.arrived, pressed && styles.pressed]}>
          <Text style={styles.arrivedText}>Driver has arrived</Text>
        </Pressable>
      </View>
    </View>
  );
}

function OutlinedAction({ label, onPress }: { label: string; onPress: () => void }) {
  const styles = useStyles();
  return (
    <Pressable accessibilityRole="button" onPress={onPress}
      style={({ pressed }) => [styles.outlinedAction, pressed && styles.pressed]}>
      <Text style={styles.outlinedText}>{label}</Text>
    </Pressable>
  );
}

function money(value: number) {
  return `₦${value.toLocaleString('en-NG')}`;
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, alignItems: 'center', backgroundColor: tc.bg.neutral[0] },
  back: {
    position: 'absolute', left: 16, zIndex: 3, width: 40, height: 40, alignItems: 'center', justifyContent: 'center',
    borderRadius: 20, backgroundColor: tc.bg.neutral[0], shadowColor: tokens.color.neutral[900],
    shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.12, shadowRadius: 7, elevation: 4,
  },
  panel: { width: '100%', maxWidth: 390, flex: 1, paddingHorizontal: 16, paddingTop: 15, paddingBottom: 18 },
  heading: { color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 21, lineHeight: 29 },
  pickup: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  driverRow: { minHeight: 69, flexDirection: 'row', alignItems: 'center', marginTop: 7 },
  avatar: { width: 44, height: 44, marginRight: 11, borderRadius: 22, backgroundColor: tc.bg.neutral[200] },
  driverCopy: { flex: 1 },
  driverName: { color: tc.fg.neutral[900], fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 22 },
  car: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  plate: { height: 27, justifyContent: 'center', paddingHorizontal: 10, borderRadius: 6, backgroundColor: tokens.color.neutral[900] },
  plateText: { color: tc.fg.neutral[0], fontFamily: fontFamily.medium, fontSize: 11, lineHeight: 16, letterSpacing: 0.5 },
  divider: { height: 1, backgroundColor: tc.bg.neutral[200] },
  contactActions: { flexDirection: 'row', gap: 9, marginTop: 14 },
  outlinedAction: { flex: 1, height: 52, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: tc.bg.neutral[200], borderRadius: tokens.radius.small },
  outlinedText: { color: tc.fg.neutral[900], fontFamily: fontFamily.medium, fontSize: 17, lineHeight: 24 },
  escrowBanner: { minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: 9, marginTop: 14, paddingHorizontal: 12, borderRadius: tokens.radius.small, backgroundColor: tc.bg.navy[50] },
  escrowText: { flex: 1, color: tc.fg.neutral[600], fontFamily: fontFamily.medium, fontSize: 11, lineHeight: 16 },
  cancel: { alignSelf: 'center', paddingHorizontal: 24, paddingVertical: 22 },
  cancelText: { color: tc.fg.danger, fontFamily: fontFamily.medium, fontSize: 16, lineHeight: 22 },
  arrived: { height: 52, alignItems: 'center', justifyContent: 'center', marginTop: 'auto', borderWidth: 1, borderColor: tc.bg.neutral[200], borderRadius: tokens.radius.small },
  arrivedText: { color: tc.fg.neutral[900], fontFamily: fontFamily.medium, fontSize: 17, lineHeight: 24 },
  pressed: { opacity: 0.72 },
}));
