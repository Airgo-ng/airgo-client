import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Icon, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CalendarDate, getNightCount, parseCalendarDate } from '@/features/date-picker/date-utils';
import { hotelRooms } from '@/features/hotel-details/hotel-data';
import { PaymentMethod, PaymentMethodRow } from '@/features/payment/components/payment-method-row';
import { useStaySearchStore } from '@/store/stay-search-store';
import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

const paymentMethods: { label: PaymentMethod; icon: string }[] = [
  { label: 'Bank transfer', icon: 'bank-outline' },
  { label: 'Debit or credit card', icon: 'credit-card-outline' },
  { label: 'USSD', icon: 'dialpad' },
  { label: 'OPay', icon: 'cube-outline' },
];

const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

export function PaymentScreen() {
  const insets = useSafeAreaInsets();
  const { roomId } = useLocalSearchParams<{ roomId?: string }>();
  const checkIn = parseCalendarDate(useStaySearchStore((state) => state.checkIn));
  const checkOut = parseCalendarDate(useStaySearchStore((state) => state.checkOut));
  const selectedRoom = hotelRooms.find((room) => room.id === roomId) ?? hotelRooms[0];
  const nights = getNightCount(checkIn, checkOut);
  const total = selectedRoom.price + Math.round(selectedRoom.price * 0.015);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Bank transfer');

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <Pressable accessibilityLabel="Go back" accessibilityRole="button" hitSlop={12} onPress={() => router.back()} style={styles.backButton}>
          <Icon source="arrow-left" size={24} color={tokens.color.neutral[600]} />
        </Pressable>
        <Text style={styles.headerTitle}>Payment</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} bounces={false}>
        <View style={styles.amountSection}>
          <Text style={styles.eyebrow}>You&apos;re paying</Text>
          <Text style={styles.amount}>₦{total.toLocaleString('en-NG')}</Text>
          <View style={styles.escrowRow}>
            <Icon source="shield-check-outline" size={22} color={tokens.color.navy[700]} />
            <Text style={styles.escrowText}>Held in escrow until you check in</Text>
          </View>
        </View>

        <View style={styles.bookingCard}>
          <Image source={selectedRoom.image} resizeMode="cover" style={styles.roomImage} />
          <View style={styles.bookingCopy}>
            <Text numberOfLines={1} style={styles.bookingTitle}>OGB Hotel · {selectedRoom.name}</Text>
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
          mode="contained"
          buttonColor={tokens.color.amber[400]}
          textColor={tokens.color.neutral[900]}
          style={styles.payButton}
          contentStyle={styles.payButtonContent}
          labelStyle={styles.payButtonLabel}
          onPress={() => router.replace({ pathname: '/booking-confirmation', params: { roomId: selectedRoom.id } })}>
          Pay ₦{total.toLocaleString('en-NG')}
        </Button>

        <View style={styles.secureRow}>
          <Icon source="lock-outline" size={15} color={tokens.color.neutral[400]} />
          <Text style={styles.secureText}>Payments secured and processed by Paystack</Text>
        </View>
      </ScrollView>
    </View>
  );
}

function formatDateRange(start: CalendarDate, end: CalendarDate) {
  const first = `${shortMonths[start.month]} ${start.day}`;
  const last = start.month === end.month ? String(end.day) : `${shortMonths[end.month]} ${end.day}`;
  return `${first} – ${last}`;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.neutral[0] },
  header: {
    width: '100%',
    minHeight: 88,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: tokens.color.neutral[200],
    backgroundColor: tokens.color.neutral[0],
  },
  backButton: { width: 24, height: 32, alignItems: 'center', justifyContent: 'center' },
  headerTitle: {
    color: tokens.color.neutral[900],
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
  eyebrow: {
    color: tokens.color.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  amount: {
    marginTop: 4,
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.semibold,
    fontSize: 29,
    lineHeight: 38,
    letterSpacing: -0.4,
  },
  escrowRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 6 },
  escrowText: {
    color: tokens.color.navy[700],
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
    backgroundColor: tokens.color.neutral[50],
  },
  roomImage: { width: 32, height: 32, borderRadius: 7 },
  bookingCopy: { flex: 1 },
  bookingTitle: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  bookingDates: {
    color: tokens.color.neutral[400],
    fontFamily: fontFamily.regular,
    fontSize: 12,
    lineHeight: 17,
  },
  paymentSection: { gap: 9, marginTop: 24 },
  chooseLabel: {
    color: tokens.color.neutral[600],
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
    color: tokens.color.neutral[400],
    fontFamily: fontFamily.regular,
    fontSize: 11,
    lineHeight: 16,
  },
});
