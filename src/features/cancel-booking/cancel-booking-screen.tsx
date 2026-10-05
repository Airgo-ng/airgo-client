import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Icon, Text } from 'react-native-paper';

import { BookingHeader } from '@/features/booking-details/components/booking-header';
import { InfoRow } from '@/features/booking-details/components/info-row';
import { formatStayRange } from '@/features/booking-details/booking-summary';
import { parseCalendarDate } from '@/features/date-picker/date-utils';
import { money, staysApi } from '@/features/stays/stays-api';
import { useBookingStore } from '@/store/booking-store';
import { useStaySearchStore } from '@/store/stay-search-store';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

export function CancelBookingScreen() {
  const tc = useColors();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { bookingId: bookingParam } = useLocalSearchParams<{ bookingId?: string }>();
  const storedBookingId = useBookingStore((state) => state.bookingId);
  const bookingId = bookingParam || storedBookingId;
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { data: booking } = useQuery({ queryKey: ['booking', bookingId],
    queryFn: () => staysApi.booking(bookingId), enabled: !!bookingId });
  const { data: quote, error: quoteError } = useQuery({ queryKey: ['cancellation-quote', bookingId],
    queryFn: () => staysApi.cancellationQuote(bookingId), enabled: !!bookingId });
  const { data: room } = useQuery({ queryKey: ['room', booking?.itemId],
    queryFn: () => staysApi.room(booking!.itemId), enabled: !!booking?.itemId });
  const checkIn = parseCalendarDate(booking?.checkIn.slice(0, 10) || useStaySearchStore.getState().checkIn);
  const checkOut = parseCalendarDate(booking?.checkOut.slice(0, 10) || useStaySearchStore.getState().checkOut);
  const paid = quote?.paid || 0;
  const refund = quote?.refund || 0;
  const cancellationCharge = quote?.cancellationCharge || 0;

  async function cancel() {
    if (!quote?.eligible) return;
    setBusy(true); setError('');
    try { await staysApi.cancel(bookingId);
      await queryClient.invalidateQueries({ queryKey: ['booking', bookingId] });
      router.replace({ pathname: '/booking-cancelled', params: { bookingId } });
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Could not cancel booking.'); }
    finally { setBusy(false); }
  }

  return (
    <View style={styles.screen}>
      <StatusBar style={tc.dark ? "light" : "dark"} />
      <BookingHeader title="Cancel booking" onBack={() => router.back()} />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Cancel your stay at {room?.hotelName || booking?.itemName || 'this property'}?</Text>
        <Text style={styles.subtitle}>{formatStayRange(checkIn, checkOut)}{room?.name ? ` · ${room.name}` : ''}</Text>

        <Text style={styles.sectionTitle}>What you get back</Text>
        <View style={styles.refundCard}>
          <InfoRow label="You paid" value={money(paid)} />
          <InfoRow label="Cancellation charge" value={`– ${money(cancellationCharge)}`} />
          <View style={styles.divider} />
          <View style={styles.refundRow}>
            <Text style={styles.refundLabel}>Refund to you</Text>
            <Text style={styles.refundValue}>{money(refund)}</Text>
          </View>
        </View>

        <View style={styles.escrowNotice}>
          <Icon source="shield-check-outline" size={23} color={tc.fg.navy[700]} />
          <View style={styles.noticeCopy}>
            <Text style={styles.noticeTitle}>Refunded from escrow</Text>
          <Text style={styles.noticeBody}>Your money is still held by Airgo, not the hotel. It returns to your bank within 3 to 5 working days.</Text>
          </View>
        </View>

        <View style={styles.warningNotice}>
          <Icon source="alert-circle-outline" size={23} color={tc.fg.amber[600]} />
          <Text style={styles.noticeBody}>This cannot be undone. Rebooking later may cost more if prices change.</Text>
        </View>

        <Button mode="contained" buttonColor={tc.bg.amber[400]} textColor={tokens.color.neutral[900]} style={styles.primaryButton} contentStyle={styles.buttonContent} labelStyle={styles.buttonLabel} onPress={() => router.back()}>Keep my booking</Button>
        <Button mode="outlined" disabled={!quote?.eligible || busy} textColor={tc.fg.neutral[900]} style={styles.secondaryButton}
          contentStyle={styles.buttonContent} labelStyle={styles.buttonLabel} onPress={() => void cancel()}>
          {busy ? 'Cancelling...' : `Cancel and refund ${money(refund)}`}</Button>
        {quoteError ? <Text>Could not calculate refund. {quoteError.message}</Text> : null}
        {quote && !quote.eligible ? <Text>{quote.reason}</Text> : null}
        {error ? <Text>{error}</Text> : null}
      </ScrollView>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, backgroundColor: tc.bg.neutral[50] },
  content: { width: '100%', maxWidth: 390, alignSelf: 'center', padding: 16, paddingBottom: 36 },
  title: { color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 28, lineHeight: 35, letterSpacing: -0.5 },
  subtitle: { marginTop: 10, color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 22 },
  sectionTitle: { marginTop: 26, marginBottom: 12, color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 20, lineHeight: 27 },
  refundCard: { padding: 12, borderRadius: tokens.radius.medium, backgroundColor: tc.bg.neutral[0] },
  divider: { height: 1, marginVertical: 7, backgroundColor: tc.bg.neutral[200] },
  refundRow: { minHeight: 33, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  refundLabel: { color: tc.fg.neutral[900], fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 22 },
  refundValue: { color: tc.fg.success[600], fontFamily: fontFamily.semibold, fontSize: 20, lineHeight: 27 },
  escrowNotice: { minHeight: 84, flexDirection: 'row', alignItems: 'flex-start', gap: 11, marginTop: 14, padding: 14, borderRadius: tokens.radius.medium, backgroundColor: tc.bg.navy[50] },
  noticeCopy: { flex: 1, gap: 3 },
  noticeTitle: { color: tc.fg.neutral[900], fontFamily: fontFamily.medium, fontSize: 16, lineHeight: 22 },
  noticeBody: { flex: 1, color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 19 },
  warningNotice: { minHeight: 60, flexDirection: 'row', alignItems: 'flex-start', gap: 11, marginTop: 14, padding: 14, borderRadius: tokens.radius.medium, backgroundColor: tc.bg.amber[50] },
  primaryButton: { marginTop: 26, borderRadius: tokens.radius.small },
  secondaryButton: { marginTop: 10, borderRadius: tokens.radius.small, borderColor: tc.bg.neutral[200], backgroundColor: tc.bg.neutral[0] },
  buttonContent: { height: 52 },
  buttonLabel: { fontFamily: fontFamily.medium, fontSize: 17, lineHeight: 23 },
}));
