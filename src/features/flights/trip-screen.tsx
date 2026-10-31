import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Share, TextInput, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Notice, PrimaryButton, SecondaryButton, Section, TestModeNote, useFlightStyles } from '@/features/flights/components';
import { flightsApi, type FlightOrder, type FlightRequestType } from '@/features/flights/flights-api';
import { addDays, clock, dayLabel, dayShift, duration, money, stopsLabel } from '@/features/flights/format';
import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';
import { makeStyles, useColors } from '@/theme/use-colors';

export const STATUS_TEXT: Record<FlightOrder['status'], string> = {
  awaiting_payment: 'Awaiting payment', ticketing: 'Issuing ticket', ticketed: 'Confirmed',
  ticket_failed: 'Not confirmed · refunding', expired: 'Expired', cancelled: 'Cancelled',
};

const ACTIONS: { type: FlightRequestType; title: string; hint: (o: FlightOrder) => string; icon: string }[] = [
  { type: 'change_dates', title: 'Change dates', icon: 'calendar-blank-outline', hint: (o) => !o.fare.conditions.changeable ? 'Not allowed on this fare' : o.fare.conditions.changeFee ? `From ${money(o.fare.conditions.changeFee)} + fare difference` : 'Free (fare difference may apply)' },
  { type: 'add_bags', title: 'Add bags', icon: 'briefcase-outline', hint: () => 'Cheaper than at the airport' },
  { type: 'change_seat', title: 'Change seat', icon: 'seat-passenger', hint: (o) => o.seats[0] ? `Now: ${o.seats.map((s) => s.seatId).join(', ')}` : 'No seat chosen yet' },
  { type: 'help', title: 'Get help', icon: 'help-circle-outline', hint: () => 'Message Airgo support' },
];

export function FlightTripScreen() {
  const tc = useColors();
  const styles = useStyles();
  const fs = useFlightStyles();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const params = useLocalSearchParams<{ id?: string }>();
  const id = typeof params.id === 'string' ? params.id : '';
  const { data, error, isLoading } = useQuery({ queryKey: ['flight-order', id], queryFn: () => flightsApi.order(id), enabled: Boolean(id) });
  const order = data?.order;
  const [request, setRequest] = useState<FlightRequestType | null>(null);
  const [note, setNote] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [message, setMessage] = useState('');
  const refresh = (o: FlightOrder) => { queryClient.setQueryData(['flight-order', id], { order: o }); void queryClient.invalidateQueries({ queryKey: ['flight-orders'] }); };

  const checkIn = useMutation({
    mutationFn: (sliceIndex: number) => flightsApi.checkIn(id, sliceIndex),
    onSuccess: (res, sliceIndex) => { refresh(res.order); router.push({ pathname: '/flight-boarding-pass', params: { id, slice: String(sliceIndex) } }); },
    onError: (e) => setMessage(e instanceof Error ? e.message : 'Check-in failed.'),
  });
  const send = useMutation({
    mutationFn: () => flightsApi.request(id, request!, note),
    onSuccess: (res) => { refresh(res.order); setRequest(null); setNote(''); setMessage('Request sent. Airgo support will reply here and by notification.'); },
    onError: (e) => setMessage(e instanceof Error ? e.message : 'Could not send your request.'),
  });
  const cancel = useMutation({
    mutationFn: () => flightsApi.cancel(id, 'Cancelled in the app'),
    onSuccess: (res) => { refresh(res.order); setCancelling(false); },
    onError: (e) => { setCancelling(false); setMessage(e instanceof Error ? e.message : 'Could not cancel.'); },
  });

  if (!order) {
    return <View style={[fs.screen, fs.center]}>{isLoading ? <ActivityIndicator color={tc.fg.navy[700]} /> : <><Text style={fs.muted}>{error instanceof Error ? error.message : 'Booking not found.'}</Text>
      <SecondaryButton label="Go to Activity" onPress={() => router.replace('/activity')} /></>}</View>;
  }
  const first = order.slices[0];
  const quote = order.cancelQuote;
  const live = order.status === 'ticketed';

  return (
    <View style={fs.screen}>
      <StatusBar style="light" />
      <ScrollView style={fs.scroll} contentContainerStyle={styles.scroll}>
        <View style={[styles.hero, { paddingTop: insets.top + 12 }]}>
          <View style={styles.heroRow}>
            <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/activity'))} style={styles.heroRound}>
              <Icon source="arrow-left" size={22} color={tokens.color.neutral[0]} />
            </Pressable>
            <Text numberOfLines={1} style={styles.heroRef}>Ref {order.ref}{order.pnr ? ` · PNR ${order.pnr}` : ''}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Share booking" onPress={() => void Share.share({ message: `${order.route} · ${order.airline.name} ${first.segments[0].flightNumber}, ${dayLabel(first.departAt.slice(0, 10))} ${clock(first.departAt)}. Airgo ref ${order.ref}${order.pnr ? `, PNR ${order.pnr}` : ''}.` })} style={styles.heroRound}>
              <Icon source="share-variant-outline" size={20} color={tokens.color.neutral[0]} />
            </Pressable>
          </View>
          <View style={styles.heroTimes}>
            <View><Text style={styles.bigTime}>{clock(first.departAt)}</Text><Text style={styles.heroCity}>{first.fromAirport?.city ?? first.from} · {first.from}</Text></View>
            <View style={styles.heroMid}>
              <Icon source="airplane" size={22} color={tokens.color.amber[300]} />
              <View style={styles.dash} />
              <Text style={styles.heroCity}>{duration(first.durationMinutes)} · {first.segments[0].flightNumber}</Text>
            </View>
            <View style={styles.alignEnd}><Text style={styles.bigTime}>{clock(first.arriveAt)}<Text style={styles.plus}>{dayShift(first.departAt, first.arriveAt)}</Text></Text><Text style={styles.heroCity}>{first.toAirport?.city ?? first.to} · {first.to}</Text></View>
          </View>
          <View style={[styles.status, order.status === 'ticketed' ? styles.statusOk : order.status === 'cancelled' || order.status === 'ticket_failed' ? styles.statusBad : null]}>
            <Text style={styles.statusText}>{STATUS_TEXT[order.status]}</Text>
          </View>
        </View>

        <View style={styles.body}>
          {message ? <Notice icon="information-outline">{message}</Notice> : null}
          {order.refund ? (
            <Notice icon="cash-refund" tone={order.refund.status === 'failed' ? 'amber' : 'green'}>
              {order.refund.status === 'processed' ? `${money(order.refund.amount)} has been refunded.` : order.refund.status === 'failed'
                ? `Your ${money(order.refund.amount)} refund needs a quick check by Airgo support. We'll sort it out and update you.`
                : `${money(order.refund.amount)} is on its way back to you. Refunds usually take 5–10 working days.`}
            </Notice>
          ) : null}

          {live ? order.slices.map((slice, i) => (
            <View key={i} style={[fs.card, styles.lift]}>
              <View style={fs.row}>
                <View style={[styles.dot, { backgroundColor: slice.checkIn.open || slice.checkIn.done ? tc.fg.success[600] : tc.fg.neutral[400] }]} />
                <Text style={[fs.h3, styles.flex]}>{slice.checkIn.done ? 'Checked in' : slice.checkIn.open ? 'Check-in is open' : slice.checkIn.passed ? 'Online check-in closed' : 'Check-in opens soon'}</Text>
                <Text style={fs.small}>{slice.from} → {slice.to}</Text>
              </View>
              <Text style={fs.muted}>{slice.checkIn.done ? 'Your boarding pass is ready.' : slice.checkIn.open
                ? `Check in now to get your boarding pass. Check-in closes ${order.domestic ? '1 hour' : '3 hours'} before departure.`
                : slice.checkIn.passed ? 'Check in at the airline counter at the airport.'
                  : `Online check-in opens ${dayLabel(addDays(slice.departAt.slice(0, 10), -1))} at ${clock(slice.departAt)}.`}</Text>
              {slice.checkIn.done ? <PrimaryButton label="View boarding pass" icon="qrcode" onPress={() => router.push({ pathname: '/flight-boarding-pass', params: { id, slice: String(i) } })} />
                : slice.checkIn.open ? <PrimaryButton label="Check in now" busy={checkIn.isPending && checkIn.variables === i} onPress={() => checkIn.mutate(i)} /> : null}
            </View>
          )) : null}

          {order.testBooking ? <TestModeNote /> : null}
          <Section title="Itinerary">
            {order.slices.map((slice, i) => (
              <View key={i} style={styles.leg}>
                <Text style={fs.label}>{dayLabel(slice.departAt.slice(0, 10))}</Text>
                <Text style={fs.h3}>{clock(slice.departAt)} {slice.from} → {clock(slice.arriveAt)} {slice.to}</Text>
                <Text style={fs.small}>{stopsLabel(slice.stops, slice.stopAirports)} · {slice.segments.map((s) => s.flightNumber).join(' + ')} · {order.fare.name}</Text>
              </View>
            ))}
          </Section>

          <Section title="Travellers">
            {order.passengers.map((p) => (
              <View key={p.index} style={fs.row}>
                <Icon source="account-outline" size={18} color={tc.fg.navy[700]} />
                <Text style={[fs.body, styles.flex]}>{p.title ? `${p.title} ` : ''}{p.givenName} {p.familyName}</Text>
                <Text style={fs.small}>{p.ticketNumber || '—'}</Text>
              </View>
            ))}
          </Section>

          {['ticketed', 'cancelled', 'ticket_failed'].includes(order.status) ? (
            <>
              <Text style={fs.h3}>Manage booking</Text>
              <View style={styles.grid}>
                {ACTIONS.filter((a) => order.status === 'ticketed' || a.type === 'help').map((a) => (
                  <Pressable key={a.type} accessibilityRole="button" onPress={() => { setMessage(''); setRequest(a.type); }} style={styles.action}>
                    <View style={styles.actionIcon}><Icon source={a.icon} size={20} color={tc.fg.navy[700]} /></View>
                    <Text style={fs.h3}>{a.title}</Text>
                    <Text style={fs.small}>{a.hint(order)}</Text>
                  </Pressable>
                ))}
              </View>
            </>
          ) : null}

          {order.requests.length ? (
            <Section title="Your requests">
              {order.requests.map((r) => (
                <View key={r.id} style={styles.request}>
                  <View style={fs.row}>
                    <Text style={[fs.h3, styles.flex]}>{ACTIONS.find((a) => a.type === r.type)?.title ?? 'Request'}</Text>
                    <Text style={[styles.reqStatus, r.status === 'done' ? { color: tc.fg.success[600] } : r.status === 'declined' ? { color: tc.fg.danger } : null]}>{r.status === 'open' ? 'Waiting' : r.status === 'done' ? 'Done' : 'Declined'}</Text>
                  </View>
                  {r.note ? <Text style={fs.small}>You: {r.note}</Text> : null}
                  {r.reply ? <Text style={fs.body}>Airgo: {r.reply}</Text> : null}
                </View>
              ))}
            </Section>
          ) : null}

          <Section>
            <View style={fs.row}><Text style={[fs.muted, styles.flex]}>Total paid</Text><Text style={styles.total}>{money(order.price.total)}</Text></View>
            {live && quote?.cancellable ? (
              <Pressable accessibilityRole="button" onPress={() => setCancelling(true)} style={styles.cancelRow}>
                <Icon source="close-circle-outline" size={20} color={tc.fg.danger} />
                <Text style={[styles.cancelText, styles.flex]}>Cancel booking</Text>
                <Text style={fs.small}>{quote.refund ? `Refund ${money(quote.refund)}` : 'No refund'}</Text>
              </Pressable>
            ) : live && quote && !quote.cancellable ? <Text style={fs.small}>{quote.reason}</Text> : null}
          </Section>
        </View>
      </ScrollView>

      <Modal visible={Boolean(request)} transparent animationType="slide" onRequestClose={() => setRequest(null)}>
        <KeyboardAvoidingView style={styles.sheetWrap} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <Pressable style={styles.scrimFill} onPress={() => setRequest(null)} />
          <View style={[styles.sheet, { paddingBottom: Math.max(20, insets.bottom + 12) }]}>
            <Text style={fs.title}>{ACTIONS.find((a) => a.type === request)?.title}</Text>
            <Text style={fs.muted}>{request === 'help' ? 'Tell us what you need.' : 'Tell us what you’d like to change. Airgo support confirms the price with the airline before anything changes.'}</Text>
            <TextInput accessibilityLabel="Your request" value={note} onChangeText={setNote} multiline maxLength={600} placeholder={request === 'change_dates' ? 'e.g. Move my return to Sunday 22 Nov, evening if possible' : 'Your message'}
              placeholderTextColor={tc.fg.neutral[400]} style={styles.noteInput} />
            <PrimaryButton label="Send request" busy={send.isPending} disabled={!note.trim()} onPress={() => send.mutate()} />
            <SecondaryButton label="Close" onPress={() => setRequest(null)} />
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal visible={cancelling} transparent animationType="fade" onRequestClose={() => setCancelling(false)}>
        <View style={styles.dialogWrap}>
          <View style={styles.dialog}>
            <Text style={fs.title}>Cancel this booking?</Text>
            <Text style={fs.body}>{quote?.refund ? `You'll get ${money(quote.refund)} back.` : 'You won’t get money back on this fare.'}</Text>
            {quote?.note ? <Text style={fs.small}>{quote.note}</Text> : null}
            <SecondaryButton danger label={cancel.isPending ? 'Cancelling…' : 'Yes, cancel booking'} onPress={() => cancel.mutate()} />
            <PrimaryButton label="Keep my booking" onPress={() => setCancelling(false)} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  scroll: { paddingBottom: 32 },
  hero: { backgroundColor: tokens.color.navy[700], paddingHorizontal: 16, paddingBottom: 76, gap: 18 },
  heroRow: { width: '100%', maxWidth: tokens.contentWidth, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 12 },
  heroRound: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.12)' },
  heroRef: { flex: 1, color: tokens.color.neutral[0], fontFamily: fontFamily.semibold, fontSize: 14 },
  heroTimes: { width: '100%', maxWidth: tokens.contentWidth, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 12 },
  bigTime: { color: tokens.color.neutral[0], fontFamily: fontFamily.extrabold, fontSize: 28, lineHeight: 34 },
  plus: { color: tokens.color.amber[300], fontSize: 12 },
  heroCity: { color: tokens.color.navy[100], fontFamily: fontFamily.regular, fontSize: 12, lineHeight: 16 },
  heroMid: { flex: 1, alignItems: 'center', gap: 4 },
  dash: { alignSelf: 'stretch', borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: tokens.color.navy[200] },
  alignEnd: { alignItems: 'flex-end' },
  status: { alignSelf: 'center', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.16)' },
  statusOk: { backgroundColor: tokens.color.success[600] },
  statusBad: { backgroundColor: tokens.color.danger },
  statusText: { color: tokens.color.neutral[0], fontFamily: fontFamily.bold, fontSize: 12 },
  body: { width: '100%', maxWidth: tokens.contentWidth, alignSelf: 'center', paddingHorizontal: 16, gap: 12, marginTop: -56 },
  lift: {},
  flex: { flex: 1, minWidth: 0 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  leg: { gap: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  action: { flexBasis: '47%', flexGrow: 1, padding: 14, gap: 6, borderRadius: 16, borderWidth: 1, borderColor: tc.bg.neutral[200], backgroundColor: tc.bg.neutral[0] },
  actionIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: tc.bg.navy[50] },
  request: { gap: 4, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: tc.bg.neutral[100] },
  reqStatus: { color: tc.fg.amber[800], fontFamily: fontFamily.bold, fontSize: 12 },
  total: { color: tc.fg.navy[700], fontFamily: fontFamily.extrabold, fontSize: 18 },
  cancelRow: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, borderTopWidth: 1, borderTopColor: tc.bg.neutral[100], paddingTop: 8 },
  cancelText: { color: tc.fg.danger, fontFamily: fontFamily.semibold, fontSize: 15 },
  sheetWrap: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(1,1,90,0.45)' },
  scrimFill: { flex: 1 },
  sheet: { width: '100%', maxWidth: tokens.contentWidth, alignSelf: 'center', backgroundColor: tc.bg.neutral[0], borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, gap: 12 },
  noteInput: { minHeight: 110, borderWidth: 1, borderColor: tc.bg.neutral[200], borderRadius: 12, padding: 12, textAlignVertical: 'top', color: tc.fg.neutral[900], fontFamily: fontFamily.regular, fontSize: 15 },
  dialogWrap: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: 'rgba(1,1,90,0.45)' },
  dialog: { width: '100%', maxWidth: 420, alignSelf: 'center', backgroundColor: tc.bg.neutral[0], borderRadius: 20, padding: 20, gap: 12 },
}));
