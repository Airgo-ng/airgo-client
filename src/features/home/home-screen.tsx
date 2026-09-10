import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppHeader } from '@/features/home/components/app-header';
import { BottomNavigation } from '@/features/home/components/bottom-navigation';
import { DestinationCard } from '@/features/home/components/destination-card';
import { PropertyCard } from '@/features/home/components/property-card';
import { ServiceSwitcher } from '@/features/home/components/service-switcher';
import { StaySearchCard } from '@/features/home/components/stay-search-card';
import { useStaySearchStore } from '@/store/stay-search-store';
import { tokens } from '@/theme/tokens';

const properties = [
  {
    name: 'The Residences',
    location: 'Victoria Island, Lagos',
    price: '₦300,000',
    nights: '3 nights',
    image: require('@/assets/images/residences.jpg'),
  },
  {
    name: 'Serene Suites',
    location: 'Aguga, Abakaliki',
    price: '₦150,000',
    nights: '3 nights',
    image: require('@/assets/images/serene-suites.jpg'),
  },
] as const;

const destinations = [
  { name: 'Abuja', price: '₦45,000', image: require('@/assets/images/destination-abuja.png') },
  { name: 'Ikeja, Lagos', price: '₦38,000', image: require('@/assets/images/destination-ikeja.png') },
  { name: 'Abakaliki', price: '₦29,000', image: require('@/assets/images/destination-abakaliki.png') },
] as const;

export function HomeScreen() {
  const destination = useStaySearchStore((state) => state.destination);
  const checkIn = useStaySearchStore((state) => state.checkIn);
  const checkOut = useStaySearchStore((state) => state.checkOut);
  const rooms = useStaySearchStore((state) => state.rooms);
  const adults = useStaySearchStore((state) => state.adults);
  const children = useStaySearchStore((state) => state.children);
  const dateLabel = `${formatShortDate(checkIn)} to ${formatShortDate(checkOut)}`;
  const guestsLabel = formatGuests(rooms, adults, children);
  const canSearch = Boolean(destination && checkIn && checkOut && rooms > 0 && adults > 0);

  return (
    <SafeAreaView edges={['left', 'right']} style={styles.screen}>
      <StatusBar style="light" />
      <AppHeader />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}>
        <View style={styles.content}>
          <ServiceSwitcher />
          <StaySearchCard
            canSearch={canSearch}
            dateLabel={dateLabel}
            destinationLabel={destination}
            guestsLabel={guestsLabel}
            onDatePress={() => router.push('/date-picker')}
            onDestinationPress={() => router.push('/destination-search')}
            onGuestsPress={() => router.push('/guests')}
            onSearchPress={() => router.push('/searching')}
          />
          <View style={styles.featured}>
            <Text style={styles.sectionTitle}>Featured stays</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.cards}
              decelerationRate="fast">
              {properties.map((property) => <PropertyCard key={property.name} {...property} />)}
            </ScrollView>
          </View>
          <View style={styles.destinations}>
            <Text style={styles.sectionTitle}>Popular destinations</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.cards}
              decelerationRate="fast">
              {destinations.map((destination) => (
                <DestinationCard key={destination.name} {...destination} />
              ))}
            </ScrollView>
          </View>
        </View>
      </ScrollView>
      <BottomNavigation />
    </SafeAreaView>
  );
}

function formatShortDate(dateValue: string) {
  const [, month, day] = dateValue.split('-').map(Number);
  const monthName = new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' }).format(
    new Date(Date.UTC(2026, month - 1, 1)),
  );

  return `${monthName} ${day}`;
}

function formatGuests(rooms: number, adults: number, children: number) {
  const parts = [
    `${rooms} ${rooms === 1 ? 'room' : 'rooms'}`,
    `${adults} ${adults === 1 ? 'adult' : 'adults'}`,
  ];

  if (children > 0) parts.push(`${children} ${children === 1 ? 'child' : 'children'}`);
  return parts.join(', ');
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.neutral[50] },
  scroll: { flex: 1 },
  scrollContent: { alignItems: 'center' },
  content: {
    width: '100%', maxWidth: 390, paddingTop: 16, paddingHorizontal: 16, paddingBottom: 16, gap: 16,
  },
  featured: { height: 339, paddingVertical: 16, gap: 16 },
  destinations: { paddingVertical: 16, gap: 16 },
  sectionTitle: {
    color: tokens.color.neutral[900], fontFamily: 'Inter_600SemiBold', fontSize: 19,
    lineHeight: 33, letterSpacing: -0.55,
  },
  cards: { gap: 12, paddingRight: 24 },
});
