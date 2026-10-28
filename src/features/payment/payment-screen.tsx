import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Image, Linking, Pressable, ScrollView, View } from 'react-native';
import { Button, Icon, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CalendarDate, getNightCount, parseCalendarDate } from '@/features/date-picker/date-utils';
import { bookingAmount, imageSource, money, staysApi } from '@/features/stays/stays-api';
import { useBookingStore } from '@/store/booking-store';
import { paymentReturnUrl } from '@/lib/payment-return';
import { PaymentMethod, PaymentMethodRow } from '@/features/payment/components/payment-method-row';
import { PaystackCheckout } from '@/features/payment/paystack-checkout';
import { useStaySearchStore } from '@/store/stay-search-store';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { SecondaryButton } from '@/components/ui/SecondaryButton';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

// Paystack's USSD option only works for GTBank (*737#); transfer works from any bank.
const paymentMethods: { label: PaymentMethod; icon: string; detail?: string }[] = [
  { label: 'Bank transfer', icon: 'bank-outline', detail: 'From any Nigerian bank' },
  { label: 'Debit or credit card', icon: 'credit-card-outline' },
  { label: 'USSD', icon: 'dialpad', detail: 'GTBank customers only (*737#)' },
  { label: 'OPay', icon: 'cube-outline' },
];

const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

export function PaymentScreen() {
  const tc = useColors();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const bookingId = useBookingStore((state) => state.bookingId);
  const queryClient = useQueryClient();
  const reference = useBookingStore((state) => state.paymentReference);
  const paymentUrl = useBookingStore((state) => state.paymentUrl);
  const setPaymentReference = useBookingStore((state) => state.setPaymentReference);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  // Paystack opens inside the app; it closes by itself when Paystack sends the customer back.
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const { data: booking, error: bookingError, refetch: refetchBooking, isLoading: bookingLoading } = useQuery({
    queryKey: ['booking', bookingId], queryFn: () => staysApi.booking(bookingId), enabled: !!bookingId });
  const { data: room } = useQuery({ queryKey: ['room', booking?.itemId],
    queryFn: () => staysApi.room(booking!.itemId), enabled: !!booking?.itemId });
  const status = useQuery({ queryKey: ['payment-status', reference],
    queryFn: () => staysApi.paymentStatus(reference), enabled: !!reference, refetchInterval: 3000 });
  const searchCheckIn = useStaySearchStore((state) => state.checkIn);
  const searchCheckOut = useStaySearchStore((state) => state.checkOut);
  const checkIn = parseCalendarDate(booking?.checkIn.slice(0, 10) || searchCheckIn);
  const checkOut = parseCalendarDate(booking?.checkOut.slice(0, 10) || searchCheckOut);
  const nights = getNightCount(checkIn, checkOut);
  const total = booking ? bookingAmount(booking.totalPrice) : 0;
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Bank transfer');
  // Paystack reports a declined or cancelled attempt with one of these statuses (Figma 14 Payment failed).
  const failed = ['failed', 'abandoned', 'reversed'].includes(status.data?.status ?? '');

  function tryAgain(method?: PaymentMethod) {
    if (method) setPaymentMethod(method);
    setPaymentReference('', '');
    setError('');
  }

  useEffect(() => { if (status.data?.status === 'success') {
    void queryClient.invalidateQueries({ queryKey: ['booking', bookingId] });
    router.replace('/booking-confirmation');
  } }, [status.data?.status, queryClient, bookingId]);

  async function pay() {
    if (!bookingId) return;
    setBusy(true); setError('');
    try {
      if (paymentUrl) setCheckoutUrl(paymentUrl);
      else {
        const initialized = await staysApi.initializePayment(bookingId, paymentMethod, paymentReturnUrl('payment'));
        setPaymentReference(initialized.reference, initialized.authorizationUrl);
        setCheckoutUrl(initialized.authorizationUrl);
      }
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Could not open payment.'); }
    finally { setBusy(false); }
  }

  function closeCheckout() {
    setCheckoutUrl(null);
    if (reference) void status.refetch();
  }

  return (
    <View style={styles.screen}>
      <StatusBar style={tc.dark ? "light" : "dark"} />
      <PaystackCheckout url={checkoutUrl} returnUrl={paymentReturnUrl('payment')} onClose={closeCheckout} />
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <Pressable accessibilityLabel="Go back" accessibilityRole="button" hitSlop={12} onPress={() => router.back()} style={styles.backButton}>
          <Icon source="arrow-left" size={24} color={tc.fg.neutral[600]} />
        </Pressable>
        <Text style={styles.headerTitle}>Payment</Text>
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]} showsVerticalScrollIndicator={false} bounces={false}>
        {failed ? (
          <View style={styles.failed}>
            <View style={styles.failedIcon}>
              <Icon source="alert-circle-outline" size={32} color={tc.fg.amber[600]} />
            </View>
            <Text style={styles.failedTitle}>Payment didn&apos;t go through</Text>
            <Text style={styles.failedText}>Your bank declined the payment or it was cancelled. Nothing has been charged.</Text>
            <View style={styles.heldNotice}>
              <Icon source="shield-check-outline" size={20} color={tc.fg.navy[700]} />
              <View style={styles.heldCopy}>
                <Text style={styles.heldTitle}>Your room is still held</Text>
                <Text style={styles.heldText}>{booking?.itemName || 'Your stay'} is held for you while you try again.</Text>
              </View>
            </View>
            <View style={styles.amountDueRow}>
              <Text style={styles.amountDueLabel}>Amount due</Text>
              <Text style={styles.amountDueValue}>{money(total)}</Text>
            </View>
            <PrimaryButton label="Try another payment method" onPress={() => tryAgain()} />
            <SecondaryButton label="Try bank transfer" onPress={() => tryAgain('Bank transfer')} />
            <Pressable accessibilityRole="link" style={styles.supportLink}
              onPress={() => void Linking.openURL(`mailto:support@airgo.ng?subject=${encodeURIComponent(`Payment issue ${bookingId}`)}`)}>
              <Icon source="message-outline" size={16} color={tc.fg.navy[700]} />
              <Text style={styles.supportText}>Contact support</Text>
            </Pressable>
          </View>
        ) : null}
        {!failed ? (<>
        <View style={styles.amountSection}>
          <Text style={styles.eyebrow}>You&apos;re paying</Text>
          <Text style={styles.amount}>{money(total)}</Text>
          <View style={styles.escrowRow}>
            <Icon source="shield-check-outline" size={22} color={tc.fg.navy[700]} />
            <Text style={styles.escrowText}>Held in escrow until you check in</Text>
          </View>
        </View>

        <View style={styles.bookingCard}>
          <Image source={imageSource(room?.image)} resizeMode="cover" style={styles.roomImage} />
          <View style={styles.bookingCopy}>
            <Text numberOfLines={1} style={styles.bookingTitle}>{booking?.itemName || 'Your stay'}</Text>
            <Text style={styles.bookingDates}>{formatDateRange(checkIn, checkOut)} · {nights} {nights === 1 ? 'night' : 'nights'}</Text>
          </View>
        </View>

        <View style={styles.paymentSection}>
          <Text style={styles.chooseLabel}>Choose how to pay</Text>
          <View accessibilityRole="radiogroup" style={styles.methods}>
            {paymentMethods.map((method) => (
              <PaymentMethodRow
                key={method.label}
                {...method}
                selected={paymentMethod === method.label}
                onSelect={() => setPaymentMethod(method.label)}
              />
            ))}
          </View>
        </View>

        <Button
          disabled={!booking || busy}
          mode="contained"
          buttonColor={tc.bg.amber[400]}
          textColor={tokens.color.neutral[900]}
          style={styles.payButton}
          contentStyle={styles.payButtonContent}
          labelStyle={styles.payButtonLabel}
          onPress={() => void pay()}>
          {busy ? 'Opening checkout...' : paymentUrl ? 'Open checkout' : `Pay ${money(total)}`}
        </Button>
        {reference ? <Text>Waiting for payment confirmation...</Text> : null}
        {status.error ? <Text>Could not check payment. {status.error.message}</Text> : null}
        {error ? <Text>{error}</Text> : null}
        {!bookingId ? <Text style={styles.loadError}>We couldn't find your booking. Go back and check out again.</Text> : null}
        {bookingError ? (
          <View style={styles.loadErrorBox}>
            <Text style={styles.loadError}>We couldn't load your booking: {bookingError.message}</Text>
            <Button mode="outlined" onPress={() => void refetchBooking()}>Try again</Button>
          </View>
        ) : null}
        {bookingLoading ? <Text style={styles.loadingText}>Loading your booking…</Text> : null}

        <View style={styles.secureRow}>
          <Icon source="lock-outline" size={15} color={tc.fg.neutral[400]} />
          <Text style={styles.secureText}>Payments secured and processed by Paystack</Text>
        </View>
        </>) : null}
      </ScrollView>
    </View>
  );
}

function formatDateRange(start: CalendarDate, end: CalendarDate) {
  const first = `${shortMonths[start.month]} ${start.day}`;
  const last = start.month === end.month ? String(end.day) : `${shortMonths[end.month]} ${end.day}`;
  return `${first} – ${last}`;
}

const useStyles = makeStyles((tc) => ({
  loadErrorBox: { gap: 8 },
  loadError: { color: tc.fg.danger, fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 19 },
  loadingText: { color: tc.fg.neutral[500], fontFamily: fontFamily.regular, fontSize: 13 },
  screen: { flex: 1, backgroundColor: tc.bg.neutral[0] },
  header: {
    width: '100%',
    minHeight: 88,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: tc.bg.neutral[200],
    backgroundColor: tc.bg.neutral[0],
  },
  backButton: { width: 24, height: 32, alignItems: 'center', justifyContent: 'center' },
  headerTitle: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.semibold,
    fontSize: 20,
    lineHeight: 28,
  },
  content: {
    width: '100%',
    maxWidth: 390,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingTop: 28,
    paddingBottom: 24,
  },
  amountSection: { alignItems: 'center' },
  failed: { gap: 16, paddingTop: 24 },
  failedIcon: {
    width: 64, height: 64, borderRadius: 32, alignSelf: 'center', alignItems: 'center', justifyContent: 'center',
    backgroundColor: tc.bg.amber[50],
  },
  failedTitle: { textAlign: 'center', color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 24, lineHeight: 30 },
  failedText: { textAlign: 'center', color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  heldNotice: {
    flexDirection: 'row', gap: 10, padding: 12, borderRadius: tokens.radius.medium, backgroundColor: tc.bg.navy[50],
  },
  heldCopy: { flex: 1, gap: 2 },
  heldTitle: { color: tc.fg.neutral[900], fontFamily: fontFamily.medium, fontSize: 14, lineHeight: 20 },
  heldText: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 18 },
  amountDueRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12,
    borderWidth: 1, borderColor: tc.bg.neutral[200], borderRadius: tokens.radius.medium, backgroundColor: tc.bg.neutral[0],
  },
  supportLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 8 },
  supportText: { color: tc.fg.navy[700], fontFamily: fontFamily.medium, fontSize: 14, lineHeight: 20 },
  amountDueLabel: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 18 },
  amountDueValue: { color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 16, lineHeight: 22 },
  eyebrow: {
    color: tc.fg.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  amount: {
    marginTop: 4,
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.semibold,
    fontSize: 29,
    lineHeight: 38,
    letterSpacing: -0.4,
  },
  escrowRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 6 },
  escrowText: {
    color: tc.fg.navy[700],
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  bookingCard: {
    height: 59,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 22,
    paddingHorizontal: 12,
    borderRadius: tokens.radius.small,
    backgroundColor: tc.bg.neutral[50],
  },
  roomImage: { width: 32, height: 32, borderRadius: 7 },
  bookingCopy: { flex: 1 },
  bookingTitle: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  bookingDates: {
    color: tc.fg.neutral[400],
    fontFamily: fontFamily.regular,
    fontSize: 12,
    lineHeight: 17,
  },
  paymentSection: { gap: 9, marginTop: 24 },
  chooseLabel: {
    color: tc.fg.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  methods: { gap: 9 },
  payButton: { marginTop: 18, borderRadius: tokens.radius.small },
  payButtonContent: { height: 52 },
  payButtonLabel: { fontFamily: fontFamily.medium, fontSize: 17, lineHeight: 23 },
  secureRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, marginTop: 16 },
  secureText: {
    color: tc.fg.neutral[400],
    fontFamily: fontFamily.regular,
    fontSize: 11,
    lineHeight: 16,
  },
}));
