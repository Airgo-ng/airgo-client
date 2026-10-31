import * as Clipboard from 'expo-clipboard';
import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AirlineBadge, Notice, PrimaryButton, SecondaryButton, TestModeNote, useFlightStyles } from '@/features/flights/components';
import { flightsApi } from '@/features/flights/flights-api';
import { addDays, clock, dayLabel, money } from '@/features/flights/format';
import { useFlightStore } from '@/store/flight-store';
import { useServiceStore } from '@/store/service-store';
import { useStaySearchStore } from '@/store/stay-search-store';
import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';
import { makeStyles, useColors } from '@/theme/use-colors';

export function FlightConfirmedScreen() {
  const tc = useColors();
  const styles = useStyles();
  const fs = useFlightStyles();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id?: string }>();
  const storedId = useFlightStore((s) => s.orderId);
  const resetBooking = useFlightStore((s) => s.resetBooking);
  const id = (typeof params.id === 'string' && params.id) || storedId;
  const [copied, setCopied] = useState(false);
  const { data, error } = useQuery({
    queryKey: ['flight-order', id], queryFn: () => flightsApi.order(id), enabled: Boolean(id),
    refetchInterval: (q) => (q.state.data?.order.status === 'ticketing' ? 3000 : false),
  });
  const order = data?.order;
  useEffect(() => { if (order?.status === 'ticketed') resetBooking(); }, [order?.status, resetBooking]);

  if (!order) {
    return <View style={[fs.screen, fs.center]}>{error ? <><Text style={fs.muted}>Could not load your booking.</Text><SecondaryButton label="Go to Activity" onPress={() => router.replace('/activity')} /></> : <ActivityIndicator color={tc.fg.navy[700]} />}</View>;
  }

  const destination = order.slices[0].toAirport?.city ?? order.slices[0].to;
  const ticketing = order.status === 'ticketing';
  const failed = order.status === 'ticket_failed';
  const firstSlice = order.slices[0];

  function findStay() {
    useStaySearchStore.getState().setDestination(destination);
    useServiceStore.getState().setActiveService('stays');
    router.replace('/');
  }

  return (
    <View style={fs.screen}>
      <StatusBar style="light" />
      <ScrollView style={fs.scroll} contentContainerStyle={styles.scroll}>
        <View style={[styles.hero, failed && styles.heroFailed, { paddingTop: insets.top + 32 }]}>
          <View style={[styles.heroIcon, failed && { backgroundColor: tokens.color.neutral[0] }]}>
            {ticketing ? <ActivityIndicator color={tokens.color.navy[900]} /> : <Icon source={failed ? 'close' : 'check'} size={34} color={failed ? tc.fg.danger : tokens.color.navy[900]} />}
          </View>
          <Text style={styles.heroTitle}>{ticketing ? 'Issuing your ticket…' : failed ? 'We couldn’t confirm your flight' : "You're booked!"}</Text>
          <Text style={styles.heroText}>{ticketing ? 'Payment received. The airline is confirming your seats; this usually takes a few seconds.'
            : failed ? `The airline didn't issue the ticket. Your ${money(order.price.total)} is being refunded to your payment method.`
              : `Your e-ticket is on its way to ${order.contact.email}`}</Text>
        </View>
        <View style={styles.body}>
          <View style={[fs.card, styles.lift]}>
            <View style={styles.refs}>
              <View style={[styles.ref, { backgroundColor: tc.bg.navy[50] }]}>
                <Text style={[fs.label, { color: tc.fg.navy[400] }]}>Airgo booking ref</Text>
                <Text style={[styles.refValue, { color: tc.fg.navy[900] }]}>{order.ref}</Text>
              </View>
              <View style={[styles.ref, { backgroundColor: tc.bg.amber[50] }]}>
                <Text style={[fs.label, { color: tc.fg.amber[800] }]}>Airline code (PNR)</Text>
                <Text style={styles.refValue}>{order.pnr || (failed ? '—' : '…')}</Text>
              </View>
            </View>
            <Pressable accessibilityRole="button" onPress={() => { void Clipboard.setStringAsync(`Airgo ${order.ref}${order.pnr ? ` · PNR ${order.pnr}` : ''}`); setCopied(true); }} style={styles.copy}>
              <Icon source="content-copy" size={16} color={tc.fg.navy[700]} /><Text style={fs.link}>{copied ? 'Copied' : 'Copy references'}</Text>
            </Pressable>
            <View style={fs.divider} />
            {order.slices.map((slice, i) => (
              <View key={i} style={fs.row}>
                <AirlineBadge code={order.airline.code} color={order.airline.color} />
                <View style={styles.flex}>
                  <Text style={fs.h3}>{slice.from} → {slice.to} · {dayLabel(slice.departAt.slice(0, 10))}</Text>
                  <Text style={fs.small}>{clock(slice.departAt)} · {slice.segments[0].flightNumber}</Text>
                </View>
              </View>
            ))}
            <View style={fs.row}><Text style={[fs.muted, styles.flex]}>Paid{order.payment.method ? ` by ${order.payment.method.toLowerCase()}` : ''}</Text><Text style={styles.total}>{money(order.price.total)}</Text></View>
          </View>
          {order.testBooking ? <TestModeNote /> : null}
          {!failed ? (
            <View style={fs.card}>
              <Text style={fs.h3}>Before you fly</Text>
              <Tip icon="clock-outline" title={`Online check-in opens ${dayLabel(addDays(firstSlice.departAt.slice(0, 10), -1))} at ${clock(firstSlice.departAt)}`} text="We'll send you a reminder." />
              <Tip icon="card-account-details-outline" title={order.domestic ? 'Bring the ID you booked with' : 'Bring your passport (and visa if needed)'} text="The name must match your booking exactly." />
            </View>
          ) : <Notice icon="cash-refund" tone="green">Refunds usually reach your account within 5–10 working days, depending on your bank.</Notice>}
          {!failed ? (
            <Pressable accessibilityRole="button" onPress={findStay} style={styles.stay}>
              <Icon source="bed" size={22} color={tokens.color.amber[400]} />
              <View style={styles.flex}><Text style={styles.stayTitle}>Need a place to stay in {destination}?</Text><Text style={styles.stayText}>Book a verified Airgo stay; payment is held until check-in.</Text></View>
              <Icon source="chevron-right" size={20} color={tokens.color.neutral[0]} />
            </Pressable>
          ) : null}
        </View>
      </ScrollView>
      <View style={[styles.bottom, { paddingBottom: Math.max(14, insets.bottom + 8) }]}>
        <PrimaryButton label={failed ? 'See booking' : 'View my trip'} onPress={() => router.replace({ pathname: '/flight-trip', params: { id: order.id } })} />
        <SecondaryButton label="Back to home" onPress={() => router.replace('/')} />
      </View>
    </View>
  );
}

function Tip({ icon, title, text }: { icon: string; title: string; text: string }) {
  const tc = useColors();
  const styles = useStyles();
  const fs = useFlightStyles();
  return (
    <View style={styles.tip}>
      <View style={styles.tipIcon}><Icon source={icon} size={16} color={tc.fg.navy[700]} /></View>
      <View style={styles.flex}><Text style={fs.body}>{title}</Text><Text style={fs.small}>{text}</Text></View>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  scroll: { paddingBottom: 24 },
  hero: { backgroundColor: tokens.color.navy[700], paddingHorizontal: 24, paddingBottom: 88, alignItems: 'center', gap: 10 },
  heroFailed: { backgroundColor: tokens.color.navy[900] },
  heroIcon: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', backgroundColor: tokens.color.amber[400] },
  heroTitle: { color: tokens.color.neutral[0], fontFamily: fontFamily.extrabold, fontSize: 24, lineHeight: 32, textAlign: 'center' },
  heroText: { color: tokens.color.navy[100], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20, textAlign: 'center', maxWidth: 420 },
  body: { width: '100%', maxWidth: tokens.contentWidth, alignSelf: 'center', paddingHorizontal: 16, gap: 12 },
  lift: { marginTop: -64 },
  refs: { flexDirection: 'row', gap: 10 },
  ref: { flex: 1, padding: 12, borderRadius: 12, gap: 4 },
  refValue: { color: tc.fg.neutral[900], fontFamily: fontFamily.extrabold, fontSize: 18, lineHeight: 24, letterSpacing: 0.6 },
  copy: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 40, borderRadius: 10, borderWidth: 1, borderColor: tc.bg.neutral[200] },
  flex: { flex: 1, minWidth: 0 },
  total: { color: tc.fg.navy[700], fontFamily: fontFamily.extrabold, fontSize: 16 },
  tip: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  tipIcon: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: tc.bg.navy[50] },
  stay: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 16, backgroundColor: tokens.color.navy[700] },
  stayTitle: { color: tokens.color.neutral[0], fontFamily: fontFamily.bold, fontSize: 15, lineHeight: 20 },
  stayText: { color: tokens.color.navy[100], fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 18 },
  bottom: { gap: 10, paddingHorizontal: 20, paddingTop: 14, backgroundColor: tc.bg.neutral[0], borderTopWidth: 1, borderTopColor: tc.bg.neutral[100] },
}));
