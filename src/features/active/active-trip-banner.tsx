import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { activeTripApi } from '@/features/active/active-trip-api';
import { useAuthStore } from '@/store/auth-store';
import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

const STATUS_TEXT: Record<string, string> = {
  'Pending Partner': 'waiting for their answer to your price',
  'Pending Client': 'they sent you a new price',
};

/** "You have an open delivery — View" so a customer can always get back to an offer or trip in progress. */
export function ActiveTripBanner({ kind }: { kind: 'ride' | 'delivery' }) {
  const signedIn = useAuthStore((state) => Boolean(state.token));
  const { data } = useQuery({
    queryKey: ['active-trip'],
    queryFn: activeTripApi.get,
    enabled: signedIn,
    refetchInterval: 20_000,
  });
  const booking = data?.booking?.requestType === kind ? data.booking : null;
  const request = data?.request?.requestType === kind ? data.request : null;
  if (!booking && !request) return null;

  const noun = kind === 'delivery' ? 'delivery' : 'ride';
  const detail = booking
    ? STATUS_TEXT[String(booking.offerStatus)] || `${booking.driverName || (kind === 'delivery' ? 'your rider' : 'your driver')} is on it`
    : `${request?.driverOffers?.length ?? 0} bid${request?.driverOffers?.length === 1 ? '' : 's'} so far`;

  return (
    <Pressable accessibilityRole="link" onPress={() => router.push('/active-ride')} style={({ pressed }) => [styles.banner, pressed && styles.pressed]}>
      <Icon source={kind === 'delivery' ? 'package-variant' : 'car'} size={22} color={tokens.color.navy[700]} />
      <View style={styles.copy}>
        <Text style={styles.title}>You have an open {noun}</Text>
        <Text numberOfLines={1} style={styles.detail}>{detail}</Text>
      </View>
      <Text style={styles.link}>View</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12,
    borderRadius: tokens.radius.medium, backgroundColor: tokens.color.navy[50], borderWidth: 1, borderColor: tokens.color.navy[100],
  },
  pressed: { opacity: 0.8 },
  copy: { flex: 1 },
  title: { color: tokens.color.neutral[900], fontFamily: fontFamily.medium, fontSize: 15 },
  detail: { color: tokens.color.neutral[600], fontFamily: fontFamily.regular, fontSize: 13 },
  link: { color: tokens.color.navy[700], fontFamily: fontFamily.semibold, fontSize: 15 },
});
