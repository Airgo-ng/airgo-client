import { router } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { Linking, Pressable, Share, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { RideBottomSheet } from '@/features/rides/components/ride-bottom-sheet';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

const TRIP_URL = 'https://airgo.ng/t/AGR8842';
const SHARE_MESSAGE = `Follow my Airgo trip live: ${TRIP_URL}`;

export function ShareTripScreen() {
  const tc = useColors();
  const styles = useStyles();
  async function copyLink() {
    await Clipboard.setStringAsync(TRIP_URL);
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
      <Pressable accessibilityRole="button" accessibilityLabel="Copy trip link" onPress={() => void copyLink()}
        style={({ pressed }) => [styles.linkCard, pressed && styles.pressed]}>
        <Text numberOfLines={1} style={styles.link}>airgo.ng/t/AGR8842</Text>
        <Icon source="content-copy" size={21} color={tc.fg.navy[700]} />
      </Pressable>
      <Text style={styles.sendTo}>Send to</Text>
      <ShareAction icon="message-outline" label="WhatsApp"
        onPress={() => void Linking.openURL(`https://wa.me/?text=${encodeURIComponent(SHARE_MESSAGE)}`)} />
      <ShareAction icon="phone-outline" label="SMS"
        onPress={() => void Linking.openURL(`sms:?body=${encodeURIComponent(SHARE_MESSAGE)}`)} />
      <ShareAction icon="share-variant-outline" label="More options"
        onPress={() => void Share.share({ message: SHARE_MESSAGE, url: TRIP_URL })} />
    </RideBottomSheet>
  );
}

function ShareAction({ icon, label, onPress }: { icon: string; label: string; onPress: () => void }) {
  const tc = useColors();
  const styles = useStyles();
  return (
    <Pressable accessibilityRole="button" onPress={onPress}
      style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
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
  pressed: { opacity: 0.72 },
}));
