import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useQuery } from '@tanstack/react-query';
import { View } from 'react-native';
import { Button, Icon, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { InfoRow } from '@/features/booking-details/components/info-row';
import { bookingReference, money, staysApi } from '@/features/stays/stays-api';
import { useBookingStore } from '@/store/booking-store';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

export function BookingCancelledScreen() {
  const tc = useColors();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { bookingId: bookingParam } = useLocalSearchParams<{ bookingId?: string }>();
  const storedBookingId = useBookingStore((state) => state.bookingId);
  const bookingId = bookingParam || storedBookingId;
  const { data: booking } = useQuery({ queryKey: ['booking', bookingId],
    queryFn: () => staysApi.booking(bookingId), enabled: !!bookingId });
  const { data: refund, error } = useQuery({ queryKey: ['refund-status', bookingId],
    queryFn: () => staysApi.refundStatus(bookingId), enabled: !!bookingId, refetchInterval: 10000 });

  return (
    <View style={styles.screen}>
      <StatusBar style={tc.dark ? "light" : "dark"} />
      <View style={[styles.content, { paddingTop: insets.top + 43 }]}>
        <View style={styles.successCircle}>
          <Icon source="check-circle-outline" size={22} color={tc.fg.success[600]} />
        </View>
        <Text style={styles.title}>Booking cancelled</Text>
        <Text style={styles.subtitle}>{refund?.refundStatus === 'processed' ? 'Your refund has been processed.' :
          'Your refund request was submitted. Check its status here.'}</Text>

        <View style={styles.detailsCard}>
          <InfoRow label="Reference" value={bookingReference(booking, bookingId)} />
          <InfoRow label="Refund amount" value={money(refund?.refundAmount || 0)} />
          <InfoRow label="Status" value={refund?.refundStatus || 'Loading...'} />
        </View>
        {error ? <Text>Could not load refund status. {error.message}</Text> : null}

        <Button mode="contained" buttonColor={tc.bg.amber[400]} textColor={tokens.color.neutral[900]} style={styles.primaryButton} contentStyle={styles.buttonContent} labelStyle={styles.buttonLabel} onPress={() => router.replace('/')}>Find another stay</Button>
        <Button mode="text" textColor={tc.fg.navy[700]} labelStyle={styles.backLabel} onPress={() => router.replace('/activity')}>Back to Activity</Button>
      </View>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, alignItems: 'center', backgroundColor: tc.bg.neutral[50] },
  content: { width: '100%', maxWidth: 390, alignItems: 'center', paddingHorizontal: 16 },
  successCircle: { width: 72, height: 72, alignItems: 'center', justifyContent: 'center', borderRadius: 36, backgroundColor: tc.bg.success[50] },
  title: { marginTop: 20, color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 28, lineHeight: 36, letterSpacing: -0.5 },
  subtitle: { marginTop: 16, textAlign: 'center', color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 22 },
  detailsCard: { width: '100%', gap: 1, marginTop: 28, padding: 12, borderRadius: tokens.radius.medium, backgroundColor: tc.bg.neutral[0] },
  primaryButton: { width: '100%', marginTop: 26, borderRadius: tokens.radius.small },
  buttonContent: { height: 52 },
  buttonLabel: { fontFamily: fontFamily.medium, fontSize: 17, lineHeight: 23 },
  backLabel: { marginTop: 16, fontFamily: fontFamily.medium, fontSize: 17, lineHeight: 23 },
}));
