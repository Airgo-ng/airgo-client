import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { CalendarDate, getNightCount, parseCalendarDate } from '@/features/date-picker/date-utils';
import { BottomNavigation } from '@/features/home/components/bottom-navigation';
import { ResultSort, StayType } from '@/features/search-results/components/filter-pills';
import { NoResults } from '@/features/search-results/components/no-results';
import {
  ResultPropertyCard,
  SearchResultProperty,
} from '@/features/search-results/components/result-property-card';
import { ResultsHeader } from '@/features/search-results/components/results-header';
import { TypeFilterSheet } from '@/features/search-results/components/type-filter-sheet';
import { useStaySearchStore } from '@/store/stay-search-store';
import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

const properties: SearchResultProperty[] = [
  {
    id: 'ogb-hotel',
    type: 'Hotel',
    name: 'OGB Hotel',
    location: 'St John Street · Garki',
    amenities: 'WiFi · Pool · Generator',
    price: 153_000,
    image: require('@/assets/images/serene-suites.jpg'),
    refundable: true,
  },
  {
    id: 'growth-residences',
    type: 'Apartment',
    name: 'Growth Residences',
    location: 'Gana Street · Maitama',
    amenities: 'Kitchen · WiFi · Parking',
    price: 90_000,
    image: require('@/assets/images/residences.jpg'),
    refundable: false,
  },
  {
    id: 'zango-court',
    type: 'Shortlet',
    name: 'Zango Court',
    location: 'Wuse 2 · Abuja',
    amenities: 'Kitchen · Generator · WiFi',
    price: 72_000,
    image: require('@/assets/images/destination-abuja.png'),
    refundable: true,
  },
  {
    id: 'serenity-suites',
    type: 'Lodging',
    name: 'Serenity Suites',
    location: 'Adetokunbo Ademola Street · Wuse',
    amenities: 'WiFi · Breakfast · Parking',
    price: 110_000,
    image: require('@/assets/images/destination-ikeja.png'),
    refundable: false,
  },
];

const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

export function SearchResultsScreen() {
  const destination = useStaySearchStore((state) => state.destination);
  const checkIn = parseCalendarDate(useStaySearchStore((state) => state.checkIn));
  const checkOut = parseCalendarDate(useStaySearchStore((state) => state.checkOut));
  const adults = useStaySearchStore((state) => state.adults);
  const nights = getNightCount(checkIn, checkOut);
  const [sort, setSort] = useState<ResultSort>('Recommended');
  const [stayType, setStayType] = useState<StayType | null>(null);
  const [refundable, setRefundable] = useState(false);
  const [typeSheetVisible, setTypeSheetVisible] = useState(false);
  const visibleProperties = getVisibleProperties(sort, stayType, refundable);
  const details = `${formatDateRange(checkIn, checkOut)} · ${nights} ${nights === 1 ? 'night' : 'nights'} · ${adults} ${adults === 1 ? 'adult' : 'adults'}`;

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <ResultsHeader
        destination={destination}
        details={details}
        sort={sort}
        stayType={stayType}
        refundable={refundable}
        onBack={() => router.back()}
        onChangeSort={setSort}
        onClearType={() => setStayType(null)}
        onEdit={() => router.back()}
        onOpenType={() => setTypeSheetVisible(true)}
        onToggleRefundable={() => setRefundable((value) => !value)}
      />
      {visibleProperties.length > 0 ? (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} bounces={false}>
          <Text style={styles.count}>24 stays</Text>
          <View style={styles.results}>
            {visibleProperties.map((property) => (
              <ResultPropertyCard
                key={property.id}
                {...property}
                nights={nights}
                onPress={() => router.push('/hotel-details')}
              />
            ))}
          </View>
        </ScrollView>
      ) : (
        <NoResults destination={destination} onClear={() => clearFilters(setSort, setStayType, setRefundable)} />
      )}
      <BottomNavigation />
      {typeSheetVisible ? (
        <TypeFilterSheet
          selected={stayType}
          onClose={() => setTypeSheetVisible(false)}
          onApply={(type) => {
            setStayType(type);
            setTypeSheetVisible(false);
          }}
        />
      ) : null}
    </View>
  );
}

function getVisibleProperties(sort: ResultSort, stayType: StayType | null, refundable: boolean) {
  const typeMap: Record<StayType, string> = {
    Hotels: 'Hotel',
    Apartments: 'Apartment',
    Shortlets: 'Shortlet',
  };
  const filtered = properties.filter((property) => {
    const matchesType = !stayType || property.type === typeMap[stayType];
    const matchesRefundability = !refundable || property.refundable;
    return matchesType && matchesRefundability;
  });

  if (sort === 'Price') return [...filtered].sort((a, b) => a.price - b.price);
  return filtered;
}

function clearFilters(
  setSort: (sort: ResultSort) => void,
  setStayType: (type: StayType | null) => void,
  setRefundable: (refundable: boolean) => void,
) {
  setSort('Recommended');
  setStayType(null);
  setRefundable(false);
}

function formatDateRange(start: CalendarDate, end: CalendarDate) {
  const first = `${shortMonths[start.month]} ${start.day}`;
  const last = start.month === end.month ? String(end.day) : `${shortMonths[end.month]} ${end.day}`;
  return `${first} – ${last}`;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.neutral[50] },
  scroll: { flex: 1 },
  content: {
    width: '100%',
    maxWidth: 390,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
  },
  count: {
    marginBottom: 8,
    color: tokens.color.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 21,
  },
  results: { gap: 11 },
});
