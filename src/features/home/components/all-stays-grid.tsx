import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { PropertyCard } from '@/features/home/components/property-card';
import { imageSource, money, staysApi } from '@/features/stays/stays-api';
import { useBookingStore } from '@/store/booking-store';
import { useStaySearchStore } from '@/store/stay-search-store';
import { isRefundableForDates } from '@/features/stays/refund-policy';

import { makeStyles, useColors } from '@/theme/use-colors';

/** 2 columns × 6 rows per page. */
const PAGE_SIZE = 12;

/** Every listed stay, a page at a time, with back / next arrows. */
export function AllStaysGrid({ nights }: { nights: number }) {
  const styles = useStyles();
  const tc = useColors();
  const checkIn = useStaySearchStore((state) => state.checkIn);
  const checkOut = useStaySearchStore((state) => state.checkOut);
  const rooms = useStaySearchStore((state) => state.rooms);
  const selectStay = useBookingStore((state) => state.selectStay);
  const [page, setPage] = useState(0);
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['all-stays', checkIn, checkOut, rooms],
    queryFn: () => staysApi.search({ destination: '', checkIn, checkOut, rooms }),
  });
  const stays = data?.stays ?? [];
  const pageCount = Math.max(1, Math.ceil(stays.length / PAGE_SIZE));
  useEffect(() => { if (page > pageCount - 1) setPage(0); }, [page, pageCount]);
  const visible = stays.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  return (
    <View style={styles.section}>
      <Text style={styles.title}>All stays</Text>
      {isLoading ? <ActivityIndicator color={tc.fg.navy[700]} /> : null}
      {error ? (
        <Pressable onPress={() => void refetch()}>
          <Text style={styles.empty}>Couldn't load stays. Tap to try again.</Text>
        </Pressable>
      ) : null}
      {!isLoading && !error && stays.length === 0 ? <Text style={styles.empty}>No stays are available yet.</Text> : null}
      <View style={styles.grid}>
        {visible.map((stay) => (
          <PropertyCard
            key={`${stay.id}-${stay.roomId}`}
            name={stay.name}
            location={stay.location}
            image={imageSource(stay.image)}
            price={money(stay.pricePerNight * nights)}
            priceCaption={`total for ${nights} ${nights === 1 ? 'night' : 'nights'}`}
            refundable={isRefundableForDates(stay.refundable, checkIn)}
            // Two equal columns on every screen width (a fixed 173pt card only fit one per row on narrow phones).
            style={styles.card}
            onPress={() => {
              selectStay(stay.id, stay.roomId);
              router.push({ pathname: '/hotel-details', params: { hotelId: stay.id } });
            }}
          />
        ))}
      </View>
      {stays.length > PAGE_SIZE ? (
        <View style={styles.pager}>
          <PagerButton icon="chevron-left" label="Previous page" disabled={page === 0} onPress={() => setPage(page - 1)} />
          <Text style={styles.pageText}>Page {page + 1} of {pageCount}</Text>
          <PagerButton icon="chevron-right" label="Next page" disabled={page >= pageCount - 1} onPress={() => setPage(page + 1)} />
        </View>
      ) : null}
    </View>
  );
}

function PagerButton({ icon, label, disabled, onPress }: { icon: string; label: string; disabled: boolean; onPress: () => void }) {
  const styles = useStyles();
  const tc = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={[styles.arrow, disabled && styles.arrowDisabled]}
    >
      <Icon source={icon} size={24} color={tc.fg.navy[700]} />
    </Pressable>
  );
}

const useStyles = makeStyles((tc) => ({
  section: { paddingTop: 8, gap: 16 },
  title: { color: tc.fg.neutral[900], fontFamily: 'Inter_600SemiBold', fontSize: 19, lineHeight: 33, letterSpacing: -0.55 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  card: { width: '48.5%' },
  empty: { color: tc.fg.neutral[600], fontFamily: 'Inter_400Regular', fontSize: 14 },
  pager: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16 },
  arrow: {
    width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: tc.bg.neutral[200], backgroundColor: tc.bg.neutral[0],
  },
  arrowDisabled: { opacity: 0.35 },
  pageText: { color: tc.fg.neutral[600], fontFamily: 'Inter_500Medium', fontSize: 14 },
}));
