import { View, useWindowDimensions } from 'react-native';
import { Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';
import { useAuthStore } from '@/store/auth-store';
import { ProfileAvatar } from '@/features/profile/profile-avatar';
import { useProfilePhoto } from '@/features/profile/profile-photo';

/** Figma: each service's home has its own promise line under the greeting. */
export function AppHeader({ subtitle = 'Where are you headed next?' }: { subtitle?: string }) {
  const styles = useStyles();
  const tc = useColors();
  const insets = useSafeAreaInsets();
  // Short or narrow phones get a tighter header so more of the screen is left for content.
  const { width, height } = useWindowDimensions();
  const compact = height < 700 || width < 360;
  const user = useAuthStore((state) => state.user);
  const firstName = user?.name.trim().split(/\s+/)[0] || 'Traveller';
  const photo = useProfilePhoto();
  return (
    <View style={[styles.header, compact && styles.headerCompact, { paddingTop: Math.max(compact ? 10 : 16, insets.top + (compact ? 4 : 0)) }]}>
      <View style={styles.inner}>
      <View style={[styles.topRow, compact && styles.topRowCompact]}>
        <Text maxFontSizeMultiplier={1.2} style={styles.logo}>Airgo.<Text style={styles.logoAccent}>ng</Text></Text>
        <View style={styles.profile}>
          <ProfileAvatar name={firstName} photo={photo} size={23} background={tc.bg.neutral[0]}
            color={tc.fg.navy[700]} />
          <Text numberOfLines={1} maxFontSizeMultiplier={1.2} style={styles.profileName}>{firstName}</Text>
        </View>
      </View>
      <Text numberOfLines={1} maxFontSizeMultiplier={1.2} style={styles.greeting}>{timeGreeting()}, {firstName}</Text>
      <Text numberOfLines={compact ? 1 : 2} maxFontSizeMultiplier={1.2} style={styles.subtext}>{subtitle}</Text>
      </View>
    </View>
  );
}

function timeGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

const useStyles = makeStyles((tc) => ({
  header: {
    backgroundColor: tc.bg.navy[700],
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  // On tablets the header content lines up with the phone-width content below it.
  inner: { width: '100%', maxWidth: tokens.contentWidth, alignSelf: 'center' },
  headerCompact: { paddingBottom: 10 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  topRowCompact: { marginBottom: 4 },
  logo: {
    color: tc.fg.neutral[0], fontFamily: fontFamily.extrabold, fontSize: 20,
    lineHeight: 25, letterSpacing: -0.5,
  },
  logoAccent: { color: tc.fg.amber[400] },
  profile: {
    flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: tc.bg.navy[400],
    maxWidth: '45%', minHeight: 31, paddingVertical: 3, paddingLeft: 3, paddingRight: 9, borderRadius: tokens.radius.pill,
  },
  avatar: {
    width: 23, height: 23, alignItems: 'center', justifyContent: 'center',
    borderRadius: 12, backgroundColor: tc.bg.neutral[0],
  },
  avatarText: { color: tc.fg.navy[700], fontFamily: fontFamily.semibold, fontSize: 11 },
  profileName: { flexShrink: 1, color: tc.fg.neutral[0], fontFamily: fontFamily.medium, fontSize: 15, lineHeight: 21 },
  greeting: {
    color: tc.fg.neutral[0],
    fontFamily: fontFamily.medium,
    fontSize: 16,
    lineHeight: 22,
    letterSpacing: 0,
  },
  subtext: {
    color: tc.fg.navy[100],
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0,
  },
}));
