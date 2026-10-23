import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Icon, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RouteMapLayer } from '@/components/maps/route-map';
import { useDeliveryStore } from '@/store/delivery-store';
import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';
import { sendApi, type DriverOffer } from './api';
import { SendOfferScreen } from './send-offer-screen';
import { SendRiderBidCard, type RiderBid } from './send-rider-bid-card';
import { faceUrl } from '@/lib/media-url';
import { ratingLabel, splitVehicle } from '@/features/rides/rides-api';

/** "Bajaj Boxer · Red · KDA 123 AB" from the bid's "Bajaj Boxer · Red (KDA 123 AB)". */
const vehicleLine = (details?: string) => {
  if (!details) return '';
  const { car, plate } = splitVehicle(details);
  return [car, plate].filter(Boolean).join(' · ');
};

type Result = { mode: 'accepted' | 'countered'; driver: RiderBid; fare: number };

function toBid(offer: DriverOffer): RiderBid {
  return { id: offer.driverId, name: offer.driverName, car: vehicleLine(offer.vehicleDetails) || 'Verified rider', fare: offer.fare, phone: offer.driverPhone, photo: faceUrl(offer.driverPhoto), rating: ratingLabel(offer) };
}

export function SendRiderSearchScreen() {
  const requestId = useDeliveryStore((state) => state.requestId);
  const pickup = useDeliveryStore((state) => state.pickupLocation);
  const dropoff = useDeliveryStore((state) => state.dropoffLocation);
  const resetRequest = useDeliveryStore((state) => state.resetRequest);
  const bookingId = useDeliveryStore((state) => state.bookingId);
  const setBookingId = useDeliveryStore((state) => state.setBookingId);
  const [selectedBid, setSelectedBid] = useState<RiderBid>();
  const [offer, setOffer] = useState(500);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string>();
  const [result, setResult] = useState<Result>();
  const [cancelled, setCancelled] = useState(false);

  const request = useQuery({
    queryKey: ['delivery-request', requestId],
    queryFn: () => sendApi.get(requestId!),
    enabled: Boolean(requestId) && !bookingId && !cancelled,
    refetchInterval: 3_000,
  });
  const bids = (request.data?.driverOffers ?? []).map(toBid);

  // Opened without a delivery in memory (app restarted, notification tap): find the open one.
  useEffect(() => {
    if (!requestId && !bookingId && !cancelled) router.replace('/active-ride');
  }, [requestId, bookingId, cancelled]);

  function openCounter(bid: RiderBid) {
    setSelectedBid(bid);
    setOffer(Math.max(500, bid.fare - 150));
    setError(undefined);
  }

  async function selectDriver(bid: RiderBid, counterFare?: number) {
    if (!requestId || working) return;
    setWorking(true);
    setError(undefined);
    try {
      const response = await sendApi.selectDriver(requestId, bid.id, counterFare);
      setSelectedBid(undefined);
      setBookingId(response.booking._id);
      setResult({ mode: counterFare ? 'countered' : 'accepted', driver: bid, fare: counterFare || bid.fare });
    } catch (selectionError) {
      setError(selectionError instanceof Error ? selectionError.message : 'We could not select that rider.');
    } finally {
      setWorking(false);
    }
  }

  async function cancelDelivery() {
    if (!requestId || working) return;
    setWorking(true);
    setError(undefined);
    try {
      await sendApi.cancel(requestId);
      resetRequest();
      setCancelled(true);
    } catch (cancelError) {
      setError(cancelError instanceof Error ? cancelError.message : 'We could not cancel this delivery.');
    } finally {
      setWorking(false);
    }
  }

  if (cancelled) return <MessageScreen title="Delivery canceled" body="Your request was canceled successfully." />;
  if (!requestId && !bookingId) return <MessageScreen title="Checking your deliveries…" body="Looking for a delivery that is still open." />;
  if (bookingId) {
    return (
      <SendOfferScreen
        bookingId={bookingId}
        pickup={pickup?.label}
        dropoff={dropoff?.label}
        riderPhone={result?.driver.phone}
        working={working}
        error={error}
        onCancel={() => void cancelDelivery()}
        onFinished={() => { resetRequest(); router.replace('/send'); }}
      />
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      <View style={styles.map} accessibilityLabel="Delivery route map">
        <RouteMapLayer
          pickup={pickup}
          dropoff={dropoff}
          nearby="delivery"
          fallback={(
            <>
              <View style={styles.water} /><View style={styles.road} /><View style={styles.route} />
              <View style={styles.origin}><View style={styles.originDot} /></View>
              <View style={styles.destination}><Icon source="map-marker" size={46} color={tokens.color.navy[700]} /></View>
            </>
          )}
        />
        <Pressable accessibilityLabel="Go back" onPress={() => router.back()} style={styles.back}><Icon source="arrow-left" size={22} color={tokens.color.neutral[900]} /></Pressable>
      </View>
      <View style={styles.panel}>
        <View style={styles.headingRow}>
          <Text style={styles.title}>{bids.length ? `${bids.length} rider${bids.length === 1 ? '' : 's'} bid` : 'Finding a rider'}</Text>
          {request.isFetching ? <ActivityIndicator size={20} /> : null}
        </View>
        <Text style={styles.subtitle}>{dropoff?.label || request.data?.toAddress}</Text>
        {request.isError ? <Text style={styles.error}>{request.error instanceof Error ? request.error.message : 'Could not refresh rider bids.'}</Text> : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {!bids.length ? (
          <View style={styles.waiting}><ActivityIndicator size={34} color={tokens.color.navy[700]} /><Text style={styles.muted}>Your request is live. New bids appear here automatically.</Text></View>
        ) : (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.bidList}>
            {bids.map((bid) => <SendRiderBidCard key={bid.id} bid={bid} onCounter={openCounter} onAccept={(item) => void selectDriver(item)} />)}
          </ScrollView>
        )}
        <Pressable disabled={working} onPress={() => void cancelDelivery()} style={styles.cancel}><Text style={styles.cancelText}>{working ? 'Please wait…' : 'Cancel request'}</Text></Pressable>
      </View>
      {selectedBid ? (
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <View style={styles.headingRow}><Text style={styles.title}>Send your price</Text><Pressable onPress={() => setSelectedBid(undefined)}><Icon source="close" size={26} color={tokens.color.neutral[900]} /></Pressable></View>
            <Text style={styles.center}>{selectedBid.name} asked for ₦{selectedBid.fare.toLocaleString('en-NG')}</Text>
            <View style={styles.stepper}>
              <Pressable onPress={() => setOffer((value) => Math.max(500, value - 50))} style={styles.step}><Text style={styles.stepText}>−</Text></Pressable>
              <Text style={styles.offer}>₦{offer.toLocaleString('en-NG')}</Text>
              <Pressable onPress={() => setOffer((value) => value + 50)} style={styles.step}><Text style={styles.stepText}>+</Text></Pressable>
            </View>
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <Pressable disabled={working} onPress={() => void selectDriver(selectedBid, offer)} style={styles.primary}>{working ? <ActivityIndicator /> : <Text style={styles.primaryText}>Send offer</Text>}</Pressable>
          </View>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

function MessageScreen({ title, body }: { title: string; body: string }) {
  return <SafeAreaView style={styles.messageScreen}><Text style={styles.messageTitle}>{title}</Text><Text style={styles.messageBody}>{body}</Text><Pressable onPress={() => router.replace('./send')} style={styles.primary}><Text style={styles.primaryText}>Back to Send</Text></Pressable></SafeAreaView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.neutral[0] },
  map: { flex: 0.8, minHeight: 230, overflow: 'hidden', backgroundColor: '#e7eee5' },
  water: { position: 'absolute', width: 600, height: 100, left: -100, top: 170, backgroundColor: '#c9ddeb', transform: [{ rotate: '20deg' }] },
  road: { position: 'absolute', width: 600, height: 7, left: -80, top: 130, backgroundColor: '#fff', transform: [{ rotate: '-32deg' }] },
  route: { position: 'absolute', width: 260, height: 6, left: '25%', top: '55%', backgroundColor: tokens.color.navy[700], transform: [{ rotate: '-42deg' }] },
  origin: { position: 'absolute', left: '24%', top: '68%', width: 28, height: 28, borderRadius: 16, borderWidth: 7, borderColor: 'rgba(33,145,93,0.25)', backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  originDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: tokens.color.success[600] },
  destination: { position: 'absolute', right: '23%', top: '18%' },
  back: { position: 'absolute', left: 22, top: 22, width: 42, height: 42, borderRadius: 21, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  panel: { flex: 1.5, paddingHorizontal: 28, paddingTop: 24, paddingBottom: 16 },
  headingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { color: tokens.color.neutral[900], fontFamily: fontFamily.bold, fontSize: 22 },
  subtitle: { marginTop: 5, color: tokens.color.neutral[500], fontFamily: fontFamily.regular, fontSize: 14 },
  muted: { color: tokens.color.neutral[500], fontFamily: fontFamily.regular, fontSize: 14, textAlign: 'center' },
  waiting: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 18, paddingHorizontal: 24 },
  bidList: { paddingBottom: 18 },
  error: { marginTop: 10, color: tokens.color.danger, fontFamily: fontFamily.regular, textAlign: 'center' },
  cancel: { alignItems: 'center', padding: 14 },
  cancelText: { color: tokens.color.danger, fontFamily: fontFamily.medium },
  backdrop: { position: 'absolute', inset: 0, justifyContent: 'flex-end', backgroundColor: 'rgba(12,12,20,0.78)' },
  sheet: { padding: 28, paddingBottom: 40, gap: 22, borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: '#fff' },
  center: { textAlign: 'center', color: tokens.color.neutral[600], fontFamily: fontFamily.regular, fontSize: 16 },
  stepper: { height: 96, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, borderRadius: 16, backgroundColor: tokens.color.neutral[50] },
  step: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: tokens.color.neutral[200] },
  stepText: { color: tokens.color.neutral[900], fontSize: 28 },
  offer: { color: tokens.color.neutral[900], fontFamily: fontFamily.bold, fontSize: 30 },
  primary: { minHeight: 54, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, borderRadius: 14, backgroundColor: tokens.color.amber[400] },
  primaryText: { color: tokens.color.neutral[900], fontFamily: fontFamily.medium, fontSize: 16 },
  messageScreen: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 18, padding: 32, backgroundColor: tokens.color.neutral[50] },
  success: { width: 84, height: 84, borderRadius: 42, alignItems: 'center', justifyContent: 'center', backgroundColor: '#e8f6ef' },
  messageTitle: { color: tokens.color.neutral[900], fontFamily: fontFamily.bold, fontSize: 28, textAlign: 'center' },
  messageBody: { color: tokens.color.neutral[600], fontFamily: fontFamily.regular, fontSize: 15, textAlign: 'center' },
  summary: { width: '100%', gap: 8, padding: 20, borderRadius: 18, backgroundColor: '#fff' },
  summaryText: { color: tokens.color.neutral[900], fontFamily: fontFamily.regular, fontSize: 15 },
  fare: { marginTop: 8, color: tokens.color.neutral[900], fontFamily: fontFamily.bold, fontSize: 28 },
  link: { color: tokens.color.navy[700], fontFamily: fontFamily.medium },
});
