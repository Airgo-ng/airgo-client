import { Pressable } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

type CurrentLocationRowProps = { onPress: () => void };

export function CurrentLocationRow({ onPress }: CurrentLocationRowProps) {
  const tc = useColors();
  const styles = useStyles();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <Icon source="map-marker-radius-outline" size={21} color={tc.fg.navy[700]} />
      <Text style={styles.label}>Use my current location</Text>
    </Pressable>
  );
}

const useStyles = makeStyles((tc) => ({
  row: {
    width: '100%', maxWidth: 390, height: 47, alignSelf: 'center', flexDirection: 'row',
    alignItems: 'center', gap: 10, paddingVertical: 13, paddingHorizontal: 16,
    borderBottomWidth: 1, borderBottomColor: tc.bg.neutral[200],
  },
  pressed: { backgroundColor: tc.bg.neutral[50] },
  label: {
    color: tc.fg.navy[700], fontFamily: fontFamily.regular,
    fontSize: 16, lineHeight: 21, letterSpacing: 0,
  },
}));
