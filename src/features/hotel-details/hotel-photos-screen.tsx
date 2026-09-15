import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import { IconButton, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { imageSource, staysApi } from '@/features/stays/stays-api';
import { useBookingStore } from '@/store/booking-store';
import { useStaySearchStore } from '@/store/stay-search-store';
import { tokens } from '@/theme/tokens';

export function HotelPhotosScreen() {
  const { hotelId: hotelParam } = useLocalSearchParams<{ hotelId?: string }>();
  const storedHotelId = useBookingStore((state) => state.hotelId);
  const hotelId = hotelParam || storedHotelId;
  const checkIn = useStaySearchStore((state) => state.checkIn);
  const checkOut = useStaySearchStore((state) => state.checkOut);
  const rooms = useStaySearchStore((state) => state.rooms);
  const insets = useSafeAreaInsets();
  const { data: hotel, isLoading, error } = useQuery({
    queryKey: ['hotel', hotelId, checkIn, checkOut, rooms],
    queryFn: () => staysApi.hotel(hotelId, checkIn, checkOut, rooms), enabled: !!hotelId,
  });

  return <View style={styles.screen}>
    <StatusBar style="dark" />
    <View style={[styles.header, { paddingTop: insets.top }]}>
      <IconButton icon="arrow-left" onPress={() => router.back()} accessibilityLabel="Go back" />
      <Text variant="titleLarge">{hotel?.name || 'Photos'}</Text>
    </View>
    <ScrollView contentContainerStyle={styles.content}>
      {isLoading ? <Text>Loading photos...</Text> : null}
      {error ? <Text>Could not load photos. {error.message}</Text> : null}
      {hotel?.photos.map((photo, index) =>
        <Image key={`${photo}-${index}`} source={imageSource(photo)} style={styles.photo} resizeMode="cover" />)}
      {hotel && hotel.photos.length === 0 ? <Text>No photos are available for this stay.</Text> : null}
    </ScrollView>
  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.neutral[50] },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: tokens.color.neutral[0] },
  content: { padding: 16, gap: 12 },
  photo: { width: '100%', height: 250, borderRadius: tokens.radius.medium },
});
