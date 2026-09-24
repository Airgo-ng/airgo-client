import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';
import { useAuthStore } from '@/store/auth-store';

export function AppHeader() {
  const insets = useSafeAreaInsets();
  const user = useAuthStore((state) => state.user);
  const firstName = user?.name.trim().split(/\s+/)[0] || 'Traveller';
  const initial = firstName.charAt(0).toUpperCase();
  return (
    <View style={[styles.header, { paddingTop: Math.max(16, insets.top) }]}>
      <View style={styles.topRow}>
        <Text style={styles.logo}>Airgo.<Text style={styles.logoAccent}>ng</Text></Text>
        <View style={styles.profile}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{initial}</Text></View>
          <Text style={styles.profileName}>{firstName}</Text>
        </View>
      </View>
      <Text style={styles.greeting}>Welcome back, {firstName}</Text>
      <Text style={styles.subtext}>Every booking is escrow protected</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: tokens.color.navy[700],
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  logo: {
    color: tokens.color.neutral[0], fontFamily: fontFamily.extrabold, fontSize: 20,
    lineHeight: 25, letterSpacing: -0.5,
  },
  logoAccent: { color: tokens.color.amber[400] },
  profile: {
    flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: tokens.color.navy[400],
    height: 31, paddingVertical: 3, paddingLeft: 3, paddingRight: 9, borderRadius: tokens.radius.pill,
  },
  avatar: {
    width: 23, height: 23, alignItems: 'center', justifyContent: 'center',
    borderRadius: 12, backgroundColor: tokens.color.neutral[0],
  },
  avatarText: { color: tokens.color.navy[700], fontFamily: fontFamily.semibold, fontSize: 11 },
  profileName: { color: tokens.color.neutral[0], fontFamily: fontFamily.medium, fontSize: 15, lineHeight: 21 },
  greeting: {
    color: tokens.color.neutral[0],
    fontFamily: fontFamily.medium,
    fontSize: 16,
    lineHeight: 22,
    letterSpacing: 0,
  },
  subtext: {
    color: tokens.color.navy[100],
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0,
  },
});
