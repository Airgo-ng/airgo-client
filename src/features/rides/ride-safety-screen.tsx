import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Linking, Pressable, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useRideStore } from '@/store/ride-store';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

export function RideSafetyScreen() {
  const tc = useColors();
  const styles = useStyles();
  const driver = useRideStore((state) => state.selectedDriver);
  const rideBookingId = useRideStore((state) => state.rideBookingId);
  const tripRef = rideBookingId ? `Trip ${rideBookingId.slice(0, 12).toUpperCase()}` : '';
  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right', 'bottom']}>
      <StatusBar style={tc.dark ? "light" : "dark"} />
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close" hitSlop={12} onPress={() => router.back()}>
          <Icon source="close" size={25} color={tc.fg.neutral[900]} />
        </Pressable>
        <Text style={styles.heading}>Safety</Text>
      </View>
      <View style={styles.content}>
        <View style={styles.driverCard}>
          <View style={styles.avatar} />
          <View style={styles.driverCopy}>
            <Text style={styles.driverName}>{[driver.name, driver.car].filter(Boolean).join(' · ')}</Text>
            <Text style={styles.driverMeta}>{[driver.plate, tripRef].filter(Boolean).join(' · ')}</Text>
          </View>
        </View>
        <SafetyAction icon="phone-outline" title="Call emergency services" subtitle="112 · Nigeria emergency line"
          danger onPress={() => void Linking.openURL('tel:112')} />
        <SafetyAction icon="share-variant-outline" title="Share my live trip" subtitle="Send your route to someone you trust"
          onPress={() => router.push('/share-trip')} />
        <SafetyAction icon="message-outline" title="Report a problem to Airgo" subtitle="We respond within minutes"
          onPress={() => void Linking.openURL(`mailto:support@airgo.ng?subject=${encodeURIComponent(`Ride problem ${tripRef}`)}`)} />
      </View>
    </SafeAreaView>
  );
}

function SafetyAction({ danger = false, icon, onPress, subtitle, title }: {
  danger?: boolean; icon: string; onPress: () => void; subtitle: string; title: string;
}) {
  const tc = useColors();
  const styles = useStyles();
  return (
    <Pressable accessibilityRole="button" onPress={onPress}
      style={({ pressed }) => [styles.action, danger && styles.dangerAction, pressed && styles.pressed]}>
      <Icon source={icon} size={24} color={danger ? tc.fg.danger : tc.fg.neutral[600]} />
      <View style={styles.actionCopy}>
        <Text style={styles.actionTitle}>{title}</Text>
        <Text style={styles.actionSubtitle}>{subtitle}</Text>
      </View>
      <Icon source="chevron-right" size={27} color={tc.fg.neutral[400]} />
    </Pressable>
  );
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, backgroundColor: tc.bg.neutral[50] },
  header: { height: 64, flexDirection: 'row', alignItems: 'center', gap: 20, paddingHorizontal: 18, borderBottomWidth: 1, borderBottomColor: tc.bg.neutral[200], backgroundColor: tc.bg.neutral[0] },
  heading: { color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 18, lineHeight: 25 },
  content: { gap: 10, padding: 16 },
  driverCard: { minHeight: 65, flexDirection: 'row', alignItems: 'center', marginBottom: 8, paddingHorizontal: 12, borderRadius: tokens.radius.medium, backgroundColor: tc.bg.neutral[0] },
  avatar: { width: 40, height: 40, marginRight: 10, borderRadius: 20, backgroundColor: tc.bg.neutral[200] },
  driverCopy: { flex: 1 },
  driverName: { color: tc.fg.neutral[900], fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 22 },
  driverMeta: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  action: { minHeight: 63, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, borderWidth: 1, borderColor: tc.bg.neutral[200], borderRadius: tokens.radius.medium, backgroundColor: tc.bg.neutral[0] },
  dangerAction: { borderWidth: 1.5, borderColor: tc.bg.danger },
  actionCopy: { flex: 1 },
  actionTitle: { color: tc.fg.neutral[900], fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 22 },
  actionSubtitle: { color: tc.fg.neutral[600], fontFamily: fontFamily.medium, fontSize: 11, lineHeight: 17 },
  pressed: { opacity: 0.72 },
}));
