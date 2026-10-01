import { Pressable, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

type SearchFieldProps = { icon: string; label: string; onPress?: () => void };

export function SearchField({ icon, label, onPress }: SearchFieldProps) {
  const tc = useColors();
  const styles = useStyles();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.field, pressed && styles.pressed]}>
      <Icon source={icon} size={22} color={tc.fg.neutral[600]} />
      <Text numberOfLines={1} style={styles.label}>{label}</Text>
      <View style={styles.chevron}><Icon source="chevron-right" size={24} color={tc.fg.neutral[600]} /></View>
    </Pressable>
  );
}

const useStyles = makeStyles((tc) => ({
  field: {
    width: '100%', height: 56, flexDirection: 'row', alignItems: 'center', gap: 14, borderWidth: 1,
    borderColor: tc.bg.neutral[200], borderRadius: tokens.radius.small, paddingHorizontal: 16,
  },
  pressed: { backgroundColor: tc.bg.neutral[50] },
  label: {
    flex: 1, color: tc.fg.neutral[400], fontFamily: fontFamily.regular,
    fontSize: 15, lineHeight: 21, letterSpacing: 0,
  },
  chevron: { marginRight: -6 },
}));
