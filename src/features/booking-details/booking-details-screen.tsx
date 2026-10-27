import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useQuery } from '@tanstack/react-query';
import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Image, Linking, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Icon, Text } from 'react-native-paper';

import { BookingHeader } from './components/booking-header';
import { InfoRow } from './components/info-row';
import { formatMonthDay } from './booking-summary';
import { bookingAmount, imageSource, money, staysApi } from '@/features/stays/stays-api';
import { getDateLabel, parseCalendarDate } from '@/features/date-picker/date-utils';
import { useBookingStore } from '@/store/booking-store';
import { useStaySearchStore } from '@/store/stay-search-store';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

export function BookingDetailsScreen() {
  const tc = useColors();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { bookingId: bookingParam } = useLocalSearchParams<{ bookingId?: string }>();
  const storedBookingId = useBookingStore((state) => state.bookingId);
  const bookingId = bookingParam || storedBookingId;
  const { data: booking, error } = useQuery({ queryKey: ['booking', bookingId],
    queryFn: () => staysApi.booking(bookingId), enabled: !!bookingId });
  const { data: selectedRoom } = useQuery({ queryKey: ['room', booking?.itemId],
    queryFn: () => staysApi.room(booking!.itemId), enabled: !!booking?.itemId });
  const cancelQuote = useQuery({ queryKey: ['cancellation-quote', bookingId],
    queryFn: () => staysApi.cancellationQuote(bookingId), enabled: !!bookingId });
  const checkIn = parseCalendarDate(booking?.checkIn.slice(0, 10) || useStaySearchStore.getState().checkIn);
  const checkOut = parseCalendarDate(booking?.checkOut.slice(0, 10) || useStaySearchStore.getState().checkOut);
  const rooms = booking?.rooms || 1;
  const adults = booking?.adults || 1;
  const paid = booking ? bookingAmount(booking.totalPrice) : 0;
  const reference = bookingId ? bookingId.slice(0, 12).toUpperCase() : '—';
  const hotelName = selectedRoom?.hotelName || 'the property';
  const [copied, setCopied] = useState(false);
  const copyReference = () => { if (!bookingId) return; void Clipboard.setStringAsync(reference); setCopied(true); setTimeout(() => setCopied(false), 1500); };
  const refundDeadline = cancelQuote.data?.eligible ? new Date(cancelQuote.data.refundDeadline) : null;
  const isPaid = !!booking && ['Paid', 'Paid - Escrow Secured', 'Confirmed'].includes(booking.status);

  const openDirections = () => { const address = booking?.deliveryAddress || selectedRoom?.hotelAddress;
    if (address) void Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`); };

  return (
    <View style={styles.screen}>
      <StatusBar style={tc.dark ? "light" : "dark"} />
      <BookingHeader title="Booking" onBack={() => router.back()} />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]} showsVerticalScrollIndicator={false}>
        <View style={styles.escrowCard}>
          <Icon source="shield-check-outline" size={23} color={tc.fg.navy[700]} />
          <View style={styles.escrowCopy}>
            <Text style={styles.escrowTitle}>{isPaid ? `${money(paid)} held in escrow` : `Booking ${booking?.status || 'loading'}`}</Text>
            <Text style={styles.escrowBody}>{isPaid ? `Released to ${hotelName} after you check in on ${formatMonthDay(checkIn)}.${refundDeadline ? ` Cancel before ${refundDeadline.toLocaleDateString('en-GB', { month: 'short', day: 'numeric' })} for a 70% refund.` : ''}` : 'Payment status will appear here.'}</Text>
          </View>
        </View>

        <View style={styles.hotelCard}>
          <Image source={imageSource(selectedRoom?.image)} style={styles.hotelImage} />
          <View style={styles.hotelCopy}>
            <Text style={styles.hotelName}>{selectedRoom?.hotelName || booking?.itemName || 'Stay'}</Text>
            <Text style={styles.hotelMeta}>{selectedRoom?.name || ''}</Text>
            <Text style={styles.hotelMeta}>{booking?.deliveryAddress || selectedRoom?.hotelAddress || ''}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Booking details</Text>
        <View style={styles.detailsCard}>
          <InfoRow label="Reference" value={reference} trailing={
            <Pressable accessibilityRole="button" accessibilityLabel="Copy booking reference" hitSlop={10} onPress={copyReference}>
              <Icon source={copied ? 'check' : 'content-copy'} size={17} color={copied ? tc.fg.success[600] : tc.fg.neutral[600]} />
            </Pressable>} />
          <InfoRow label="Check in" value={`${getDateLabel(checkIn)} · from 12:00 noon`} />
          <InfoRow label="Check out" value={`${getDateLabel(checkOut)} · by 12:00 noon`} />
          <InfoRow label="Guests" value={`${adults} ${adults === 1 ? 'adult' : 'adults'}, ${rooms} ${rooms === 1 ? 'room' : 'rooms'}`} />
          <InfoRow label={isPaid ? 'Paid' : 'Amount due'} value={money(paid)} />
        </View>

        <Button mode="outlined" textColor={tc.fg.neutral[900]} style={styles.directionsButton} contentStyle={styles.buttonContent} labelStyle={styles.buttonLabel} onPress={openDirections}>Get directions</Button>
        {cancelQuote.data?.eligible ? <Button mode="text" textColor={tc.fg.navy[700]} labelStyle={styles.cancelLabel}
          onPress={() => router.push({ pathname: '/cancel-booking', params: { bookingId } })}>Cancel booking</Button> : null}
        {error ? <Text>Could not load booking. {error.message}</Text> : null}
      </ScrollView>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, backgroundColor: tc.bg.neutral[50] },
  content: { width: '100%', maxWidth: 390, alignSelf: 'center', padding: 16, paddingBottom: 40 },
  escrowCard: { minHeight: 84, flexDirection: 'row', alignItems: 'flex-start', gap: 11, padding: 14, borderRadius: tokens.radius.medium, backgroundColor: tc.bg.navy[50] },
  escrowCopy: { flex: 1, gap: 3 },
  escrowTitle: { color: tc.fg.neutral[900], fontFamily: fontFamily.medium, fontSize: 16, lineHeight: 22 },
  escrowBody: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 19 },
  hotelCard: { minHeight: 86, flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 16, padding: 12, borderRadius: tokens.radius.medium, backgroundColor: tc.bg.neutral[0] },
  hotelImage: { width: 60, height: 60, borderRadius: 8 },
  hotelCopy: { flex: 1, gap: 1 },
  hotelName: { color: tc.fg.neutral[900], fontFamily: fontFamily.medium, fontSize: 17, lineHeight: 23 },
  hotelMeta: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  sectionTitle: { marginTop: 22, marginBottom: 12, color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 20, lineHeight: 27, letterSpacing: -0.2 },
  detailsCard: { gap: 1, padding: 12, borderRadius: tokens.radius.medium, backgroundColor: tc.bg.neutral[0] },
  directionsButton: { marginTop: 22, borderRadius: tokens.radius.small, borderColor: tc.bg.neutral[200] },
  buttonContent: { height: 52 },
  buttonLabel: { fontFamily: fontFamily.medium, fontSize: 17, lineHeight: 23 },
  cancelLabel: { marginTop: 20, fontFamily: fontFamily.medium, fontSize: 16, lineHeight: 22 },
}));
