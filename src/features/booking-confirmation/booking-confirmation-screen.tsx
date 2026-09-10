import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { Button, Icon, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BookingDetailRow } from '@/features/booking-confirmation/components/booking-detail-row';
import { CalendarDate, getNightCount, parseCalendarDate } from '@/features/date-picker/date-utils';
import { hotelRooms } from '@/features/hotel-details/hotel-data';
import { useStaySearchStore } from '@/store/stay-search-store';
import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

export function BookingConfirmationScreen() {
  const insets = useSafeAreaInsets();
  const { roomId } = useLocalSearchParams<{ roomId?: string }>();
  const checkIn = parseCalendarDate(useStaySearchStore((state) => state.checkIn));
  const checkOut = parseCalendarDate(useStaySearchStore((state) => state.checkOut));
  const adults = useStaySearchStore((state) => state.adults);
  const selectedRoom = hotelRooms.find((room) => room.id === roomId) ?? hotelRooms[0];
  const nights = getNightCount(checkIn, checkOut);
  const amountPaid = selectedRoom.price + Math.round(selectedRoom.price * 0.015);

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <View style={[styles.content, { paddingTop: insets.top + 43 }]}>
        <View style={styles.successCircle}>
          <Icon source="check-circle-outline" size={22} color="#168E61" />
        </View>

        <Text style={styles.title}>Booking confirmed</Text>
        <Text style={styles.subtitle}>Your payment is held in escrow.{`\n`}OGB Hotel is expecting you on {shortMonths[checkIn.month]} {checkIn.day}.</Text>

        <View style={styles.detailsCard}>
          <BookingDetailRow label="Booking reference" value="AGO-24681" />
          <BookingDetailRow label="Hotel" value="OGB Hotel" />
          <BookingDetailRow label="Room" value={selectedRoom.name} />
          <BookingDetailRow label="Dates" value={`${formatDateRange(checkIn, checkOut)}, ${nights} ${nights === 1 ? 'night' : 'nights'}`} />
          <BookingDetailRow label="Guests" value={`${adults} ${adults === 1 ? 'adult' : 'adults'}`} />
          <View style={styles.divider} />
          <View style={styles.amountRow}>
            <Text style={styles.amountLabel}>Amount paid</Text>
            <Text style={styles.amountValue}>₦{amountPaid.toLocaleString('en-NG')}</Text>
          </View>
        </View>

        <View style={styles.escrowNotice}>
          <Icon source="shield-check-outline" size={22} color={tokens.color.navy[700]} />
          <Text style={styles.escrowText}>Your money stays protected until check in. OGB Hotel is paid after you arrive.</Text>
        </View>

        <Button
          mode="contained"
          buttonColor={tokens.color.amber[400]}
          textColor={tokens.color.neutral[900]}
          style={styles.button}
          contentStyle={styles.buttonContent}
          labelStyle={styles.buttonLabel}
          onPress={() => router.replace({ pathname: '/booking-details', params: { roomId: selectedRoom.id } })}>
          View booking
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

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', backgroundColor: tokens.color.neutral[50] },
  content: { width: '100%', maxWidth: 390, alignItems: 'center', paddingHorizontal: 16 },
  successCircle: {
    width: 72,
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 36,
    backgroundColor: '#E4F4EC',
  },
  title: {
    marginTop: 20,
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.semibold,
    fontSize: 28,
    lineHeight: 36,
    letterSpacing: -0.5,
  },
  subtitle: {
    marginTop: 16,
    textAlign: 'center',
    color: tokens.color.neutral[600],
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
    backgroundColor: tokens.color.neutral[0],
    shadowColor: tokens.color.neutral[900],
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  divider: { height: 1, marginVertical: 7, backgroundColor: tokens.color.neutral[200] },
  amountRow: { minHeight: 32, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  amountLabel: {
    color: tokens.color.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  amountValue: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.medium,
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
    backgroundColor: tokens.color.navy[50],
  },
  escrowText: {
    flex: 1,
    color: tokens.color.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 19,
  },
  button: { width: '100%', marginTop: 22, borderRadius: tokens.radius.small },
  buttonContent: { height: 52 },
  buttonLabel: { fontFamily: fontFamily.medium, fontSize: 17, lineHeight: 23 },
});
