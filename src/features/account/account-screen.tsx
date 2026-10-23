import { useQuery } from '@tanstack/react-query';
import { unregisterClientPushToken } from '@/features/notifications/push-notifications';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BottomNavigation } from '@/features/home/components/bottom-navigation';
import { ProfileAvatar } from '@/features/profile/profile-avatar';
import { useProfilePhoto } from '@/features/profile/profile-photo';
import { staysApi } from '@/features/stays/stays-api';
import { useAuthStore } from '@/store/auth-store';
import { useBookingStore } from '@/store/booking-store';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

type AccountRow = {
  icon: string;
  label: string;
  detail?: string;
  onPress?: () => void;
};

export function AccountScreen() {
  const styles = useStyles();
  const tc = useColors();
  const authUser = useAuthStore((state) => state.user);
  const clearAuthSession = useAuthStore((state) => state.clearSession);
  const bookingId = useBookingStore((state) => state.bookingId);
  const storedName = useBookingStore((state) => state.fullName);
  const storedPhone = useBookingStore((state) => state.phone);
  const clearSession = useBookingStore((state) => state.clearSession);
  const { data: booking } = useQuery({
    queryKey: ['booking', bookingId],
    queryFn: () => staysApi.booking(bookingId),
    enabled: !!bookingId,
  });
  const name = authUser?.name || booking?.clientName || storedName || 'Airgo traveller';
  const phone = formatPhone(authUser?.phone || booking?.clientPhone || storedPhone || '');
  const settings = () => router.push('/settings');
  const photo = useProfilePhoto();

  const sections: { title: string; rows: AccountRow[] }[] = [
    { title: 'Payments and escrow', rows: [
      { icon: 'credit-card-outline', label: 'Payment methods', onPress: () => router.push('/payment-methods') },
      { icon: 'shield-check-outline', label: 'Escrow protection', onPress: () => void Linking.openURL('https://airgo.ng/escrow') },
      { icon: 'cash-refund', label: 'Refunds', onPress: () => router.push('/activity') },
    ] },
    { title: 'Preferences', rows: [
      { icon: 'account-outline', label: 'Personal information', onPress: () => router.push('/personal-info') },
      { icon: 'theme-light-dark', label: 'Appearance', onPress: settings },
    ] },
    { title: 'Support', rows: [
      { icon: 'phone-outline', label: 'Help centre', onPress: () => void Linking.openURL('https://airgo.ng/support') },
      { icon: 'message-outline', label: 'Contact us', onPress: () => void Linking.openURL('mailto:support@airgo.ng') },
    ] },
  ];

  async function signOut() {
    // Remove this phone's push token while the session can still authorise the request.
    await unregisterClientPushToken();
    clearAuthSession();
    await clearSession();
    router.replace('/(auth)/login');
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.screen}>
      <StatusBar style={tc.dark ? "light" : "dark"} />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.profileHeader}>
          <Text maxFontSizeMultiplier={1.3} style={styles.title}>Account</Text>
          <View style={styles.profileRow}>
            <Pressable accessibilityRole="button" accessibilityLabel="Change profile photo"
              onPress={() => router.push('/personal-info')} disabled={!authUser}>
              <ProfileAvatar name={name} photo={photo} size={52} background={tc.bg.navy[50]}
                color={tc.fg.navy[700]} />
              {authUser ? (
                <View style={styles.avatarBadge}><Icon source="camera" size={12} color={tc.fg.neutral[0]} /></View>
              ) : null}
            </Pressable>
            <View style={styles.profileCopy}>
              <Text numberOfLines={1} style={styles.name}>{name}</Text>
              <Text numberOfLines={1} style={styles.phone}>{phone || authUser?.email}</Text>
            </View>
          </View>
        </View>

        <View style={styles.body}>
          {sections.map((section) => (
            <View key={section.title} style={styles.section}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <View style={styles.group}>
                {section.rows.map((row, index) => (
                  <AccountMenuRow key={row.label} {...row} last={index === section.rows.length - 1} />
                ))}
              </View>
            </View>
          ))}
          <Pressable accessibilityRole="button" onPress={() => void signOut()} style={styles.signOutButton}>
            <Text style={styles.signOutText}>Sign out</Text>
          </Pressable>
        </View>
      </ScrollView>
      <BottomNavigation />
    </SafeAreaView>
  );
}

function AccountMenuRow({ detail, icon, label, last, onPress }: AccountRow & { last: boolean }) {
  const tc = useColors();
  const styles = useStyles();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.menuRow,
      !last && styles.menuRowBorder, pressed && styles.pressed]}>
      <Icon source={icon} size={23} color={tc.fg.neutral[600]} />
      <Text numberOfLines={2} style={styles.menuLabel}>{label}</Text>
      {detail ? <Text numberOfLines={1} style={styles.menuDetail}>{detail}</Text> : null}
      <Icon source="chevron-right" size={26} color={tc.fg.neutral[400]} />
    </Pressable>
  );
}

function formatPhone(value: string) {
  const digits = value.replace(/\D/g, '');
  if (digits.length === 13 && digits.startsWith('234')) {
    return `+234 ${digits.slice(3, 6)} ${digits.slice(6, 9)} ${digits.slice(9)}`;
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return `+234 ${digits.slice(1, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
  }
  return value;
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, backgroundColor: tc.bg.neutral[0] },
  scroll: { flex: 1, backgroundColor: tc.bg.neutral[50] },
  content: { flexGrow: 1 },
  profileHeader: { paddingHorizontal: 16, paddingTop: 28, paddingBottom: 18,
    borderBottomWidth: 1, borderBottomColor: tc.bg.neutral[200],
    backgroundColor: tc.bg.neutral[0] },
  title: { color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 29, lineHeight: 38, letterSpacing: -0.6 },
  profileRow: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8 },
  avatar: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center', borderRadius: 26,
    backgroundColor: tc.bg.navy[50] },
  avatarText: { color: tc.fg.navy[700], fontFamily: fontFamily.semibold, fontSize: 21, lineHeight: 28 },
  avatarBadge: {
    position: 'absolute', right: -2, bottom: -2, width: 22, height: 22, alignItems: 'center', justifyContent: 'center',
    borderRadius: 11, borderWidth: 2, borderColor: tc.bg.neutral[0], backgroundColor: tc.bg.navy[700],
  },
  profileCopy: { flex: 1, gap: 2 },
  name: { color: tc.fg.neutral[900], fontFamily: fontFamily.medium, fontSize: 17, lineHeight: 24 },
  phone: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  body: { flex: 1, paddingHorizontal: 16, paddingTop: 21, paddingBottom: 8, gap: 18,
    backgroundColor: tc.bg.neutral[50] },
  section: { gap: 8 },
  sectionTitle: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  group: { overflow: 'hidden', borderRadius: tokens.radius.medium, backgroundColor: tc.bg.neutral[0] },
  menuRow: { minHeight: 51, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12 },
  menuRowBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: tc.bg.neutral[200] },
  menuLabel: { flex: 1, color: tc.fg.neutral[900], fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 22 },
  menuDetail: { flexShrink: 1, maxWidth: '45%', color: tc.fg.neutral[400], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  pressed: { backgroundColor: tc.bg.neutral[100] },
  signOutButton: { minHeight: 50, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  signOutText: { color: tc.fg.navy[700], fontFamily: fontFamily.medium, fontSize: 17, lineHeight: 24 },
}));
