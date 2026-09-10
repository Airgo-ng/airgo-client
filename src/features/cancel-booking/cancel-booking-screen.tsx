import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Icon, Text } from 'react-native-paper';

import { BookingHeader } from '@/features/booking-details/components/booking-header';
import { InfoRow } from '@/features/booking-details/components/info-row';
import { formatMoney, formatStayRange, getBookingAmounts } from '@/features/booking-details/booking-summary';
import { parseCalendarDate } from '@/features/date-picker/date-utils';
import { hotelRooms } from '@/features/hotel-details/hotel-data';
import { useStaySearchStore } from '@/store/stay-search-store';
import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

export function CancelBookingScreen() {
  const { roomId } = useLocalSearchParams<{ roomId?: string }>();
  const checkIn = parseCalendarDate(useStaySearchStore((state) => state.checkIn));
  const checkOut = parseCalendarDate(useStaySearchStore((state) => state.checkOut));
  const selectedRoom = hotelRooms.find((room) => room.id === roomId) ?? hotelRooms[0];
  const { paid, refund, cancellationCharge } = getBookingAmounts(selectedRoom.price);

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <BookingHeader title="Cancel booking" onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Cancel your stay at OGB Hotel?</Text>
        <Text style={styles.subtitle}>{formatStayRange(checkIn, checkOut)} · {selectedRoom.name}</Text>

        <Text style={styles.sectionTitle}>What you get back</Text>
        <View style={styles.refundCard}>
          <InfoRow label="You paid" value={formatMoney(paid)} />
          <InfoRow label="Cancellation charge" value={`– ${formatMoney(cancellationCharge)}`} />
          <View style={styles.divider} />
          <View style={styles.refundRow}>
            <Text style={styles.refundLabel}>Refund to you</Text>
            <Text style={styles.refundValue}>{formatMoney(refund)}</Text>
          </View>
        </View>

        <View style={styles.escrowNotice}>
          <Icon source="shield-check-outline" size={23} color={tokens.color.navy[700]} />
          <View style={styles.noticeCopy}>
            <Text style={styles.noticeTitle}>Refunded from escrow</Text>
            <Text style={styles.noticeBody}>Your money is still held by Airgo, not the hotel. It returns to your bank within 3 to 5 working days.</Text>
          </View>
        </View>

        <View style={styles.warningNotice}>
          <Icon source="alert-circle-outline" size={23} color={tokens.color.amber[600]} />
          <Text style={styles.noticeBody}>This cannot be undone. Rebooking later may cost more if prices change.</Text>
        </View>

        <Button mode="contained" buttonColor={tokens.color.amber[400]} textColor={tokens.color.neutral[900]} style={styles.primaryButton} contentStyle={styles.buttonContent} labelStyle={styles.buttonLabel} onPress={() => router.back()}>Keep my booking</Button>
        <Button mode="outlined" textColor={tokens.color.neutral[900]} style={styles.secondaryButton} contentStyle={styles.buttonContent} labelStyle={styles.buttonLabel} onPress={() => router.replace({ pathname: '/booking-cancelled', params: { roomId: selectedRoom.id } })}>Cancel and refund {formatMoney(refund)}</Button>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.neutral[50] },
  content: { width: '100%', maxWidth: 390, alignSelf: 'center', padding: 16, paddingBottom: 36 },
  title: { color: tokens.color.neutral[900], fontFamily: fontFamily.semibold, fontSize: 28, lineHeight: 35, letterSpacing: -0.5 },
  subtitle: { marginTop: 10, color: tokens.color.neutral[600], fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 22 },
  sectionTitle: { marginTop: 26, marginBottom: 12, color: tokens.color.neutral[900], fontFamily: fontFamily.semibold, fontSize: 20, lineHeight: 27 },
  refundCard: { padding: 12, borderRadius: tokens.radius.medium, backgroundColor: tokens.color.neutral[0] },
  divider: { height: 1, marginVertical: 7, backgroundColor: tokens.color.neutral[200] },
  refundRow: { minHeight: 33, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  refundLabel: { color: tokens.color.neutral[900], fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 22 },
  refundValue: { color: '#168E61', fontFamily: fontFamily.semibold, fontSize: 20, lineHeight: 27 },
  escrowNotice: { minHeight: 84, flexDirection: 'row', alignItems: 'flex-start', gap: 11, marginTop: 14, padding: 14, borderRadius: tokens.radius.medium, backgroundColor: tokens.color.navy[50] },
  noticeCopy: { flex: 1, gap: 3 },
  noticeTitle: { color: tokens.color.neutral[900], fontFamily: fontFamily.medium, fontSize: 16, lineHeight: 22 },
  noticeBody: { flex: 1, color: tokens.color.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 19 },
  warningNotice: { minHeight: 60, flexDirection: 'row', alignItems: 'flex-start', gap: 11, marginTop: 14, padding: 14, borderRadius: tokens.radius.medium, backgroundColor: tokens.color.amber[50] },
  primaryButton: { marginTop: 26, borderRadius: tokens.radius.small },
  secondaryButton: { marginTop: 10, borderRadius: tokens.radius.small, borderColor: tokens.color.neutral[200], backgroundColor: tokens.color.neutral[0] },
  buttonContent: { height: 52 },
  buttonLabel: { fontFamily: fontFamily.medium, fontSize: 17, lineHeight: 23 },
});
