import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { Button, Icon, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BookingDetailRow } from '@/features/booking-confirmation/components/booking-detail-row';
import { CalendarDate, getNightCount, parseCalendarDate } from '@/features/date-picker/date-utils';
import { bookingAmount, bookingReference, money, staysApi } from '@/features/stays/stays-api';
import { useBookingStore } from '@/store/booking-store';
import { useStaySearchStore } from '@/store/stay-search-store';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

export function BookingConfirmationScreen() {
  const tc = useColors();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const bookingId = useBookingStore((state) => state.bookingId);
  const { data: booking, error } = useQuery({ queryKey: ['booking', bookingId],
    queryFn: () => staysApi.booking(bookingId), enabled: !!bookingId });
  const { data: selectedRoom } = useQuery({ queryKey: ['room', booking?.itemId],
    queryFn: () => staysApi.room(booking!.itemId), enabled: !!booking?.itemId });
  const searchCheckIn = useStaySearchStore((state) => state.checkIn);
  const searchCheckOut = useStaySearchStore((state) => state.checkOut);
  const searchAdults = useStaySearchStore((state) => state.adults);
  const checkIn = parseCalendarDate(booking?.checkIn.slice(0, 10) || searchCheckIn);
  const checkOut = parseCalendarDate(booking?.checkOut.slice(0, 10) || searchCheckOut);
  const adults = booking?.adults || searchAdults;
  const nights = getNightCount(checkIn, checkOut);
  const amountPaid = booking ? bookingAmount(booking.totalPrice) : 0;

  return (
    <View style={styles.screen}>
      <StatusBar style={tc.dark ? "light" : "dark"} />
      <View style={[styles.content, { paddingTop: insets.top + 43 }]}>
        <View style={styles.successCircle}>
          <Icon source="check-circle-outline" size={22} color={tc.fg.success[600]} />
        </View>

        <Text style={styles.title}>Booking confirmed</Text>
        <Text style={styles.subtitle}>Your payment is held in escrow.{`\n`}{selectedRoom?.hotelName || 'Your stay'} is expecting you on {shortMonths[checkIn.month]} {checkIn.day}.</Text>

        <View style={styles.detailsCard}>
          <BookingDetailRow label="Booking reference" value={bookingReference(booking, bookingId)} />
          <BookingDetailRow label="Hotel" value={selectedRoom?.hotelName || '—'} />
          <BookingDetailRow label="Room" value={selectedRoom?.name || '—'} />
          <BookingDetailRow label="Dates" value={`${formatDateRange(checkIn, checkOut)}, ${nights} ${nights === 1 ? 'night' : 'nights'}`} />
          <BookingDetailRow label="Guests" value={`${adults} ${adults === 1 ? 'adult' : 'adults'}`} />
          <View style={styles.divider} />
          <View style={styles.amountRow}>
            <Text style={styles.amountLabel}>Amount paid</Text>
            <Text style={styles.amountValue}>{money(amountPaid)}</Text>
          </View>
        </View>

        <View style={styles.escrowNotice}>
          <Icon source="shield-check-outline" size={22} color={tc.fg.navy[700]} />
          <Text style={styles.escrowText}>
            Your money stays protected until check in. {selectedRoom?.hotelName || 'The property'} is paid after you arrive.
          </Text>
        </View>
        {error ? <Text>Could not load booking. {error.message}</Text> : null}

        <Button
          mode="contained"
          buttonColor={tc.bg.amber[400]}
          textColor={tokens.color.neutral[900]}
          style={styles.button}
          contentStyle={styles.buttonContent}
          labelStyle={styles.buttonLabel}
          onPress={() => router.replace({ pathname: '/booking-details', params: { bookingId } })}>
          View booking
        </Button>
        <Button mode="text" textColor={tc.fg.navy[700]} labelStyle={styles.homeLabel} onPress={() => router.replace('/')}>
          Back to home
        </Button>
      </View>
    </View>
  );
}

function formatDateRange(start: CalendarDate, end: CalendarDate) {
  const first = `${shortMonths[start.month]} ${start.day}`;
  const last = start.month === end.month ? String(end.day) : `${shortMonths[end.month]} ${end.day}`;
  return `${first} – ${last}`;
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, alignItems: 'center', backgroundColor: tc.bg.neutral[50] },
  content: { width: '100%', maxWidth: 390, alignItems: 'center', paddingHorizontal: 16 },
  successCircle: {
    width: 72,
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 36,
    backgroundColor: tc.bg.success[50],
  },
  title: {
    marginTop: 20,
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.semibold,
    fontSize: 28,
    lineHeight: 36,
    letterSpacing: -0.5,
  },
  subtitle: {
    marginTop: 16,
    textAlign: 'center',
    color: tc.fg.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 19,
  },
  detailsCard: {
    width: '100%',
    minHeight: 205,
    gap: 1,
    marginTop: 32,
    padding: 12,
    borderRadius: tokens.radius.medium,
    backgroundColor: tc.bg.neutral[0],
    shadowColor: tokens.color.neutral[900],
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  divider: { height: 1, marginVertical: 7, backgroundColor: tc.bg.neutral[200] },
  amountRow: { minHeight: 32, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  amountLabel: {
    color: tc.fg.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  homeLabel: { fontFamily: fontFamily.medium, fontSize: 15, lineHeight: 21 },
  amountValue: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.semibold,
    fontSize: 18,
    lineHeight: 24,
  },
  escrowNotice: {
    width: '100%',
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginTop: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderRadius: tokens.radius.medium,
    backgroundColor: tc.bg.navy[50],
  },
  escrowText: {
    flex: 1,
    color: tc.fg.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 19,
  },
  button: { width: '100%', marginTop: 22, borderRadius: tokens.radius.small },
  buttonContent: { height: 52 },
  buttonLabel: { fontFamily: fontFamily.medium, fontSize: 17, lineHeight: 23 },
}));
