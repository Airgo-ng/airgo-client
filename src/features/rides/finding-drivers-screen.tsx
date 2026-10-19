import { useQuery } from '@tanstack/react-query';
import { isNegotiationMessage } from '@/features/active/active-trip-api';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RideMap } from '@/features/rides/components/ride-map';
import { ridesApi } from '@/features/rides/rides-api';
import { useAuthStore } from '@/store/auth-store';
import { useRideStore } from '@/store/ride-store';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

/** How long we wait for the first driver bid before showing "No drivers bid this time" (Figma R3 shows 2:00). */
const SEARCH_SECONDS = 120;

export function FindingDriversScreen() {
  const tc = useColors();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const userId = useAuthStore((state) => state.user?.id);
  const pickup = useRideStore((state) => state.pickup);
  const dropoff = useRideStore((state) => state.dropoff);
  const rideRequestId = useRideStore((state) => state.rideRequestId);
  const setRideRequestId = useRideStore((state) => state.setRideRequestId);
  const [progress] = useState(() => new Animated.Value(0.04));
  const [secondsLeft, setSecondsLeft] = useState(SEARCH_SECONDS);
  const [error, setError] = useState('');
  const creating = useRef(false);

  // 1. Send the ride request to the backend once; it notifies drivers within 5 km of the pickup.
  useEffect(() => {
    if (rideRequestId || creating.current) return;
    if (!userId) { setError('Sign in to request a ride.'); return; }
    creating.current = true;
    const ride = useRideStore.getState();
    ridesApi.create({ pickup: ride.pickup, dropoff: ride.dropoff, pickupLocation: ride.pickupLocation,
      dropoffLocation: ride.dropoffLocation, rideType: ride.rideType, paymentMethod: ride.paymentMethod })
      .then((response) => setRideRequestId(response.rideRequestId || response.rideRequest._id))
      .catch((caught) => {
        creating.current = false;
        setError(caught instanceof Error ? caught.message : 'Could not send your ride request.');
      });
  }, [rideRequestId, userId, setRideRequestId]);

  // 2. Poll for driver bids on the request.
  const { data: requests } = useQuery({
    queryKey: ['ride-requests', userId],
    queryFn: () => ridesApi.pending(userId as string),
    enabled: Boolean(userId && rideRequestId),
    refetchInterval: 3000,
  });
  const bidCount = requests?.find((request) => request._id === rideRequestId)?.driverOffers.length ?? 0;

  useEffect(() => { if (bidCount > 0) router.replace('/driver-bids'); }, [bidCount]);

  useEffect(() => {
    if (!rideRequestId) return;
    const animation = Animated.timing(progress, { toValue: 1, duration: SEARCH_SECONDS * 1000, useNativeDriver: false });
    animation.start();
    const timer = setInterval(() => setSecondsLeft((value) => Math.max(0, value - 1)), 1000);
    return () => { animation.stop(); clearInterval(timer); };
  }, [progress, rideRequestId]);

  // 3. Nobody bid in time: close the request so drivers stop seeing it.
  useEffect(() => {
    if (secondsLeft > 0 || !rideRequestId || bidCount > 0) return;
    void ridesApi.cancel(rideRequestId).catch(() => undefined);
    setRideRequestId('');
    router.replace('/no-drivers');
  }, [secondsLeft, rideRequestId, bidCount, setRideRequestId]);

  function cancelSearch() {
    if (rideRequestId) void ridesApi.cancel(rideRequestId).catch(() => undefined);
    setRideRequestId('');
    router.replace('/choose-car');
  }

  return (
    <View style={styles.screen}>
      <StatusBar style={tc.dark ? "light" : "dark"} />
      <RideMap height={592} variant="searching" nearby="markers" />
      <View style={[styles.tripCard, { top: insets.top + 12 }]}>
        {/* Leaving keeps the request open: the home screen shows "You have an open ride — View" to come
            back. Only the Cancel button below withdraws it. */}
        <Pressable accessibilityRole="button" accessibilityLabel="Leave this screen (your request stays open)" onPress={() => router.replace('/')}
          style={({ pressed }) => [styles.mapBack, pressed && styles.pressed]}>
          <Icon source="arrow-left" size={20} color={tc.fg.neutral[900]} />
        </Pressable>
        <View style={styles.tripCopy}>
          <Text numberOfLines={1} style={styles.tripText}>{pickup}</Text>
          <Text numberOfLines={1} style={styles.tripText}>{dropoff}</Text>
        </View>
      </View>
      <View style={[styles.panel, { paddingBottom: Math.max(16, insets.bottom + 8) }]}>
        <View style={styles.headingRow}>
          <Text style={styles.heading}>Finding drivers</Text>
          {rideRequestId ? <Text style={styles.timer}>{formatTimer(secondsLeft)}</Text> : null}
        </View>
        <Text style={styles.subtitle}>{rideRequestId ? 'Sending your request to nearby drivers' : 'Preparing your request…'}</Text>
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, { width: progress.interpolate({
            inputRange: [0, 1], outputRange: ['4%', '100%'],
          }) }]} />
        </View>
        {error ? (
          <View style={styles.errorBox}>
            <Text accessibilityRole="alert" style={styles.errorText}>{error}</Text>
            {!userId ? (
              <Pressable accessibilityRole="button" onPress={() => router.push('/(auth)/login')}>
                <Text style={styles.cancelText}>Sign in</Text>
              </Pressable>
            ) : null}
            {isNegotiationMessage(error) ? (
              <Pressable accessibilityRole="link" onPress={() => router.replace('/active-ride')}>
                <Text style={styles.cancelText}>View your active request</Text>
              </Pressable>
            ) : null}
          </View>
        ) : (
          <View style={styles.viewingRow}>
            <View style={styles.avatars}>
              <View style={[styles.avatar, styles.avatarOne]} />
              <View style={[styles.avatar, styles.avatarTwo]} />
              <View style={[styles.avatar, styles.avatarThree]} />
            </View>
            <Text style={styles.viewingText}>Drivers near your pickup can see your request</Text>
          </View>
        )}
        <View style={styles.verifiedBanner}>
          <Icon source="shield-check-outline" size={18} color={tc.fg.navy[700]} />
          <Text style={styles.verifiedText}>All drivers verified by FCT VIO &amp; FRSC</Text>
        </View>
        <Pressable accessibilityRole="button" onPress={cancelSearch}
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
  errorBox: { gap: 8, paddingVertical: 8 },
  errorText: { color: tc.fg.danger, fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  screen: { flex: 1, alignItems: 'center', backgroundColor: tc.bg.neutral[0] },
  tripCard: {
    position: 'absolute', left: 16, zIndex: 2, minWidth: 118, maxWidth: 220, minHeight: 62, paddingVertical: 8,
    flexDirection: 'row', alignItems: 'center', paddingRight: 10, borderRadius: tokens.radius.small,
    backgroundColor: tc.bg.neutral[0], shadowColor: tokens.color.neutral[900],
    shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.12, shadowRadius: 6, elevation: 3,
  },
  mapBack: {
    width: 42, height: 42, alignItems: 'center', justifyContent: 'center', marginLeft: -5,
    borderRadius: 21, backgroundColor: tc.bg.neutral[0],
  },
  tripCopy: { flexShrink: 1, maxWidth: 160, gap: 3 },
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
  viewingRow: { minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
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
