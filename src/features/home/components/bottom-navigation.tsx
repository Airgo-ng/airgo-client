import { Pressable, View } from 'react-native';
import { router, usePathname } from 'expo-router';
import { Icon, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

const items = [
  { label: 'Home', icon: 'home-outline' },
  { label: 'Activity', icon: 'briefcase-outline' },
  { label: 'Account', icon: 'account-outline' },
] as const;

export function BottomNavigation() {
  const tc = useColors();
  const styles = useStyles();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.navigation, { height: 64 + insets.bottom, paddingBottom: Math.max(12, insets.bottom) }]}>
      {items.map((item) => {
        const active = item.label === 'Activity' ? pathname === '/activity' :
          item.label === 'Account' ? pathname === '/account' || pathname === '/settings' : pathname === '/';
        return (
          <Pressable key={item.label} accessibilityRole="tab" accessibilityState={{ selected: active }}
            onPress={() => router.replace(item.label === 'Activity' ? '/activity' : item.label === 'Account' ? '/account' : '/')}
            style={styles.item}>
            <Icon source={item.icon} size={24} color={active ? tc.fg.navy[700] : tc.fg.neutral[400]} />
            <Text maxFontSizeMultiplier={1.2} numberOfLines={1} style={[styles.label, active && styles.activeLabel]}>{item.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  navigation: {
    width: '100%', height: 76, flexDirection: 'row', backgroundColor: tc.bg.neutral[0],
    borderTopWidth: 1, borderTopColor: tc.bg.neutral[200], paddingTop: 8, paddingBottom: 12,
  },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4 },
  label: { color: tc.fg.neutral[400], fontFamily: fontFamily.regular, fontSize: 12, lineHeight: 17 },
  activeLabel: { color: tc.fg.navy[700], fontFamily: fontFamily.medium },
}));
