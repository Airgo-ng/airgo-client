import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { AirlineBadge, BottomBar, FlightHeader, Notice, PriceLine, Radio, Section, SecondaryButton, StepBar, TestModeNote, useFlightStyles } from '@/features/flights/components';
import { flightsApi } from '@/features/flights/flights-api';
import { clock, dayLabel, money, stopsLabel } from '@/features/flights/format';
import { PaystackCheckout } from '@/features/payment/paystack-checkout';
import { paymentReturnUrl } from '@/lib/payment-return';
import { formatCountdown, useSecondsLeft } from '@/lib/use-countdown';
import { useFlightStore } from '@/store/flight-store';
import { fontFamily } from '@/theme/typography';
import { makeStyles, useColors } from '@/theme/use-colors';

const METHODS = [
  { label: 'Bank transfer', icon: 'bank-outline', detail: 'Pay to a one-time account · confirms instantly' },
  { label: 'Debit or credit card', icon: 'credit-card-outline', detail: 'Visa, Mastercard, Verve' },
  { label: 'USSD', icon: 'dialpad', detail: 'GTBank customers only (*737#)' },
  { label: 'OPay', icon: 'cube-outline', detail: 'Pay from your OPay account' },
] as const;

/** Review & pay. Also the screen Paystack sends the customer back to (airgo://flight-payment). */
export function FlightPayScreen() {
  const tc = useColors();
  const styles = useStyles();
  const fs = useFlightStyles();
  const params = useLocalSearchParams<{ reference?: string }>();
  const queryClient = useQueryClient();
  const s = useFlightStore();
  const [method, setMethod] = useState<(typeof METHODS)[number]['label']>('Bank transfer');
  const [error, setError] = useState('');
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const reference = s.paymentReference || (typeof params.reference === 'string' ? params.reference : '');

  const quote = useQuery({
    queryKey: ['flight-quote', s.offer?.id, s.fareKey, s.seats, s.bags, s.protection],
    queryFn: () => flightsApi.quote({ offerId: s.offer!.id, fareKey: s.fareKey, seats: s.seats, bags: s.bags, protection: s.protection }),
    enabled: Boolean(s.offer && !s.orderId),
  });
  const status = useQuery({
    queryKey: ['flight-payment-status', s.orderId, reference],
    queryFn: () => flightsApi.paymentStatus(s.orderId, reference || undefined),
    enabled: Boolean(s.orderId),
    refetchInterval: (q) => (['awaiting_payment', 'ticketing'].includes(q.state.data?.status ?? 'awaiting_payment') && reference ? 3000 : false),
  });
  const order = status.data?.order;
  const { data: config } = useQuery({ queryKey: ['flight-config'], queryFn: flightsApi.config, staleTime: 5 * 60_000 });
  const secondsLeft = useSecondsLeft(order?.holdExpiresAt ? Date.parse(order.holdExpiresAt) : null);

  useEffect(() => {
    if (order && ['ticketed', 'ticketing', 'ticket_failed'].includes(order.status)) {
      void queryClient.invalidateQueries({ queryKey: ['flight-orders'] });
      router.replace({ pathname: '/flight-confirmed', params: { id: order.id } });
    }
  }, [order, queryClient]);

  const pay = useMutation({
    mutationFn: async () => {
      let orderId = s.orderId;
      if (!orderId) {
        const created = await flightsApi.createOrder({
          offerId: s.offer!.id, fareKey: s.fareKey, passengers: s.travellers, contact: s.contact,
          seats: s.seats.map(({ sliceIndex, segmentIndex, passengerIndex, seatId }) => ({ sliceIndex, segmentIndex, passengerIndex, seatId })),
          bags: s.bags.map(({ sliceIndex, passengerIndex, optionId }) => ({ sliceIndex, passengerIndex, optionId })),
          protection: s.protection, rideReminder: s.rideReminder,
        });
        orderId = created.order.id;
        s.setOrder(orderId);
      } else if (s.paymentUrl && order?.status === 'awaiting_payment' && status.data?.paystackStatus !== 'abandoned' && status.data?.paystackStatus !== 'failed') {
        return { authorizationUrl: s.paymentUrl, reference: s.paymentReference };
      }
      const started = await flightsApi.pay(orderId, method, paymentReturnUrl('flight-payment'));
      s.setPayment(started.reference, started.authorizationUrl);
      return started;
    },
    onSuccess: (started) => { setError(''); setCheckoutUrl(started.authorizationUrl); },
    onError: (e) => setError(e instanceof Error ? e.message : 'Could not open payment.'),
  });

  function closeCheckout() {
    setCheckoutUrl(null);
    void status.refetch();
  }

  if (!s.offer && !s.orderId) {
    return <View style={fs.screen}><FlightHeader title="Review & pay" /><View style={fs.center}><Text style={fs.muted}>Your booking session ended.</Text><SecondaryButton label="Search flights" onPress={() => router.replace('/')} /></View></View>;
  }
  if (order?.status === 'expired') {
    return (
      <View style={fs.screen}>
        <FlightHeader title="Time ran out" />
        <View style={fs.center}>
          <Icon source="timer-sand" size={44} color={tc.fg.amber[800]} />
          <Text style={[fs.title, styles.center]}>The seats were released</Text>
          <Text style={[fs.muted, styles.center]}>Payment wasn’t completed in time, so nothing was charged. Search again to see current fares.</Text>
          <SecondaryButton label="Search again" onPress={() => { s.resetBooking(); router.replace('/flight-results'); }} />
        </View>
      </View>
    );
  }

  const offer = order ? null : s.offer;
  const slices = order?.slices ?? offer?.slices ?? [];
  const airline = order?.airline ?? offer!.airline;
  const fareName = order?.fare.name ?? (offer?.fares.find((f) => f.key === s.fareKey)?.name ?? '');
  const price = order?.price ?? quote.data?.price;
  const travellers = order ? order.passengers.map((p) => `${p.title ? `${p.title} ` : ''}${p.givenName} ${p.familyName}`) : s.travellers.map((t) => `${t.title ? `${t.title} ` : ''}${t.givenName} ${t.familyName}`);
  const failedAttempt = ['failed', 'abandoned', 'reversed'].includes(status.data?.paystackStatus ?? '');

  return (
    <View style={fs.screen}>
      <StatusBar style="dark" />
      <PaystackCheckout url={checkoutUrl} returnUrl={paymentReturnUrl('flight-payment')} onClose={closeCheckout} />
      <FlightHeader title="Review & pay" subtitle="Step 3 of 3"
        right={secondsLeft !== null ? <View style={styles.timer}><Icon source="clock-outline" size={14} color={tc.fg.amber[800]} /><Text style={styles.timerText}>{formatCountdown(secondsLeft)}</Text></View> : null}>
        <StepBar step={3} />
      </FlightHeader>
      <ScrollView style={fs.scroll} contentContainerStyle={fs.content}>
        {config?.testMode || order?.testBooking ? <TestModeNote /> : null}
        {secondsLeft !== null ? <Notice icon="clock-outline" tone="amber">Your seats and price are held for {formatCountdown(secondsLeft)}. Pay before then to keep them.</Notice> : null}
        <Section>
          {slices.map((slice, i) => (
            <View key={i} style={styles.trip}>
              {i ? <View style={fs.divider} /> : null}
              <View style={fs.row}>
                <AirlineBadge code={airline.code} color={airline.color} />
                <View style={styles.flex}>
                  <Text style={fs.h3}>{dayLabel(slice.departAt.slice(0, 10))} · {slice.from} → {slice.to}</Text>
                  <Text style={fs.small}>{clock(slice.departAt)} – {clock(slice.arriveAt)} · {stopsLabel(slice.stops)} · {fareName}</Text>
                </View>
              </View>
            </View>
          ))}
          <View style={fs.divider} />
          {travellers.map((name, i) => (
            <View key={i} style={fs.row}>
              <Icon source="account-outline" size={18} color={tc.fg.navy[700]} />
              <Text style={[fs.body, styles.flex]}>{name}</Text>
              {i === 0 && !order ? <Pressable accessibilityRole="button" onPress={() => router.push('/flight-passengers')}><Text style={fs.link}>Edit</Text></Pressable> : null}
            </View>
          ))}
        </Section>

        <Section title="Price details">
          {!price ? <ActivityIndicator color={tc.fg.navy[700]} /> : (
            <>
              <PriceLine label="Flights (taxes included)" value={money(price.fare)} />
              {price.seats ? <PriceLine label="Seats" value={money(price.seats)} /> : null}
              {price.bags ? <PriceLine label="Extra bags" value={money(price.bags)} /> : null}
              {price.protection ? <PriceLine label="Trip protection" value={money(price.protection)} /> : null}
              <PriceLine label="Airgo service fee" value={money(price.serviceFee)} />
              <View style={fs.divider} />
              <PriceLine label="Total" value={money(price.total)} strong />
            </>
          )}
          {quote.error ? <Text style={fs.error}>{quote.error instanceof Error ? quote.error.message : 'Could not price this booking.'}</Text> : null}
        </Section>

        <Text style={fs.h3}>Pay with</Text>
        {METHODS.map((m) => (
          <Pressable key={m.label} accessibilityRole="radio" accessibilityState={{ selected: method === m.label }} onPress={() => setMethod(m.label)}
            style={[styles.method, method === m.label && styles.methodOn]}>
            <View style={styles.methodIcon}><Icon source={m.icon} size={20} color={tc.fg.navy[700]} /></View>
            <View style={styles.flex}><Text style={fs.h3}>{m.label}</Text><Text style={fs.small}>{m.detail}</Text></View>
            <Radio on={method === m.label} />
          </Pressable>
        ))}
        {failedAttempt ? <Notice icon="alert-circle-outline" tone="danger">Your last payment didn’t go through. You can try again or choose another method.</Notice> : null}
        {error ? <Text accessibilityRole="alert" style={fs.error}>{error}</Text> : null}
        <View style={styles.secure}><Icon source="lock-outline" size={14} color={tc.fg.success[600]} /><Text style={fs.small}>Payments secured by Paystack</Text></View>
      </ScrollView>
      <BottomBar label={price ? `Pay ${money(price.total)}` : 'Pay'} disabled={!price || Boolean(quote.error)} busy={pay.isPending} onPress={() => pay.mutate()}>
        <Text style={[fs.small, styles.center]}>By paying you accept the fare rules and Airgo’s terms.</Text>
      </BottomBar>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  flex: { flex: 1, minWidth: 0 },
  center: { textAlign: 'center' },
  trip: { gap: 12 },
  timer: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, backgroundColor: tc.bg.amber[50] },
  timerText: { color: tc.fg.amber[800], fontFamily: fontFamily.bold, fontSize: 12 },
  method: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 14, borderWidth: 1, borderColor: tc.bg.neutral[200], backgroundColor: tc.bg.neutral[0] },
  methodOn: { borderWidth: 2, borderColor: tc.bg.navy[700] },
  methodIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: tc.bg.navy[50] },
  secure: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
}));
