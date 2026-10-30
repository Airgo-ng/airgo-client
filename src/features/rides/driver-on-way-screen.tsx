import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { startCall, useIncomingCallWatcher } from '@/features/calls/calls-api';
import { RideMap } from '@/features/rides/components/ride-map';
import { bookingFare, ridesApi, splitVehicle } from '@/features/rides/rides-api';
import { useRideStore } from '@/store/ride-store';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';
import { offerSplit, WelcomeOfferPayNote } from '@/features/promos/welcome-offer';

export function DriverOnWayScreen() {
  const tc = useColors();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const driver = useRideStore((state) => state.selectedDriver);
  const storedFare = useRideStore((state) => state.agreedFare);
  const pickup = useRideStore((state) => state.pickup);
  const rideBookingId = useRideStore((state) => state.rideBookingId);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');
  const firstName = driver.name.split(' ')[0];
  useIncomingCallWatcher(Boolean(rideBookingId));

  // The driver updates the booking from their app (arrived, started, cancelled); follow it here.
  const { data: booking } = useQuery({
    queryKey: ['ride-booking', rideBookingId],
    queryFn: () => ridesApi.booking(rideBookingId),
    enabled: !!rideBookingId,
    refetchInterval: 4000,
  });
  const fare = bookingFare(booking) || storedFare;
  const pay = offerSplit(booking)?.pay ?? fare;
  const plate = splitVehicle(booking?.vehicleNumber).plate || driver.plate;
  const arrived = Boolean(booking?.driverArrivedAt);

  useEffect(() => {
    if (!booking) return;
    if (booking.status === 'Trip Started') router.replace('/on-trip');
    else if (booking.status === 'Cancelled') router.replace('/ride-cancelled');
    else if (['Completed', 'Trip Ended'].includes(booking.status)) router.replace('/ride-complete');
  }, [booking]);

  async function startTrip() {
    setStarting(true); setError('');
    try {
      await ridesApi.startTrip(rideBookingId);
      router.replace('/on-trip');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not start the trip.');
    } finally {
      setStarting(false);
    }
  }

  return (
    <View style={styles.screen}>
      <StatusBar style={tc.dark ? "light" : "dark"} />
      <RideMap height={446} fill />
      <Pressable accessibilityRole="button" accessibilityLabel="Go to home" onPress={() => router.replace('/')}
        style={({ pressed }) => [styles.back, { top: insets.top + 9 }, pressed && styles.pressed]}>
        <Icon source="arrow-left" size={25} color={tc.fg.neutral[900]} />
      </Pressable>
      <ScrollView style={styles.panelScroll} bounces={false} showsVerticalScrollIndicator={false}>
        <View style={[styles.panel, { paddingBottom: Math.max(18, insets.bottom + 8) }]}>
          <Text style={styles.heading}>{arrived ? `${firstName} has arrived` : `${firstName} is on the way`}</Text>
          <Text style={styles.pickup}>Meet at {pickup}</Text>
          <View style={styles.driverRow}>
            {driver.photo ? <Image source={{ uri: driver.photo }} style={styles.avatar} /> : <View style={styles.avatar} />}
            <View style={styles.driverCopy}>
              <Text style={styles.driverName}>{driver.rating ? `${driver.name} · ★ ${driver.rating}` : driver.name}</Text>
              <Text style={styles.car}>{driver.car}</Text>
            </View>
            {plate ? <View style={styles.plate}><Text style={styles.plateText}>{plate}</Text></View> : null}
          </View>
          <View style={styles.divider} />
          <View style={styles.contactActions}>
            <OutlinedAction label="Call" disabled={!rideBookingId} onPress={() => startCall(rideBookingId, driver.name)} />
            <OutlinedAction label="Message" disabled={!rideBookingId}
              onPress={() => router.push({ pathname: '/chat', params: { bookingId: rideBookingId, title: driver.name } })} />
          </View>
          <View style={styles.escrowBanner}>
            <Icon source="shield-check-outline" size={22} color={tc.fg.navy[700]} />
            <Text style={styles.escrowText}>{money(pay)} due when you arrive. Nothing is charged yet.</Text>
          </View>
          <WelcomeOfferPayNote booking={booking} style={{ marginTop: 10 }} />
          {error ? <Text accessibilityRole="alert" style={styles.errorText}>{error}</Text> : null}
          <Pressable accessibilityRole="button" onPress={() => router.push('/cancel-ride')}
            style={({ pressed }) => [styles.cancel, pressed && styles.pressed]}>
            <Text style={styles.cancelText}>Cancel ride</Text>
          </Pressable>
          <Pressable accessibilityRole="button" disabled={starting} onPress={() => void startTrip()}
            style={({ pressed }) => [styles.arrived, pressed && styles.pressed]}>
            <Text style={styles.arrivedText}>{starting ? 'Starting trip…' : 'Driver has arrived'}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

function OutlinedAction({ disabled, label, onPress }: { disabled?: boolean; label: string; onPress: () => void }) {
  const styles = useStyles();
  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}
      style={({ pressed }) => [styles.outlinedAction, disabled && styles.disabledAction, pressed && styles.pressed]}>
      <Text style={styles.outlinedText}>{label}</Text>
    </Pressable>
  );
}

function money(value: number) {
  return `₦${value.toLocaleString('en-NG')}`;
}

const useStyles = makeStyles((tc) => ({
  errorText: { color: tc.fg.danger, fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20, textAlign: 'center' },
  disabledAction: { opacity: 0.45 },
  screen: { flex: 1, alignItems: 'center', backgroundColor: tc.bg.neutral[0] },
  back: {
    position: 'absolute', left: 16, zIndex: 3, width: 40, height: 40, alignItems: 'center', justifyContent: 'center',
    borderRadius: 20, backgroundColor: tc.bg.neutral[0], shadowColor: tokens.color.neutral[900],
    shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.12, shadowRadius: 7, elevation: 4,
  },
  panelScroll: { width: '100%', maxWidth: 390, flexGrow: 0, flexShrink: 1 },
  panel: { width: '100%', paddingHorizontal: 16, paddingTop: 15, paddingBottom: 18 },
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
  arrived: { height: 52, alignItems: 'center', justifyContent: 'center', marginTop: 12, borderWidth: 1, borderColor: tc.bg.neutral[200], borderRadius: tokens.radius.small },
  arrivedText: { color: tc.fg.neutral[900], fontFamily: fontFamily.medium, fontSize: 17, lineHeight: 24 },
  pressed: { opacity: 0.72 },
}));
