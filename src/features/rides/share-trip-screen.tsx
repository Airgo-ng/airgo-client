import { router, useLocalSearchParams } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { useEffect, useState } from 'react';
import { Linking, Pressable, Share, View } from 'react-native';
import { ActivityIndicator, Icon, Text } from 'react-native-paper';

import { RideBottomSheet } from '@/features/rides/components/ride-bottom-sheet';
import { ridesApi } from '@/features/rides/rides-api';
import { useRideStore } from '@/store/ride-store';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

const displayUrl = (url: string) => url.replace(/^https?:\/\//, '');

export function ShareTripScreen() {
  const tc = useColors();
  const styles = useStyles();
  const params = useLocalSearchParams<{ bookingId?: string }>();
  const rideBookingId = useRideStore((state) => state.rideBookingId);
  const bookingId = (typeof params.bookingId === 'string' && params.bookingId) || rideBookingId;
  const [tripUrl, setTripUrl] = useState('');
  const [failure, setFailure] = useState('');
  const [copied, setCopied] = useState(false);
  const problem = bookingId ? failure : 'You can share your trip once a driver has been chosen.';

  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!bookingId) return undefined;
    let current = true;
    ridesApi.shareLink(bookingId)
      .then(({ url }) => { if (current) setTripUrl(url); })
      .catch((error: unknown) => {
        if (current) setFailure(error instanceof Error && error.message ? error.message : 'Could not create your trip link. Try again.');
      });
    return () => { current = false; };
  }, [bookingId, attempt]);

  const shareMessage = `Follow my Airgo trip live: ${tripUrl}`;
  async function copyLink() {
    if (!tripUrl) return;
    await Clipboard.setStringAsync(tripUrl);
    setCopied(true);
  }

  return (
    <RideBottomSheet minHeight={388} onClose={() => router.back()}>
      <View style={styles.header}>
        <Text style={styles.heading}>Share your trip</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Close" hitSlop={12} onPress={() => router.back()}>
          <Icon source="close" size={25} color={tc.fg.neutral[900]} />
        </Pressable>
      </View>
      <Text style={styles.description}>Anyone with this link can follow your trip live until you arrive.</Text>
      {problem ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Try again" disabled={!bookingId}
          onPress={() => { setFailure(''); setAttempt((n) => n + 1); }} style={({ pressed }) => [styles.linkCard, styles.problemCard, pressed && styles.pressed]}>
          <Text style={styles.problem}>{problem}</Text>
          {bookingId ? <Icon source="refresh" size={21} color={tc.fg.navy[700]} /> : null}
        </Pressable>
      ) : (
        <Pressable accessibilityRole="button" accessibilityLabel="Copy trip link" disabled={!tripUrl}
          onPress={() => void copyLink()} style={({ pressed }) => [styles.linkCard, pressed && styles.pressed]}>
          {tripUrl ? <Text numberOfLines={1} style={styles.link}>{displayUrl(tripUrl)}</Text>
            : <><ActivityIndicator size={18} color={tc.fg.navy[700]} /><Text style={styles.link}>Creating your link…</Text></>}
          {tripUrl ? <Icon source={copied ? 'check' : 'content-copy'} size={21} color={tc.fg.navy[700]} /> : null}
        </Pressable>
      )}
      <Text style={styles.sendTo}>{copied ? 'Link copied. Or send it to' : 'Send to'}</Text>
      <ShareAction icon="message-outline" label="WhatsApp" disabled={!tripUrl}
        onPress={() => void Linking.openURL(`https://wa.me/?text=${encodeURIComponent(shareMessage)}`)} />
      <ShareAction icon="phone-outline" label="SMS" disabled={!tripUrl}
        onPress={() => void Linking.openURL(`sms:?body=${encodeURIComponent(shareMessage)}`)} />
      <ShareAction icon="share-variant-outline" label="More options" disabled={!tripUrl}
        onPress={() => void Share.share({ message: shareMessage, url: tripUrl })} />
    </RideBottomSheet>
  );
}

function ShareAction({ disabled = false, icon, label, onPress }: { disabled?: boolean; icon: string; label: string; onPress: () => void }) {
  const tc = useColors();
  const styles = useStyles();
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [styles.action, disabled && styles.disabled, pressed && styles.pressed]}>
      <Icon source={icon} size={23} color={tc.fg.neutral[600]} />
      <Text style={styles.actionLabel}>{label}</Text>
      <Icon source="chevron-right" size={27} color={tc.fg.neutral[400]} />
    </Pressable>
  );
}

const useStyles = makeStyles((tc) => ({
  header: { height: 43, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  heading: { color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 20, lineHeight: 28 },
  description: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  linkCard: { height: 46, flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 15, paddingHorizontal: 12, borderRadius: tokens.radius.small, backgroundColor: tc.bg.neutral[50] },
  link: { flex: 1, color: tc.fg.neutral[900], fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 22 },
  sendTo: { marginTop: 21, marginBottom: 10, color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  action: { height: 45, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10, paddingHorizontal: 12, borderWidth: 1, borderColor: tc.bg.neutral[200], borderRadius: tokens.radius.small },
  actionLabel: { flex: 1, color: tc.fg.neutral[900], fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 22 },
  problemCard: { height: undefined, minHeight: 46, paddingVertical: 10 },
  problem: { flex: 1, color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.72 },
}));
