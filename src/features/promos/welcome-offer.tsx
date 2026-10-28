import { useQuery } from '@tanstack/react-query';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { api } from '@/lib/api-client';
import { getDeviceId } from '@/lib/device-id';
import { useAuthStore } from '@/store/auth-store';
import { useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

/** The Airgo welcome offer on a ride or delivery booking (set by the server). */
export type BookingWelcomeOffer = {
  percent: number;
  maxDiscount: number;
  tripNumber: number;
  status: 'reserved' | 'held' | 'credited' | 'withheld' | 'released';
  discount: number;
  customerPays: number;
};

export type WelcomeOfferStatus = {
  eligible: boolean;
  reason?: string;
  percent: number;
  maxDiscount: number;
  maxTrips: number;
  tripsUsed: number;
  tripsLeft: number;
  expiresAt: string | null;
};

const money = (value: number) => `₦${Math.round(value).toLocaleString('en-NG')}`;
const shortDate = (value: string | null) =>
  value ? new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '';

/** Whether the signed-in customer can use the welcome offer on their next ride or delivery. */
export function useWelcomeOffer() {
  const token = useAuthStore((state) => state.token);
  return useQuery({
    queryKey: ['welcome-offer', Boolean(token)],
    enabled: Boolean(token),
    staleTime: 60_000,
    queryFn: async () => {
      const deviceId = await getDeviceId();
      return api.get<WelcomeOfferStatus>(`promos/welcome/status?deviceId=${encodeURIComponent(deviceId)}`);
    },
  });
}

/** What the customer actually pays the driver, when the booking has the welcome offer. */
export function offerSplit(booking?: { totalPrice?: string; welcomeOffer?: BookingWelcomeOffer } | null) {
  const offer = booking?.welcomeOffer;
  if (!offer || offer.status === 'released' || !(offer.discount > 0)) return null;
  const fare = Number(String(booking?.totalPrice ?? '').replace(/[^0-9.]/g, '')) || 0;
  return { fare, discount: offer.discount, pay: offer.customerPays, percent: offer.percent };
}

/** What the customer would pay for a fare with the offer (before a driver is chosen). */
export function offerPrice(fare: number, offer: Pick<WelcomeOfferStatus, 'percent' | 'maxDiscount'>) {
  let discount = Math.round(fare * offer.percent / 100);
  if (offer.maxDiscount > 0) discount = Math.min(discount, offer.maxDiscount);
  return Math.max(0, fare - discount);
}

/** "10% off your first 3 rides and deliveries" card (shown only while the customer can use it). */
export function WelcomeOfferBanner({ style, compact = false }: { style?: StyleProp<ViewStyle>; compact?: boolean }) {
  const tc = useColors();
  const { data } = useWelcomeOffer();
  if (!data?.eligible) return null;
  const capNote = data.maxDiscount > 0 ? ` (up to ${money(data.maxDiscount)} per trip)` : '';
  const title = data.tripsUsed === 0
    ? `${data.percent}% off your first ${data.maxTrips} rides & deliveries`
    : `${data.percent}% off your next ${data.tripsLeft === 1 ? 'trip' : `${data.tripsLeft} trips`}`;
  return (
    <View style={[styles.banner, { backgroundColor: tc.bg.amber[50], borderColor: tc.bg.amber[200] }, style]}
      accessibilityRole="summary">
      <Icon source="tag-heart-outline" size={compact ? 20 : 24} color={tc.fg.amber[600]} />
      <View style={styles.copy}>
        <Text style={[styles.title, { color: tc.fg.neutral[900] }]}>{title}</Text>
        {compact ? null : (
          <Text style={[styles.body, { color: tc.fg.neutral[600] }]}>
            Applied automatically{capNote}. {data.tripsLeft} of {data.maxTrips} left · until {shortDate(data.expiresAt)}.
          </Text>
        )}
      </View>
    </View>
  );
}

/** Under a fare on a booking: "You pay ₦3,600 · 10% welcome offer, Airgo pays the driver ₦400". */
export function WelcomeOfferPayNote({ booking, style }: {
  booking?: { totalPrice?: string; welcomeOffer?: BookingWelcomeOffer } | null;
  style?: StyleProp<ViewStyle>;
}) {
  const tc = useColors();
  const split = offerSplit(booking);
  if (!split) return null;
  return (
    <View style={[styles.note, { backgroundColor: tc.bg.success[50] }, style]}>
      <Icon source="tag-heart-outline" size={18} color={tc.fg.success[600]} />
      <Text style={[styles.noteText, { color: tc.fg.neutral[900] }]}>
        <Text style={styles.noteStrong}>You pay {money(split.pay)}</Text>
        {` instead of ${money(split.fare)}. Welcome offer: ${split.percent}% off — Airgo pays the driver the other ${money(split.discount)}.`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 14, borderWidth: 1 },
  copy: { flex: 1, gap: 2 },
  title: { fontFamily: fontFamily.semibold, fontSize: 15, lineHeight: 20 },
  body: { fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 18 },
  note: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12 },
  noteText: { flex: 1, fontFamily: fontFamily.regular, fontSize: 13.5, lineHeight: 19 },
  noteStrong: { fontFamily: fontFamily.semibold },
});
