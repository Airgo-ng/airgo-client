import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, ScrollView, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RideMap } from '@/features/rides/components/ride-map';
import { type RideDriver, useRideStore } from '@/store/ride-store';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

const initialBids: RideDriver[] = [
  { id: 'david', name: 'David A.', rating: '4.69', car: 'Toyota Corolla', arrival: '4 min away', price: 4500 },
  { id: 'musa', name: 'Musa I.', rating: '4.91', car: 'Kia Rio', arrival: '9 min away', price: 5000 },
  { id: 'chidi', name: 'Chidi O.', rating: '4.77', car: 'Honda Accord', arrival: '2 min away', price: 4800 },
];

export function DriverBidsScreen() {
  const tc = useColors();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const setSelectedDriver = useRideStore((state) => state.setSelectedDriver);

  function counterBid(bid: RideDriver) {
    setSelectedDriver(bid);
    router.push('/send-price');
  }

  function acceptBid(bid: RideDriver) {
    setSelectedDriver(bid);
    router.push('/confirm-ride');
  }

  return (
    <View style={styles.screen}>
      <StatusBar style={tc.dark ? "light" : "dark"} />
      <RideMap height={374} />
      <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()}
        style={({ pressed }) => [styles.back, { top: insets.top + 9 }, pressed && styles.pressed]}>
        <Icon source="arrow-left" size={25} color={tc.fg.neutral[900]} />
      </Pressable>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false} bounces={false}>
        <View style={styles.headingRow}>
          <Text style={styles.heading}>3 drivers bid</Text>
          <Text style={styles.timer}>1:24 left</Text>
        </View>
        <Text style={styles.subtitle}>Accept a price or send your own</Text>
        <View style={styles.bidList}>
          {initialBids.map((bid) => (
            <View key={bid.id} style={styles.bidCard}>
              <View style={styles.bidTop}>
                <View style={styles.avatar} />
                <View style={styles.driverCopy}>
                  <Text style={styles.driverName}>{bid.name} · ★ {bid.rating}</Text>
                  <Text style={styles.driverMeta}>{bid.car} · {bid.arrival}</Text>
                </View>
                <Text style={styles.price}>₦{bid.price.toLocaleString('en-NG')}</Text>
              </View>
              <View style={styles.actions}>
                <Pressable accessibilityRole="button" onPress={() => counterBid(bid)}
                  style={({ pressed }) => [styles.counterButton, pressed && styles.pressed]}>
                  <Text style={styles.actionText}>Counter</Text>
                </Pressable>
                <Pressable accessibilityRole="button" onPress={() => acceptBid(bid)}
                  style={({ pressed }) => [styles.acceptButton, pressed && styles.pressed]}>
                  <Text style={[styles.actionText, styles.onAction]}>Accept</Text>
                </Pressable>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, alignItems: 'center', backgroundColor: tc.bg.neutral[0] },
  back: {
    position: 'absolute', left: 16, zIndex: 3, width: 40, height: 40, alignItems: 'center', justifyContent: 'center',
    borderRadius: 20, backgroundColor: tc.bg.neutral[0], shadowColor: tokens.color.neutral[900],
    shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.12, shadowRadius: 7, elevation: 4,
  },
  scroll: { width: '100%', maxWidth: 390, flex: 1, backgroundColor: tc.bg.neutral[0] },
  content: { paddingHorizontal: 16, paddingTop: 15, paddingBottom: 20 },
  headingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  heading: { color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 20, lineHeight: 28 },
  timer: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  subtitle: { marginTop: 3, color: tc.fg.neutral[400], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  bidList: { gap: 9, marginTop: 14 },
  bidCard: {
    minHeight: 119, padding: 11, borderWidth: 1, borderColor: tc.bg.neutral[200],
    borderRadius: tokens.radius.medium, backgroundColor: tc.bg.neutral[0],
  },
  bidTop: { minHeight: 45, flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 36, height: 36, marginRight: 9, borderRadius: 18, backgroundColor: tc.bg.neutral[200] },
  driverCopy: { flex: 1 },
  driverName: { color: tc.fg.neutral[900], fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 22 },
  driverMeta: { color: tc.fg.neutral[600], fontFamily: fontFamily.medium, fontSize: 11, lineHeight: 17 },
  price: { color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 20, lineHeight: 28 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 7 },
  counterButton: {
    flex: 1, height: 44, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: tc.bg.neutral[200], borderRadius: tokens.radius.small,
  },
  acceptButton: {
    flex: 1, height: 44, alignItems: 'center', justifyContent: 'center',
    borderRadius: tokens.radius.small, backgroundColor: tc.bg.amber[400],
  },
  onAction: { color: tokens.color.neutral[900] },
  actionText: { color: tc.fg.neutral[900], fontFamily: fontFamily.medium, fontSize: 15, lineHeight: 21 },
  pressed: { opacity: 0.72 },
}));
