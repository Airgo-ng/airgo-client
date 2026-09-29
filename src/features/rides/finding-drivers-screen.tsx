import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Animated, Pressable, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RideMap } from '@/features/rides/components/ride-map';
import { useRideStore } from '@/store/ride-store';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

const SEARCH_DURATION = 8_000;

export function FindingDriversScreen() {
  const tc = useColors();
  const styles = useStyles();
  const { result } = useLocalSearchParams<{ result?: string }>();
  const insets = useSafeAreaInsets();
  const pickup = useRideStore((state) => state.pickup);
  const dropoff = useRideStore((state) => state.dropoff) || 'Jabi Motor Park';
  const [progress] = useState(() => new Animated.Value(0.04));
  const [secondsLeft, setSecondsLeft] = useState(118);

  useEffect(() => {
    const animation = Animated.timing(progress, { toValue: 1, duration: SEARCH_DURATION, useNativeDriver: false });
    animation.start(({ finished }) => {
      if (finished) router.replace(result === 'none' ? '/no-drivers' : '/driver-bids');
    });
    const timer = setInterval(() => setSecondsLeft((value) => Math.max(0, value - 1)), 1000);
    return () => { animation.stop(); clearInterval(timer); };
  }, [progress, result]);

  return (
    <View style={styles.screen}>
      <StatusBar style={tc.dark ? "light" : "dark"} />
      <RideMap height={592} variant="searching" />
      <View style={[styles.tripCard, { top: insets.top + 12 }]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Cancel search" onPress={() => router.back()}
          style={({ pressed }) => [styles.mapBack, pressed && styles.pressed]}>
          <Icon source="arrow-left" size={20} color={tc.fg.neutral[900]} />
        </Pressable>
        <View style={styles.tripCopy}>
          <Text numberOfLines={1} style={styles.tripText}>{pickup}</Text>
          <Text numberOfLines={1} style={styles.tripText}>{dropoff}</Text>
        </View>
      </View>
      <View style={styles.panel}>
        <View style={styles.headingRow}>
          <Text style={styles.heading}>Finding drivers</Text>
          <Text style={styles.timer}>{formatTimer(secondsLeft)}</Text>
        </View>
        <Text style={styles.subtitle}>Sending your request to nearby drivers</Text>
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, { width: progress.interpolate({
            inputRange: [0, 1], outputRange: ['4%', '100%'],
          }) }]} />
        </View>
        <View style={styles.viewingRow}>
          <View style={styles.avatars}>
            <View style={[styles.avatar, styles.avatarOne]} />
            <View style={[styles.avatar, styles.avatarTwo]} />
            <View style={[styles.avatar, styles.avatarThree]} />
          </View>
          <Text style={styles.viewingText}>3 drivers are seeing your request</Text>
        </View>
        <View style={styles.verifiedBanner}>
          <Icon source="shield-check-outline" size={18} color={tc.fg.navy[700]} />
          <Text style={styles.verifiedText}>All drivers verified by FCT VIO &amp; FRSC</Text>
        </View>
        <Pressable accessibilityRole="button" onPress={() => router.replace('/choose-car')}
          style={({ pressed }) => [styles.cancel, pressed && styles.pressed]}>
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>
      </View>
    </View>
  );
}

function formatTimer(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, alignItems: 'center', backgroundColor: tc.bg.neutral[0] },
  tripCard: {
    position: 'absolute', left: 16, zIndex: 2, minWidth: 118, maxWidth: 190, height: 62,
    flexDirection: 'row', alignItems: 'center', paddingRight: 10, borderRadius: tokens.radius.small,
    backgroundColor: tc.bg.neutral[0], shadowColor: tokens.color.neutral[900],
    shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.12, shadowRadius: 6, elevation: 3,
  },
  mapBack: {
    width: 42, height: 42, alignItems: 'center', justifyContent: 'center', marginLeft: -5,
    borderRadius: 21, backgroundColor: tc.bg.neutral[0],
  },
  tripCopy: { maxWidth: 130, gap: 3 },
  tripText: { color: tc.fg.neutral[900], fontFamily: fontFamily.medium, fontSize: 10, lineHeight: 14 },
  panel: { width: '100%', maxWidth: 390, flex: 1, minHeight: 252, paddingHorizontal: 16, paddingTop: 15 },
  headingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  heading: { color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 20, lineHeight: 28 },
  timer: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  subtitle: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 19 },
  progressTrack: {
    width: '100%', height: 4, overflow: 'hidden', marginTop: 12,
    borderRadius: tokens.radius.pill, backgroundColor: tc.bg.neutral[100],
  },
  progressFill: { height: 4, borderRadius: tokens.radius.pill, backgroundColor: tc.bg.navy[700] },
  viewingRow: { height: 40, flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatars: { width: 50, height: 22, flexDirection: 'row', alignItems: 'center' },
  avatar: { position: 'absolute', width: 20, height: 20, borderWidth: 1.5, borderColor: tc.bg.neutral[0], borderRadius: 10 },
  avatarOne: { left: 0, backgroundColor: '#C7CEDB' },
  avatarTwo: { left: 15, backgroundColor: '#B8B3A7' },
  avatarThree: { left: 30, backgroundColor: '#AAB5C8' },
  viewingText: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 12, lineHeight: 18 },
  verifiedBanner: {
    minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10,
    borderRadius: tokens.radius.small, backgroundColor: tc.bg.navy[50],
  },
  verifiedText: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 10, lineHeight: 15 },
  cancel: { alignSelf: 'center', paddingHorizontal: 24, paddingVertical: 20 },
  cancelText: { color: tc.fg.navy[700], fontFamily: fontFamily.medium, fontSize: 15, lineHeight: 21 },
  pressed: { opacity: 0.75 },
}));
