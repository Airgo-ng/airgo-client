import { Pressable, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

type SuggestionRowProps = { icon: string; title: string; subtitle: string; onPress: () => void };

export function SuggestionRow({ icon, onPress, title, subtitle }: SuggestionRowProps) {
  const tc = useColors();
  const styles = useStyles();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.icon}><Icon source={icon} size={22} color={tc.fg.neutral[600]} /></View>
      <View style={styles.copy}>
        <Text numberOfLines={1} style={styles.title}>{title}</Text>
        <Text numberOfLines={1} style={styles.subtitle}>{subtitle}</Text>
      </View>
    </Pressable>
  );
}

const useStyles = makeStyles((tc) => ({
  row: {
    width: '100%', maxWidth: 390, height: 66, alignSelf: 'center', flexDirection: 'row',
    alignItems: 'center', gap: 11, paddingVertical: 13, paddingHorizontal: 16,
    borderBottomWidth: 1, borderBottomColor: tc.bg.neutral[200],
  },
  pressed: { backgroundColor: tc.bg.neutral[50] },
  icon: { width: 18, alignItems: 'center' },
  copy: { width: 329, height: 40, gap: 1 },
  title: {
    color: tc.fg.neutral[900], fontFamily: fontFamily.semibold,
    fontSize: 15, lineHeight: 21, letterSpacing: 0,
  },
  subtitle: {
    color: tc.fg.neutral[600], fontFamily: fontFamily.regular,
    fontSize: 13, lineHeight: 18, letterSpacing: 0,
  },
}));
