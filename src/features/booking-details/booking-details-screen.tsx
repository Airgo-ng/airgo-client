import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Image, Linking, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Icon, Text } from 'react-native-paper';

import { BookingHeader } from './components/booking-header';
import { InfoRow } from './components/info-row';
import { BOOKING_REFERENCE, formatMoney, getBookingAmounts } from './booking-summary';
import { getDateLabel, parseCalendarDate } from '@/features/date-picker/date-utils';
import { hotelRooms } from '@/features/hotel-details/hotel-data';
import { useStaySearchStore } from '@/store/stay-search-store';
import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

export function BookingDetailsScreen() {
  const { roomId } = useLocalSearchParams<{ roomId?: string }>();
  const checkIn = parseCalendarDate(useStaySearchStore((state) => state.checkIn));
  const checkOut = parseCalendarDate(useStaySearchStore((state) => state.checkOut));
  const rooms = useStaySearchStore((state) => state.rooms);
  const adults = useStaySearchStore((state) => state.adults);
  const selectedRoom = hotelRooms.find((room) => room.id === roomId) ?? hotelRooms[0];
  const { paid } = getBookingAmounts(selectedRoom.price);

  const openDirections = () => void Linking.openURL('https://www.google.com/maps/search/?api=1&query=St+John+Street+Garki+Abuja');

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <BookingHeader title="Booking" onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.escrowCard}>
          <Icon source="shield-check-outline" size={23} color={tokens.color.navy[700]} />
          <View style={styles.escrowCopy}>
            <Text style={styles.escrowTitle}>{formatMoney(paid)} held in escrow</Text>
            <Text style={styles.escrowBody}>Released to OGB Hotel after you check in on Sep 16. Cancel before Sep 14 for a 70% refund.</Text>
          </View>
        </View>

        <View style={styles.hotelCard}>
          <Image source={selectedRoom.image} style={styles.hotelImage} />
          <View style={styles.hotelCopy}>
            <Text style={styles.hotelName}>OGB Hotel</Text>
            <Text style={styles.hotelMeta}>{selectedRoom.name}</Text>
            <Text style={styles.hotelMeta}>St John Street, Garki, Abuja</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Booking details</Text>
        <View style={styles.detailsCard}>
          <InfoRow label="Reference" value={BOOKING_REFERENCE} trailing={<Icon source="content-copy" size={17} color={tokens.color.neutral[600]} />} />
          <InfoRow label="Check in" value={`${getDateLabel(checkIn)} · from 2:00 pm`} />
          <InfoRow label="Check out" value={`${getDateLabel(checkOut)} · by 11:00 am`} />
          <InfoRow label="Guests" value={`${adults} ${adults === 1 ? 'adult' : 'adults'}, ${rooms} ${rooms === 1 ? 'room' : 'rooms'}`} />
          <InfoRow label="Paid" value={formatMoney(paid)} />
        </View>

        <Button mode="outlined" textColor={tokens.color.neutral[900]} style={styles.directionsButton} contentStyle={styles.buttonContent} labelStyle={styles.buttonLabel} onPress={openDirections}>Get directions</Button>
        <Button mode="text" textColor={tokens.color.navy[700]} labelStyle={styles.cancelLabel} onPress={() => router.push({ pathname: '/cancel-booking', params: { roomId: selectedRoom.id } })}>Cancel booking</Button>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.neutral[50] },
  content: { width: '100%', maxWidth: 390, alignSelf: 'center', padding: 16, paddingBottom: 40 },
  escrowCard: { minHeight: 84, flexDirection: 'row', alignItems: 'flex-start', gap: 11, padding: 14, borderRadius: tokens.radius.medium, backgroundColor: tokens.color.navy[50] },
  escrowCopy: { flex: 1, gap: 3 },
  escrowTitle: { color: tokens.color.neutral[900], fontFamily: fontFamily.medium, fontSize: 16, lineHeight: 22 },
  escrowBody: { color: tokens.color.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 19 },
  hotelCard: { minHeight: 86, flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 16, padding: 12, borderRadius: tokens.radius.medium, backgroundColor: tokens.color.neutral[0] },
  hotelImage: { width: 60, height: 60, borderRadius: 8 },
  hotelCopy: { flex: 1, gap: 1 },
  hotelName: { color: tokens.color.neutral[900], fontFamily: fontFamily.medium, fontSize: 17, lineHeight: 23 },
  hotelMeta: { color: tokens.color.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  sectionTitle: { marginTop: 22, marginBottom: 12, color: tokens.color.neutral[900], fontFamily: fontFamily.semibold, fontSize: 20, lineHeight: 27, letterSpacing: -0.2 },
  detailsCard: { gap: 1, padding: 12, borderRadius: tokens.radius.medium, backgroundColor: tokens.color.neutral[0] },
  directionsButton: { marginTop: 22, borderRadius: tokens.radius.small, borderColor: tokens.color.neutral[200] },
  buttonContent: { height: 52 },
  buttonLabel: { fontFamily: fontFamily.medium, fontSize: 17, lineHeight: 23 },
  cancelLabel: { marginTop: 20, fontFamily: fontFamily.medium, fontSize: 16, lineHeight: 22 },
});
