import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Animated, Pressable, ScrollView, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { parseCalendarDate, getNightCount } from '@/features/date-picker/date-utils';
import { SearchSkeletonCard } from '@/features/searching/components/search-skeleton-card';
import { useStaySearchStore } from '@/store/stay-search-store';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

export function SearchingScreen() {
  const tc = useColors();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const destination = useStaySearchStore((state) => state.destination);
  const checkInValue = useStaySearchStore((state) => state.checkIn);
  const checkOutValue = useStaySearchStore((state) => state.checkOut);
  const adults = useStaySearchStore((state) => state.adults);
  const checkIn = parseCalendarDate(checkInValue);
  const checkOut = parseCalendarDate(checkOutValue);
  const nights = getNightCount(checkIn, checkOut);
  const [opacity] = useState(() => new Animated.Value(0.65));

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.5, duration: 700, useNativeDriver: true }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  useEffect(() => {
    const redirectTimer = setTimeout(() => router.replace('/search-results'), 1500);
    return () => clearTimeout(redirectTimer);
  }, []);

  return (
    <View style={styles.screen}>
      <StatusBar style={tc.dark ? "light" : "dark"} />
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable accessibilityLabel="Go back" accessibilityRole="button" hitSlop={12} onPress={() => router.back()} style={styles.backButton}>
          <Icon source="arrow-left" size={24} color={tc.fg.neutral[600]} />
        </Pressable>
        <View style={styles.headerCopy}>
          <Text numberOfLines={1} style={styles.destination}>{destination}</Text>
          <Text numberOfLines={1} style={styles.details}>
            {formatDateRange(checkIn, checkOut)} · {nights} {nights === 1 ? 'night' : 'nights'} · {adults} {adults === 1 ? 'adult' : 'adults'}
          </Text>
        </View>
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} bounces={false}>
        <Text style={styles.searchingText}>Searching stays in {destination}...</Text>
        <View style={styles.results}>
          {Array.from({ length: 4 }, (_, index) => <SearchSkeletonCard key={index} opacity={opacity} />)}
        </View>
      </ScrollView>
    </View>
  );
}

function formatDateRange(checkIn: ReturnType<typeof parseCalendarDate>, checkOut: ReturnType<typeof parseCalendarDate>) {
  const start = `${shortMonths[checkIn.month]} ${checkIn.day}`;
  const end = checkIn.month === checkOut.month
    ? String(checkOut.day)
    : `${shortMonths[checkOut.month]} ${checkOut.day}`;
  return `${start} – ${end}`;
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, backgroundColor: tc.bg.neutral[50] },
  header: {
    width: '100%',
    maxWidth: 390,
    minHeight: 105,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: tc.bg.neutral[200],
    backgroundColor: tc.bg.neutral[0],
  },
  backButton: { width: 24, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerCopy: { flex: 1, gap: 1 },
  destination: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 16,
    lineHeight: 22,
  },
  details: {
    color: tc.fg.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 18,
  },
  content: { width: '100%', maxWidth: 390, alignSelf: 'center', padding: 16 },
  searchingText: {
    marginBottom: 12,
    color: tc.fg.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 21,
  },
  results: { gap: 12 },
}));
