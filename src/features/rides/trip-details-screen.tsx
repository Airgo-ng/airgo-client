import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, ScrollView, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RideMap } from '@/features/rides/components/ride-map';
import { useRideStore } from '@/store/ride-store';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

export function TripDetailsScreen() {
  const tc = useColors();
  const styles = useStyles();
  const pickup = useRideStore((state) => state.pickup);
  const dropoff = useRideStore((state) => state.dropoff) || 'Jabi Motor Park';
  const fare = useRideStore((state) => state.agreedFare);
  const payment = useRideStore((state) => state.paymentMethod);
  const driver = useRideStore((state) => state.selectedDriver);

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <StatusBar style={tc.dark ? "light" : "dark"} />
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Go back" hitSlop={12} onPress={() => router.back()}>
          <Icon source="arrow-left" size={25} color={tc.fg.neutral[900]} />
        </Pressable>
        <Text style={styles.headerTitle}>Trip details</Text>
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.mapCard}><RideMap height={150} /></View>
        <View style={styles.routeRows}>
          <RouteRow icon="record-circle-outline" label="From" value={pickup} />
          <RouteRow icon="map-marker-outline" label="To" value={dropoff} />
        </View>
        <Text style={styles.sectionTitle}>Fare</Text>
        <View style={styles.infoCard}>
          <InfoRow label="Agreed fare" value={money(fare)} />
          <InfoRow label="Paid via" value={payment} />
          <InfoRow label="Escrow" value="Released to driver" success />
        </View>
        <Text style={styles.sectionTitle}>Driver</Text>
        <View style={styles.driverCard}>
          <View style={styles.avatar} />
          <View style={styles.driverCopy}>
            <Text style={styles.driverName}>{driver.name} · ★ {driver.rating}</Text>
            <Text style={styles.driverMeta}>{driver.car} · YAB32FB</Text>
          </View>
        </View>
        <Pressable accessibilityRole="button" onPress={() => router.push('/ride-safety')}
          style={({ pressed }) => [styles.helpButton, pressed && styles.pressed]}>
          <Text style={styles.helpText}>Get help with this trip</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function RouteRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  const tc = useColors();
  const styles = useStyles();
  return (
    <View style={styles.routeRow}>
      <Icon source={icon} size={22} color={tc.fg.neutral[600]} />
      <View style={styles.routeCopy}>
        <Text style={styles.routeLabel}>{label}</Text>
        <Text style={styles.routeValue}>{value}</Text>
      </View>
    </View>
  );
}

function InfoRow({ label, success = false, value }: { label: string; success?: boolean; value: string }) {
  const styles = useStyles();
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={[styles.infoValue, success && styles.success]}>{value}</Text>
    </View>
  );
}

function money(value: number) {
  return `₦${value.toLocaleString('en-NG')}`;
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, backgroundColor: tc.bg.neutral[50] },
  header: { height: 64, flexDirection: 'row', alignItems: 'center', gap: 20, paddingHorizontal: 18, borderBottomWidth: 1, borderBottomColor: tc.bg.neutral[200], backgroundColor: tc.bg.neutral[0] },
  headerTitle: { color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 18, lineHeight: 25 },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 30 },
  mapCard: { width: '100%', height: 150, overflow: 'hidden', borderRadius: tokens.radius.medium },
  routeRows: { gap: 11, marginTop: 17, marginBottom: 19 },
  routeRow: { minHeight: 34, flexDirection: 'row', alignItems: 'center', gap: 8 },
  routeCopy: { flex: 1 },
  routeLabel: { color: tc.fg.neutral[400], fontFamily: fontFamily.medium, fontSize: 11, lineHeight: 16 },
  routeValue: { color: tc.fg.neutral[900], fontFamily: fontFamily.regular, fontSize: 15, lineHeight: 21 },
  sectionTitle: { marginBottom: 12, color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 20, lineHeight: 28 },
  infoCard: { minHeight: 96, justifyContent: 'center', gap: 8, marginBottom: 20, paddingHorizontal: 12, borderRadius: tokens.radius.medium, backgroundColor: tc.bg.neutral[0] },
  infoRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  infoLabel: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  infoValue: { color: tc.fg.neutral[900], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  success: { color: tc.fg.success[600] },
  driverCard: { minHeight: 65, flexDirection: 'row', alignItems: 'center', marginBottom: 21, paddingHorizontal: 12, borderRadius: tokens.radius.medium, backgroundColor: tc.bg.neutral[0] },
  avatar: { width: 40, height: 40, marginRight: 11, borderRadius: 20, backgroundColor: tc.bg.neutral[200] },
  driverCopy: { flex: 1 },
  driverName: { color: tc.fg.neutral[900], fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 22 },
  driverMeta: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  helpButton: { height: 52, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: tc.bg.neutral[200], borderRadius: tokens.radius.small, backgroundColor: tc.bg.neutral[0] },
  helpText: { color: tc.fg.neutral[900], fontFamily: fontFamily.medium, fontSize: 16, lineHeight: 22 },
  pressed: { opacity: 0.72 },
}));
