import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { Button, Icon, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BookingSummaryCard } from '@/features/checkout/components/booking-summary-card';
import { CheckoutTextField } from '@/features/checkout/components/checkout-text-field';
import { CalendarDate, getNightCount, parseCalendarDate } from '@/features/date-picker/date-utils';
import { imageSource, money, staysApi } from '@/features/stays/stays-api';
import { useAuthStore } from '@/store/auth-store';
import { useBookingStore } from '@/store/booking-store';
import { useStaySearchStore } from '@/store/stay-search-store';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

export function CheckoutScreen() {
  const tc = useColors();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { roomId } = useLocalSearchParams<{ roomId?: string }>();
  const storedRoomId = useBookingStore((state) => state.roomId);
  const setGuest = useBookingStore((state) => state.setGuest);
  const setBooking = useBookingStore((state) => state.setBooking);
  const selectedRoomId = roomId || storedRoomId;
  const checkInValue = useStaySearchStore((state) => state.checkIn);
  const checkOutValue = useStaySearchStore((state) => state.checkOut);
  const roomsRequested = useStaySearchStore((state) => state.rooms);
  const children = useStaySearchStore((state) => state.children);
  const checkIn = parseCalendarDate(checkInValue);
  const checkOut = parseCalendarDate(checkOutValue);
  const adults = useStaySearchStore((state) => state.adults);
  const { data: selectedRoom } = useQuery({ queryKey: ['room', selectedRoomId],
    queryFn: () => staysApi.room(selectedRoomId), enabled: !!selectedRoomId });
  const { data: quote, isLoading, error } = useQuery({ queryKey: ['quote', selectedRoomId, checkInValue, checkOutValue, roomsRequested],
    queryFn: () => staysApi.quote({ roomId: selectedRoomId, checkIn: checkInValue,
      checkOut: checkOutValue, rooms: roomsRequested }), enabled: !!selectedRoomId });
  const nights = getNightCount(checkIn, checkOut);
  const nightlyRate = quote?.nightlyRate || selectedRoom?.pricePerNight || 0;
  const roomCost = quote?.roomCost || nightlyRate * nights * roomsRequested;
  const serviceFee = quote?.processingFee || 0;
  const total = quote?.total || 0;
  const staySummary = `${formatDateRange(checkIn, checkOut)} · ${nights} ${nights === 1 ? 'night' : 'nights'} · ${roomsRequested} ${roomsRequested === 1 ? 'room' : 'rooms'} · ${adults} ${adults === 1 ? 'adult' : 'adults'}`;
  // Figma shows guest details pre-filled from the signed-in account; guests can still edit them.
  const user = useAuthStore((state) => state.user);
  const [fullName, setFullName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const canSubmit = Boolean(quote && selectedRoom && fullName.trim() && phone.trim() && email.trim() && !submitting);

  async function confirmAndPay() {
    if (!selectedRoom || !canSubmit) return;
    const guest = { fullName: fullName.trim(), email: email.trim(), phone: phone.trim() };
    setSubmitting(true);
    setSubmitError('');
    setGuest(guest.fullName, guest.email, guest.phone);
    try {
      const created = await staysApi.createBooking({ roomId: selectedRoom._id, roomName: selectedRoom.name,
        hotelName: selectedRoom.hotelName, partnerId: selectedRoom.partnerId, checkIn: checkInValue,
        checkOut: checkOutValue, rooms: roomsRequested, adults, children, ...guest });
      if (!created.bookingToken) throw new Error('The booking did not return a guest access token.');
      await setBooking(created.bookingId, created.bookingToken);
      router.replace('/payment');
    } catch (caught) {
      setSubmitError(caught instanceof Error ? caught.message : 'Could not create this booking.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <View style={styles.screen}>
      <StatusBar style={tc.dark ? "light" : "dark"} />
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <Pressable accessibilityLabel="Go back" accessibilityRole="button" hitSlop={12} onPress={() => router.back()} style={styles.backButton}>
          <Icon source="arrow-left" size={24} color={tc.fg.neutral[600]} />
        </Pressable>
        <Text style={styles.headerTitle}>Checkout</Text>
      </View>

      <KeyboardAvoidingView style={styles.keyboardView} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}>
          <BookingSummaryCard image={imageSource(selectedRoom?.image)} roomName={selectedRoom?.name || ''}
            hotelName={selectedRoom?.hotelName || ''} staySummary={staySummary} />

          <View style={styles.escrowNotice}>
            <Icon source="shield-check-outline" size={22} color={tc.fg.navy[700]} />
            <Text style={styles.escrowText}>
              Your payment is held by Airgo. It is released to {selectedRoom?.hotelName || 'the property'} 1 hour after you check in.
            </Text>
          </View>

          <View style={styles.section}>
            <View>
              <Text style={styles.sectionTitle}>Guest details</Text>
              <Text style={styles.sectionSubtitle}>Used for your booking confirmation</Text>
            </View>
            <View style={styles.fields}>
              <CheckoutTextField
                label="Full name"
                value={fullName}
                onChangeText={setFullName}
                autoCapitalize="words"
                autoComplete="name"
                textContentType="name"
              />
              <CheckoutTextField
                label="Phone number"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                autoComplete="tel"
                textContentType="telephoneNumber"
              />
              <CheckoutTextField
                label="Email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                textContentType="emailAddress"
              />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Price details</Text>
            <View style={styles.priceCard}>
              <PriceRow label={`${selectedRoom?.name || 'Room'} (1 night)`} value={nightlyRate} />
              <DetailRow label="Stay" value={`${nights} ${nights === 1 ? 'night' : 'nights'} × ${roomsRequested} ${roomsRequested === 1 ? 'room' : 'rooms'}`} />
              <PriceRow label="Room subtotal" value={roomCost} />
              <PriceRow label="Service fee" value={serviceFee} />
              <View style={styles.priceDivider} />
              <PriceRow label="Total due" value={total} emphasized />
            </View>
            <View style={styles.refundable}>
              <Icon source="check-circle-outline" size={18} color={tc.fg.success[600]} />
              <Text style={styles.refundableText}>{quote?.refundable ? `70% refundable until ${new Date(quote.refundDeadline).toLocaleDateString('en-NG')}` : 'Non-refundable'}</Text>
            </View>
            {isLoading ? <Text>Calculating your total...</Text> : null}
            {error ? <Text>Could not quote this stay. {error.message}</Text> : null}
            {submitError ? <Text>{submitError}</Text> : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <View style={styles.footerContent}>
          <View>
            <Text style={styles.footerPrice}>{money(total)}</Text>
            <Text style={styles.footerCaption}>total due today</Text>
          </View>
          <Button
            disabled={!canSubmit}
            mode="contained"
            buttonColor={tc.bg.amber[400]}
            textColor={tokens.color.neutral[900]}
            style={styles.payButton}
            contentStyle={styles.payButtonContent}
            labelStyle={styles.payButtonLabel}
            onPress={() => void confirmAndPay()}>
            {submitting ? 'Creating booking...' : 'Confirm & pay'}
          </Button>
        </View>
      </View>
    </View>
  );
}

type PriceRowProps = { label: string; value: number; emphasized?: boolean };

function PriceRow({ emphasized = false, label, value }: PriceRowProps) {
  const styles = useStyles();
  return (
    <View style={styles.priceRow}>
      <Text style={[styles.priceLabel, emphasized && styles.emphasized]}>{label}</Text>
      <Text style={[styles.priceValue, emphasized && styles.emphasized]}>₦{value.toLocaleString('en-NG')}</Text>
    </View>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  const styles = useStyles();
  return (
    <View style={styles.priceRow}>
      <Text style={styles.priceLabel}>{label}</Text>
      <Text style={styles.priceValue}>{value}</Text>
    </View>
  );
}

function formatDateRange(start: CalendarDate, end: CalendarDate) {
  const first = `${shortMonths[start.month]} ${start.day}`;
  const last = start.month === end.month ? String(end.day) : `${shortMonths[end.month]} ${end.day}`;
  return `${first} – ${last}`;
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, backgroundColor: tc.bg.neutral[50] },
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
  keyboardView: { flex: 1 },
  scroll: { flex: 1 },
  content: {
    width: '100%',
    maxWidth: 390,
    alignSelf: 'center',
    gap: 14,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 28,
  },
  escrowNotice: {
    minHeight: 61,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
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
  section: { gap: 12, marginTop: 10 },
  sectionTitle: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.semibold,
    fontSize: 20,
    lineHeight: 27,
    letterSpacing: -0.2,
  },
  sectionSubtitle: {
    color: tc.fg.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  fields: { gap: 9 },
  priceCard: {
    gap: 12,
    padding: 12,
    borderRadius: tokens.radius.medium,
    backgroundColor: tc.bg.neutral[0],
  },
  priceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  priceLabel: {
    flex: 1,
    color: tc.fg.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  priceValue: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  emphasized: { color: tc.fg.neutral[900], fontFamily: fontFamily.semibold },
  priceDivider: { height: 1, backgroundColor: tc.bg.neutral[200] },
  refundable: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  refundableText: {
    color: tc.fg.success[600],
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 18,
  },
  footer: {
    width: '100%',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: tc.bg.neutral[200],
    backgroundColor: tc.bg.neutral[0],
  },
  footerContent: {
    width: '100%',
    maxWidth: 390,
    minHeight: 78,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    paddingHorizontal: 16,
  },
  footerPrice: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.semibold,
    fontSize: 20,
    lineHeight: 27,
  },
  footerCaption: {
    color: tc.fg.neutral[400],
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 18,
  },
  payButton: { width: 156, borderRadius: tokens.radius.small },
  payButtonContent: { height: 52 },
  payButtonLabel: { fontFamily: fontFamily.medium, fontSize: 17, lineHeight: 23 },
}));
