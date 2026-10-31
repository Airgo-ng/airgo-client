import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Share, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AirlineBadge, SecondaryButton, TestModeNote, useFlightStyles } from '@/features/flights/components';
import { flightsApi, type BoardingPass } from '@/features/flights/flights-api';
import { clock, dayLabel } from '@/features/flights/format';
import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';
import { makeStyles } from '@/theme/use-colors';

/** Draws the QR the server made: `size` × `size` cells, '1' = dark. */
export function QrGrid({ qr, size = 190 }: { qr: { size: number; bits: string }; size?: number }) {
  const styles = useStyles();
  const cell = Math.max(2, Math.floor(size / (qr.size + 2)));
  const rows = Array.from({ length: qr.size }, (_, r) => qr.bits.slice(r * qr.size, (r + 1) * qr.size));
  return (
    <View accessibilityRole="image" accessibilityLabel="Boarding pass QR code" style={[styles.qr, { padding: cell }]}>
      {rows.map((row, r) => (
        <View key={r} style={styles.qrRow}>
          {Array.from(row, (bit, c) => <View key={c} style={{ width: cell, height: cell, backgroundColor: bit === '1' ? tokens.color.navy[900] : tokens.color.neutral[0] }} />)}
        </View>
      ))}
    </View>
  );
}

export function FlightBoardingPassScreen() {
  const styles = useStyles();
  const fs = useFlightStyles();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id?: string; slice?: string }>();
  const id = typeof params.id === 'string' ? params.id : '';
  const slice = Number(params.slice ?? 0) || 0;
  const [index, setIndex] = useState(0);
  const { data, isLoading } = useQuery({ queryKey: ['flight-order', id], queryFn: () => flightsApi.order(id), enabled: Boolean(id) });
  const order = data?.order;
  const passes: BoardingPass[] = order?.checkIns.find((c) => c.sliceIndex === slice)?.passes ?? [];
  const pass = passes[index];
  const passenger = pass ? order?.passengers[pass.passengerIndex] : undefined;
  const from = order?.slices[slice]?.segments[pass?.segmentIndex ?? 0];

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 12 }]}>
      <StatusBar style="light" />
      <View style={styles.top}>
        <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/activity'))} style={styles.round}>
          <Icon source="arrow-left" size={22} color={tokens.color.neutral[0]} />
        </Pressable>
        <Text style={styles.topTitle}>Boarding pass</Text>
        {passes.length > 1 ? <Text style={styles.topCount}>{index + 1} of {passes.length}</Text> : null}
      </View>
      {isLoading ? <ActivityIndicator color={tokens.color.neutral[0]} /> : !pass || !order || !passenger ? (
        <View style={fs.center}><Text style={styles.light}>No boarding pass yet. Check in from your trip first.</Text>
          <SecondaryButton label="Back to trip" onPress={() => router.back()} /></View>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.ticket}>
            <View style={styles.ticketTop}>
              <View style={styles.row}>
                <AirlineBadge code={order.airline.code} color={order.airline.color} size={30} />
                <Text style={[styles.airline, styles.flex]}>{order.airline.name}</Text>
                <View style={styles.pill}><Text style={styles.pillText}>Checked in</Text></View>
              </View>
              <View style={styles.route}>
                <View><Text style={styles.code}>{pass.from}</Text><Text style={styles.ink}>{clock(pass.departAt)}</Text></View>
                <Icon source="airplane" size={28} color={tokens.color.amber[600]} />
                <View style={styles.alignEnd}><Text style={styles.code}>{pass.to}</Text><Text style={styles.ink}>{from ? clock(from.arriveAt) : ''}</Text></View>
              </View>
              <View style={styles.grid}>
                <Field label="Passenger" value={`${(passenger.familyName).toUpperCase()}/${passenger.givenName.toUpperCase()}`} wide />
                <Field label="Seat" value={pass.seat} />
                <Field label="Flight" value={pass.flightNumber} />
                <Field label="Date" value={dayLabel(pass.departAt.slice(0, 10)).slice(4)} />
                <Field label="Group" value={pass.group} />
                <Field label="Boarding" value={clock(pass.boardingAt)} strong />
                <Field label="Gate closes" value={clock(pass.gateClosesAt)} />
                <Field label="Gate" value={pass.gate} />
              </View>
            </View>
            <View style={styles.tear}><View style={[styles.notch, styles.notchLeft]} /><View style={styles.tearLine} /><View style={[styles.notch, styles.notchRight]} /></View>
            <View style={styles.ticketBottom}>
              {pass.qr ? <QrGrid qr={pass.qr} /> : <Text style={styles.ink}>{pass.barcode}</Text>}
              <Text style={[styles.ink, styles.centerText]}>Turn up your screen brightness at the gate. Ref {order.ref} · PNR {order.pnr}</Text>
            </View>
          </View>
          {order.testBooking ? <TestModeNote /> : null}
          {passes.length > 1 ? (
            <View style={styles.row}>
              <SecondaryButton label="Previous" onPress={() => setIndex(Math.max(0, index - 1))} style={styles.flex} />
              <SecondaryButton label="Next" onPress={() => setIndex(Math.min(passes.length - 1, index + 1))} style={styles.flex} />
            </View>
          ) : null}
          <SecondaryButton label="Share boarding pass details" icon="share-variant-outline"
            onPress={() => void Share.share({ message: `${passenger.givenName} ${passenger.familyName} · ${pass.flightNumber} ${pass.from}→${pass.to} · ${dayLabel(pass.departAt.slice(0, 10))} · Boarding ${clock(pass.boardingAt)} · Seat ${pass.seat} · PNR ${order.pnr}` })} />
        </ScrollView>
      )}
    </View>
  );
}

function Field({ label, value, wide, strong }: { label: string; value: string; wide?: boolean; strong?: boolean }) {
  const styles = useStyles();
  return (
    <View style={[styles.field, wide && styles.fieldWide]}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <Text numberOfLines={1} style={[styles.fieldValue, strong && { color: tokens.color.navy[700] }]}>{value}</Text>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, backgroundColor: tokens.color.navy[900] },
  top: { width: '100%', maxWidth: tokens.contentWidth, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingBottom: 8 },
  round: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.12)' },
  topTitle: { flex: 1, color: tokens.color.neutral[0], fontFamily: fontFamily.bold, fontSize: 17 },
  topCount: { color: tokens.color.navy[100], fontFamily: fontFamily.regular, fontSize: 13 },
  light: { color: tokens.color.navy[100], textAlign: 'center' },
  content: { width: '100%', maxWidth: 440, alignSelf: 'center', padding: 20, gap: 14 },
  ticket: { backgroundColor: tokens.color.neutral[0], borderRadius: 22, overflow: 'hidden' },
  ticketTop: { padding: 18, gap: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  flex: { flex: 1, minWidth: 0 },
  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: tokens.color.success[50] },
  pillText: { color: tokens.color.success[600], fontFamily: fontFamily.bold, fontSize: 12 },
  route: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  code: { color: tokens.color.navy[700], fontFamily: fontFamily.extrabold, fontSize: 36, lineHeight: 42 },
  alignEnd: { alignItems: 'flex-end' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 12 },
  field: { width: '33.33%', paddingRight: 8 },
  fieldWide: { width: '66.66%' },
  fieldLabel: { color: tokens.color.neutral[600], fontFamily: fontFamily.semibold, fontSize: 11, letterSpacing: 0.5, textTransform: 'uppercase' },
  fieldValue: { color: tokens.color.neutral[900], fontFamily: fontFamily.extrabold, fontSize: 16, marginTop: 2 },
  tear: { height: 24, justifyContent: 'center' },
  tearLine: { marginHorizontal: 20, borderTopWidth: 2, borderStyle: 'dashed', borderColor: tokens.color.neutral[200] },
  notch: { position: 'absolute', width: 24, height: 24, borderRadius: 12, backgroundColor: tokens.color.navy[900], top: 0 },
  notchLeft: { left: -12 },
  notchRight: { right: -12 },
  ticketBottom: { alignItems: 'center', gap: 10, padding: 18, paddingTop: 10 },
  centerText: { textAlign: 'center' },
  airline: { color: tokens.color.neutral[900], fontFamily: fontFamily.semibold, fontSize: 16 },
  ink: { color: tokens.color.neutral[600], fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 18 },
  qr: { backgroundColor: tokens.color.neutral[0], borderRadius: 10, borderWidth: 1, borderColor: tc.bg.neutral[100] },
  qrRow: { flexDirection: 'row' },
}));
