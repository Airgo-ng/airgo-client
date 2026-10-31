import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import type { FlightOrder } from '@/features/flights/flights-api';
import { clock, dayLabel } from '@/features/flights/format';
import { useFlightStore } from '@/store/flight-store';
import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';
import { makeStyles, useColors } from '@/theme/use-colors';

const STATUS: Record<FlightOrder['status'], string> = {
  awaiting_payment: 'Awaiting payment', ticketing: 'Issuing ticket', ticketed: 'Confirmed',
  ticket_failed: 'Refunding', expired: 'Expired', cancelled: 'Cancelled',
};

export function isUpcomingFlight(order: FlightOrder) {
  const last = order.slices[order.slices.length - 1];
  return ['ticketed', 'ticketing', 'awaiting_payment'].includes(order.status) && Date.parse(last.segments[last.segments.length - 1].arriveUtc) > Date.now();
}

function daysUntil(utc: string) {
  return Math.ceil((Date.parse(utc) - Date.now()) / 86_400_000);
}

/** A flight booking in Activity: the next flight, its status, and a reminder about check-in or passports. */
export function FlightTripCard({ order }: { order: FlightOrder }) {
  const tc = useColors();
  const styles = useStyles();
  const upcoming = isUpcomingFlight(order);
  const first = order.slices[0];
  const last = order.slices[order.slices.length - 1];
  const days = daysUntil(first.segments[0].departUtc);
  const checkInOpen = order.slices.find((s) => s.checkIn.open);
  const pay = order.status === 'awaiting_payment';
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${order.route}, ${STATUS[order.status]}`}
      onPress={() => {
        if (pay) { useFlightStore.getState().setOrder(order.id); router.push('/flight-payment'); }
        else router.push({ pathname: '/flight-trip', params: { id: order.id } });
      }}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={[styles.head, !upcoming && styles.headPast]}>
        <View style={styles.flex}>
          <Text style={[styles.dates, !upcoming && styles.pastText]}>{dayLabel(first.departAt.slice(0, 10))}{order.slices.length > 1 ? ` – ${dayLabel(last.departAt.slice(0, 10))}` : ''}</Text>
          <Text numberOfLines={1} style={[styles.route, !upcoming && styles.pastRoute]}>{order.route}</Text>
        </View>
        {upcoming && order.status === 'ticketed' ? (
          <View style={styles.countdown}><Text style={styles.countdownText}>{days <= 0 ? 'Today' : days === 1 ? 'Tomorrow' : `In ${days} days`}</Text></View>
        ) : <Icon source="airplane" size={22} color={upcoming ? tokens.color.amber[400] : tc.fg.neutral[600]} />}
      </View>
      <View style={styles.body}>
        <View style={styles.row}>
          <Text style={[styles.muted, styles.flex]}>{order.airline.name} · {clock(first.departAt)} · {order.passengers.length} traveller{order.passengers.length === 1 ? '' : 's'}</Text>
          <Text style={styles.ref}>{order.ref}</Text>
        </View>
        <View style={styles.row}>
          <View style={[styles.pill, order.status === 'ticketed' ? { backgroundColor: tc.bg.success[50] } : ['cancelled', 'ticket_failed', 'expired'].includes(order.status) ? { backgroundColor: tc.bg.neutral[100] } : { backgroundColor: tc.bg.amber[50] }]}>
            <Text style={[styles.pillText, order.status === 'ticketed' ? { color: tc.fg.success[600] } : ['cancelled', 'ticket_failed', 'expired'].includes(order.status) ? { color: tc.fg.neutral[600] } : { color: tc.fg.amber[800] }]}>{STATUS[order.status]}</Text>
          </View>
          {checkInOpen ? <View style={[styles.pill, { backgroundColor: tc.bg.navy[50] }]}><Text style={[styles.pillText, { color: tc.fg.navy[700] }]}>Check-in open</Text></View> : null}
          {order.testBooking ? <View style={[styles.pill, { backgroundColor: tc.bg.amber[50] }]}><Text style={[styles.pillText, { color: tc.fg.amber[800] }]}>Test</Text></View> : null}
        </View>
        {pay ? <Text style={styles.action}>Finish paying to keep these seats</Text> : null}
      </View>
    </Pressable>
  );
}

const useStyles = makeStyles((tc) => ({
  card: { backgroundColor: tc.bg.neutral[0], borderRadius: 18, overflow: 'hidden', shadowColor: tokens.color.navy[900], shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06, shadowRadius: 12, elevation: 2 },
  pressed: { opacity: 0.8 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14, backgroundColor: tokens.color.navy[700] },
  headPast: { backgroundColor: tc.bg.neutral[100] },
  flex: { flex: 1, minWidth: 0 },
  dates: { color: tokens.color.navy[100], fontFamily: fontFamily.regular, fontSize: 12, lineHeight: 16 },
  pastText: { color: tc.fg.neutral[600] },
  route: { color: tokens.color.neutral[0], fontFamily: fontFamily.extrabold, fontSize: 18, lineHeight: 24 },
  pastRoute: { color: tc.fg.neutral[900] },
  countdown: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, backgroundColor: tokens.color.amber[400] },
  countdownText: { color: tokens.color.navy[900], fontFamily: fontFamily.bold, fontSize: 12 },
  body: { padding: 14, gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  muted: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 18 },
  ref: { color: tc.fg.neutral[900], fontFamily: fontFamily.bold, fontSize: 13 },
  pill: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  pillText: { fontFamily: fontFamily.bold, fontSize: 12 },
  action: { color: tc.fg.amber[800], fontFamily: fontFamily.semibold, fontSize: 13 },
}));
