import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Text } from 'react-native-paper';

import { BottomNavigation } from '@/features/home/components/bottom-navigation';
import { bookingAmount, money, staysApi } from '@/features/stays/stays-api';
import { useBookingStore } from '@/store/booking-store';
import { tokens } from '@/theme/tokens';

export function ActivityScreen() {
  const bookingId = useBookingStore((state) => state.bookingId);
  const { data: booking, isLoading, error } = useQuery({ queryKey: ['booking', bookingId],
    queryFn: () => staysApi.booking(bookingId), enabled: !!bookingId });

  return <View style={styles.screen}>
    <ScrollView contentContainerStyle={styles.content}>
      <Text variant="headlineMedium">Activity</Text>
      {!bookingId ? <Text>Your bookings on this device will appear here.</Text> : null}
      {isLoading ? <Text>Loading your booking...</Text> : null}
      {error ? <Text>Could not load booking. {error.message}</Text> : null}
      {booking ? <View style={styles.card}>
        <Text variant="titleMedium">{booking.itemName}</Text>
        <Text>{booking.status}</Text>
        <Text>{booking.checkIn.slice(0, 10)} – {booking.checkOut.slice(0, 10)}</Text>
        <Text>{money(bookingAmount(booking.totalPrice))}</Text>
        <Button onPress={() => router.push({ pathname: '/booking-details', params: { bookingId } })}>View booking</Button>
      </View> : null}
    </ScrollView>
    <BottomNavigation />
  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.neutral[50] },
  content: { flexGrow: 1, padding: 20, gap: 16 },
  card: { padding: 16, gap: 8, borderRadius: tokens.radius.medium, backgroundColor: tokens.color.neutral[0] },
});
