import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';

import { ActiveTripBanner } from '@/features/active/active-trip-banner';
import { AppHeader } from '@/features/home/components/app-header';
import { env } from '@/config/env';
import { BottomNavigation } from '@/features/home/components/bottom-navigation';
import { AllStaysGrid } from '@/features/home/components/all-stays-grid';
import { DestinationCard } from '@/features/home/components/destination-card';
import { PropertyCard } from '@/features/home/components/property-card';
import { ServiceSwitcher } from '@/features/home/components/service-switcher';
import { StaySearchCard } from '@/features/home/components/stay-search-card';
import { useStaySearchStore } from '@/store/stay-search-store';
import { isRefundableForDates } from '@/features/stays/refund-policy';
import { useBookingStore } from '@/store/booking-store';
import { imageSource, money, staysApi } from '@/features/stays/stays-api';
import { tokens } from '@/theme/tokens';

import { makeStyles } from '@/theme/use-colors';
import { WelcomeOfferBanner } from '@/features/promos/welcome-offer';

export function HomeScreen() {
  const styles = useStyles();
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ['home'], queryFn: staysApi.home });
  const selectStay = useBookingStore((state) => state.selectStay);
  const setDestination = useStaySearchStore((state) => state.setDestination);
  const destination = useStaySearchStore((state) => state.destination);
  const checkIn = useStaySearchStore((state) => state.checkIn);
  const checkOut = useStaySearchStore((state) => state.checkOut);
  const rooms = useStaySearchStore((state) => state.rooms);
  const adults = useStaySearchStore((state) => state.adults);
  const children = useStaySearchStore((state) => state.children);
  const dateLabel = `${formatShortDate(checkIn)} to ${formatShortDate(checkOut)}`;
  const guestsLabel = formatGuests(rooms, adults, children);
  const nights = nightsBetween(checkIn, checkOut);
  const canSearch = Boolean(destination && checkIn && checkOut && rooms > 0 && adults > 0);

  return (
    <SafeAreaView edges={['left', 'right']} style={styles.screen}>
      <StatusBar style="light" />
      <AppHeader subtitle="Stay payments are held in escrow until check-in" />
      <ServiceSwitcher />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}>
        <View style={styles.content}>
          <ActiveTripBanner />
          <WelcomeOfferBanner />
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
          {isLoading ? <Text>Loading stays...</Text> : null}
          {error ? <View style={styles.feedMessage}>
            <Text>Could not load stays. Check your connection and try again.</Text>
            {__DEV__ ? <Text variant="bodySmall">Backend: {env.apiUrl}</Text> : null}
            <Button mode="outlined" onPress={() => void refetch()}>Retry</Button>
          </View> : null}
          <View style={styles.featured}>
            <Text style={styles.sectionTitle}>Featured stays</Text>
            {data?.featuredStays.length === 0 ? <Text>No stays are available yet.</Text> : null}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.cards}
              decelerationRate="fast">
              {data?.featuredStays.map((property) => <PropertyCard key={property.id}
                name={property.name} location={property.location} image={imageSource(property.image)}
                price={money(property.pricePerNight * nights)}
                priceCaption={`total for ${nights} ${nights === 1 ? 'night' : 'nights'}`} refundable={isRefundableForDates(property.refundable, checkIn)}
                onPress={() => { selectStay(property.id, property.roomId); router.push({ pathname: '/hotel-details', params: { hotelId: property.id } }); }} />)}
            </ScrollView>
          </View>
          <AllStaysGrid nights={nights} />
          <View style={styles.destinations}>
            <Text style={styles.sectionTitle}>Popular destinations</Text>
            {data?.popularDestinations.length === 0 ? <Text>No destinations are available yet.</Text> : null}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.cards}
              decelerationRate="fast">
              {data?.popularDestinations.map((destination) => (
                <DestinationCard key={destination.name} name={destination.name}
                  image={imageSource(destination.image)} price={money(destination.fromPricePerNight)}
                  onPress={() => { setDestination(destination.name); router.push('/searching'); }} />
              ))}
            </ScrollView>
          </View>
        </View>
      </ScrollView>
      <BottomNavigation />
    </SafeAreaView>
  );
}

function nightsBetween(checkIn: string, checkOut: string) {
  const diff = Math.round((Date.parse(checkOut) - Date.parse(checkIn)) / 86_400_000);
  return Number.isFinite(diff) && diff > 0 ? diff : 1;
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

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, backgroundColor: tc.bg.neutral[50] },
  scroll: { flex: 1 },
  scrollContent: { alignItems: 'center' },
  content: {
    width: '100%', maxWidth: tokens.contentWidth, paddingTop: 12, paddingHorizontal: 16, paddingBottom: 16, gap: 16,
  },
  featured: { paddingTop: 16, paddingBottom: 4, gap: 16 },
  destinations: { paddingTop: 8, paddingBottom: 16, gap: 16 },
  sectionTitle: {
    color: tc.fg.neutral[900], fontFamily: 'Inter_600SemiBold', fontSize: 19,
    lineHeight: 33, letterSpacing: -0.55,
  },
  cards: { gap: 12, paddingRight: 24 },
  feedMessage: { gap: 8, padding: 12, borderRadius: tokens.radius.medium,
    backgroundColor: tc.bg.neutral[0] },
}));
