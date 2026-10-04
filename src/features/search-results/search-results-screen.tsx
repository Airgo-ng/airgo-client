import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ScrollView, View } from 'react-native';
import { Text } from 'react-native-paper';

import { CalendarDate, getNightCount, parseCalendarDate } from '@/features/date-picker/date-utils';
import { BottomNavigation } from '@/features/home/components/bottom-navigation';
import { ResultSort, StayType } from '@/features/search-results/components/filter-pills';
import { NoResults } from '@/features/search-results/components/no-results';
import { ResultPropertyCard } from '@/features/search-results/components/result-property-card';
import { ResultsHeader } from '@/features/search-results/components/results-header';
import { TypeFilterSheet } from '@/features/search-results/components/type-filter-sheet';
import { useStaySearchStore } from '@/store/stay-search-store';
import { isRefundableForDates } from '@/features/stays/refund-policy';
import { useBookingStore } from '@/store/booking-store';
import { imageSource, staysApi } from '@/features/stays/stays-api';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

export function SearchResultsScreen() {
  const styles = useStyles();
  const tc = useColors();
  const selectStay = useBookingStore((state) => state.selectStay);
  const destination = useStaySearchStore((state) => state.destination);
  const checkInValue = useStaySearchStore((state) => state.checkIn);
  const checkOutValue = useStaySearchStore((state) => state.checkOut);
  const rooms = useStaySearchStore((state) => state.rooms);
  const checkIn = parseCalendarDate(checkInValue);
  const checkOut = parseCalendarDate(checkOutValue);
  const adults = useStaySearchStore((state) => state.adults);
  const nights = getNightCount(checkIn, checkOut);
  const [sort, setSort] = useState<ResultSort>('Recommended');
  const [stayType, setStayType] = useState<StayType | null>(null);
  const [refundable, setRefundable] = useState(false);
  const [typeSheetVisible, setTypeSheetVisible] = useState(false);
  const { data, isLoading, error } = useQuery({
    queryKey: ['stays-search', destination, checkInValue, checkOutValue, rooms, stayType, refundable, sort],
    queryFn: () => staysApi.search({ destination, checkIn: checkInValue, checkOut: checkOutValue,
      rooms, type: stayType, refundable, sort: sort === 'Price' ? 'price' : 'recommended' }),
  });
  const visibleProperties = data?.stays || [];
  const details = `${formatDateRange(checkIn, checkOut)} · ${nights} ${nights === 1 ? 'night' : 'nights'} · ${adults} ${adults === 1 ? 'adult' : 'adults'}`;

  return (
    <View style={styles.screen}>
      <StatusBar style={tc.dark ? "light" : "dark"} />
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
      {isLoading ? <Text style={styles.count}>Searching available stays...</Text> : null}
      {error ? <Text style={styles.count}>Could not load stays. {error.message}</Text> : null}
      {!isLoading && !error && visibleProperties.length > 0 ? (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} bounces={false}>
          <Text style={styles.count}>{data?.count} stays</Text>
          <View style={styles.results}>
            {visibleProperties.map((property) => (
              <ResultPropertyCard
                key={property.id}
                id={property.id}
                type={property.type} name={property.name} location={property.location}
                amenities={property.amenities || ''} price={property.price}
                image={imageSource(property.image)} refundable={isRefundableForDates(property.refundable, checkInValue)}
                nights={nights}
                onPress={() => { selectStay(property.id, property.roomId);
                  router.push({ pathname: '/hotel-details', params: { hotelId: property.id } }); }}
              />
            ))}
          </View>
        </ScrollView>
      ) : !isLoading && !error ? (
        <NoResults destination={destination} onClear={() => clearFilters(setSort, setStayType, setRefundable)} />
      ) : null}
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

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, backgroundColor: tc.bg.neutral[50] },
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
    color: tc.fg.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 21,
  },
  results: { gap: 11 },
}));
