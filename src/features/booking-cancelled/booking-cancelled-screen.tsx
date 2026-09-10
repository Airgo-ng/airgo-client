import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { Button, Icon, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { InfoRow } from '@/features/booking-details/components/info-row';
import { BOOKING_REFERENCE, formatMoney, getBookingAmounts } from '@/features/booking-details/booking-summary';
import { hotelRooms } from '@/features/hotel-details/hotel-data';
import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

export function BookingCancelledScreen() {
  const insets = useSafeAreaInsets();
  const { roomId } = useLocalSearchParams<{ roomId?: string }>();
  const selectedRoom = hotelRooms.find((room) => room.id === roomId) ?? hotelRooms[0];
  const { refund } = getBookingAmounts(selectedRoom.price);

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <View style={[styles.content, { paddingTop: insets.top + 43 }]}>
        <View style={styles.successCircle}>
          <Icon source="check-circle-outline" size={22} color="#168E61" />
        </View>
        <Text style={styles.title}>Booking cancelled</Text>
        <Text style={styles.subtitle}>{formatMoney(refund)} is on its way back to your bank. You{`\n`}will get a message when it lands.</Text>

        <View style={styles.detailsCard}>
          <InfoRow label="Reference" value={BOOKING_REFERENCE} />
          <InfoRow label="Refund amount" value={formatMoney(refund)} />
          <InfoRow label="Expected by" value="Fri, Sep 11" />
        </View>

        <Button mode="contained" buttonColor={tokens.color.amber[400]} textColor={tokens.color.neutral[900]} style={styles.primaryButton} contentStyle={styles.buttonContent} labelStyle={styles.buttonLabel} onPress={() => router.replace('/')}>Find another stay</Button>
        <Button mode="text" textColor={tokens.color.navy[700]} labelStyle={styles.backLabel} onPress={() => router.replace('/')}>Back to Activity</Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', backgroundColor: tokens.color.neutral[50] },
  content: { width: '100%', maxWidth: 390, alignItems: 'center', paddingHorizontal: 16 },
  successCircle: { width: 72, height: 72, alignItems: 'center', justifyContent: 'center', borderRadius: 36, backgroundColor: '#E4F4EC' },
  title: { marginTop: 20, color: tokens.color.neutral[900], fontFamily: fontFamily.semibold, fontSize: 28, lineHeight: 36, letterSpacing: -0.5 },
  subtitle: { marginTop: 16, textAlign: 'center', color: tokens.color.neutral[600], fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 22 },
  detailsCard: { width: '100%', gap: 1, marginTop: 28, padding: 12, borderRadius: tokens.radius.medium, backgroundColor: tokens.color.neutral[0] },
  primaryButton: { width: '100%', marginTop: 26, borderRadius: tokens.radius.small },
  buttonContent: { height: 52 },
  buttonLabel: { fontFamily: fontFamily.medium, fontSize: 17, lineHeight: 23 },
  backLabel: { marginTop: 16, fontFamily: fontFamily.medium, fontSize: 17, lineHeight: 23 },
});
