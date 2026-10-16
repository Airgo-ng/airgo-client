import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { activeTripApi } from '@/features/active/active-trip-api';
import { openCarHire } from '@/features/car-hire/resume';
import { useAuthStore } from '@/store/auth-store';
import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

function bookingProgress(booking: { status?: string; driverName?: string; driverArrivedAt?: string }, type: 'ride' | 'delivery') {
  const who = booking.driverName || (type === 'delivery' ? 'Your rider' : 'Your driver');
  if (booking.status === 'Trip Started' || booking.status === 'Trip End Pending') {
    return type === 'delivery' ? `${who} has your package` : 'On your trip';
  }
  if (booking.driverArrivedAt) return `${who} has arrived`;
  return `${who} is on the way`;
}

const STATUS_TEXT: Record<string, string> = {
  'Pending Partner': 'waiting for their answer to your price',
  'Pending Client': 'they sent you a new price',
};

const HIRE_TEXT: Record<string, string> = {
  'Pending Partner': 'Waiting for the owner\'s price',
  'Pending Client': 'The owner sent you a price',
  Accepted: 'Price agreed: pay to confirm',
};

/**
 * "You have an open delivery — View" so a customer can always get back to an offer or trip in progress.
 * Without `kind` it shows whichever ride, delivery or car-hire request is open (home and Activity screens).
 */
export function ActiveTripBanner({ kind, style }: { kind?: 'ride' | 'delivery' | 'car-hire'; style?: StyleProp<ViewStyle> }) {
  const signedIn = useAuthStore((state) => Boolean(state.token));
  const { data } = useQuery({
    queryKey: ['active-trip'],
    queryFn: activeTripApi.get,
    enabled: signedIn,
    refetchInterval: 20_000,
  });
  const matches = (type?: string) => !kind || type === kind;
  const booking = data?.booking && matches(data.booking.requestType) ? data.booking : null;
  const request = !booking && data?.request && matches(data.request.requestType) ? data.request : null;
  const hire = !booking && !request && data?.carHire && matches('car-hire') ? data.carHire : null;
  if (hire) {
    return (
      <Pressable accessibilityRole="link" onPress={() => void openCarHire(hire)} style={({ pressed }) => [styles.banner, style, pressed && styles.pressed]}>
        <Icon source="car-outline" size={22} color={tokens.color.navy[700]} />
        <View style={styles.copy}>
          <Text style={styles.title} numberOfLines={1}>Your car hire request · {hire.itemName}</Text>
          <Text numberOfLines={1} style={styles.detail}>{HIRE_TEXT[String(hire.offerStatus)] || 'In progress'}</Text>
        </View>
        <Text style={styles.link}>View</Text>
      </Pressable>
    );
  }
  if (!booking && !request) return null;

  const type = (booking ?? request)?.requestType === 'delivery' ? 'delivery' : 'ride';
  const noun = type;
  const detail = booking
    ? STATUS_TEXT[String(booking.offerStatus)] || bookingProgress(booking, type)
    : `${request?.driverOffers?.length ?? 0} bid${request?.driverOffers?.length === 1 ? '' : 's'} so far`;

  return (
    <Pressable accessibilityRole="link" onPress={() => router.push('/active-ride')} style={({ pressed }) => [styles.banner, style, pressed && styles.pressed]}>
      <Icon source={type === 'delivery' ? 'package-variant' : 'car'} size={22} color={tokens.color.navy[700]} />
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
