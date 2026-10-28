import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Image, Pressable, ScrollView, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RideMap } from '@/features/rides/components/ride-map';
import { type DriverOffer, bookingFare, driverFromOffer, ridesApi } from '@/features/rides/rides-api';
import { useAuthStore } from '@/store/auth-store';
import { useRideStore } from '@/store/ride-store';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';
import { offerPrice, useWelcomeOffer, WelcomeOfferBanner } from '@/features/promos/welcome-offer';

export function DriverBidsScreen() {
  const tc = useColors();
  const { data: offer } = useWelcomeOffer();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const userId = useAuthStore((state) => state.user?.id);
  const rideRequestId = useRideStore((state) => state.rideRequestId);
  const setSelectedDriver = useRideStore((state) => state.setSelectedDriver);
  const setAgreedFare = useRideStore((state) => state.setAgreedFare);
  const setRideBookingId = useRideStore((state) => state.setRideBookingId);
  const setRideRequestId = useRideStore((state) => state.setRideRequestId);
  const [busyDriverId, setBusyDriverId] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState('');

  // Bids keep arriving while this screen is open, so keep polling the open request.
  const { data: requests, isLoading } = useQuery({
    queryKey: ['ride-requests', userId],
    queryFn: () => ridesApi.pending(userId as string),
    enabled: Boolean(userId && rideRequestId),
    refetchInterval: 3000,
  });
  const request = requests?.find((item) => item._id === rideRequestId);
  const bids = [...(request?.driverOffers ?? [])].sort((a, b) => a.fare - b.fare);
  const closed = !isLoading && requests !== undefined && !request;

  const waiting = Boolean(request) && bids.length === 0;

  function searchAgain() {
    // A closed request can't take bids: start a fresh one from the search screen.
    setRideRequestId('');
    router.replace('/finding-drivers');
  }

  async function cancelRequest() {
    if (cancelling) return;
    setCancelling(true); setError('');
    try {
      await ridesApi.cancel(rideRequestId);
      setRideRequestId('');
      router.replace('/');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not cancel this request.');
      setCancelling(false);
    }
  }

  function counterBid(bid: DriverOffer) {
    setSelectedDriver(driverFromOffer(bid));
    router.push('/send-price');
  }

  async function acceptBid(bid: DriverOffer) {
    setBusyDriverId(bid.driverId); setError('');
    try {
      const { booking } = await ridesApi.selectDriver(rideRequestId, bid.driverId);
      setSelectedDriver(driverFromOffer(bid));
      setAgreedFare(bookingFare(booking) || bid.fare);
      setRideBookingId(booking._id);
      router.replace('/driver-on-way');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not accept this bid.');
    } finally {
      setBusyDriverId('');
    }
  }

  return (
    <View style={styles.screen}>
      <StatusBar style={tc.dark ? "light" : "dark"} />
      <RideMap height={374} />
      <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()}
        style={({ pressed }) => [styles.back, { top: insets.top + 9 }, pressed && styles.pressed]}>
        <Icon source="arrow-left" size={25} color={tc.fg.neutral[900]} />
      </Pressable>
      <ScrollView style={styles.scroll} contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 16 }]}
        showsVerticalScrollIndicator={false} bounces={false}>
        <View style={styles.headingRow}>
          <Text style={styles.heading}>{bids.length} {bids.length === 1 ? 'driver' : 'drivers'} bid</Text>
        </View>
        <Text style={styles.subtitle}>
          {closed ? 'This request has closed. Search again to get new bids.'
            : waiting ? 'No bids yet. Nearby drivers can still send you a price.'
              : 'Accept a price or send your own'}
        </Text>
        <WelcomeOfferBanner compact style={{ marginTop: 10 }} />
        {request ? (
          <View style={styles.tripRow}>
            <Icon source="map-marker-radius-outline" size={18} color={tc.fg.neutral[600]} />
            <Text numberOfLines={2} style={styles.tripText}>
              {[request.fromAddress, request.toAddress].filter(Boolean).join('  →  ')}
              {request.offeredPrice ? `  ·  your price ₦${Number(request.offeredPrice).toLocaleString('en-NG')}` : ''}
            </Text>
          </View>
        ) : null}
        {waiting ? (
          <Pressable accessibilityRole="button" onPress={() => router.replace('/finding-drivers')}
            style={({ pressed }) => [styles.acceptButton, styles.searchAgain, pressed && styles.pressed]}>
            <Text style={[styles.actionText, styles.onAction]}>Keep searching</Text>
          </Pressable>
        ) : null}
        {error ? <Text accessibilityRole="alert" style={styles.errorText}>{error}</Text> : null}
        {closed ? (
          <Pressable accessibilityRole="button" onPress={searchAgain}
            style={({ pressed }) => [styles.acceptButton, styles.searchAgain, pressed && styles.pressed]}>
            <Text style={[styles.actionText, styles.onAction]}>Search again</Text>
          </Pressable>
        ) : null}
        <View style={styles.bidList}>
          {bids.map((bid) => {
            const driver = driverFromOffer(bid);
            const busy = busyDriverId === bid.driverId;
            return (
              <View key={bid.driverId} style={styles.bidCard}>
                <View style={styles.bidTop}>
                  {driver.photo ? <Image source={{ uri: driver.photo }} style={styles.avatar} /> : <View style={styles.avatar} />}
                  <View style={styles.driverCopy}>
                    <Text style={styles.driverName}>{driver.rating ? `${driver.name} · ★ ${driver.rating}` : driver.name}</Text>
                    <Text style={styles.driverMeta}>{[driver.car, driver.plate].filter(Boolean).join(' · ')}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.price}>₦{bid.fare.toLocaleString('en-NG')}</Text>
                    {offer?.eligible ? (
                      <Text style={{ color: tc.fg.success[600], fontSize: 12 }}>
                        You pay ₦{offerPrice(bid.fare, offer).toLocaleString('en-NG')}
                      </Text>
                    ) : null}
                  </View>
                </View>
                <View style={styles.actions}>
                  <Pressable accessibilityRole="button" disabled={!!busyDriverId} onPress={() => counterBid(bid)}
                    style={({ pressed }) => [styles.counterButton, pressed && styles.pressed]}>
                    <Text style={styles.actionText}>Counter</Text>
                  </Pressable>
                  <Pressable accessibilityRole="button" disabled={!!busyDriverId} onPress={() => void acceptBid(bid)}
                    style={({ pressed }) => [styles.acceptButton, pressed && styles.pressed]}>
                    <Text style={[styles.actionText, styles.onAction]}>{busy ? 'Accepting…' : 'Accept'}</Text>
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>
        {request ? (
          <Pressable accessibilityRole="button" disabled={cancelling} onPress={() => void cancelRequest()}
            style={({ pressed }) => [styles.cancel, pressed && styles.pressed]}>
            <Text style={styles.cancelText}>{cancelling ? 'Cancelling…' : 'Cancel request'}</Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  errorText: { color: tc.fg.danger, fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20, marginTop: 8 },
  searchAgain: { marginTop: 12, height: 48, flex: 0 },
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
  tripRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12, padding: 11,
    borderRadius: tokens.radius.small, backgroundColor: tc.bg.neutral[50],
  },
  tripText: { flex: 1, color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 18 },
  cancel: { alignSelf: 'center', paddingHorizontal: 24, paddingVertical: 18, marginTop: 6 },
  cancelText: { color: tc.fg.navy[700], fontFamily: fontFamily.medium, fontSize: 15, lineHeight: 21 },
}));
