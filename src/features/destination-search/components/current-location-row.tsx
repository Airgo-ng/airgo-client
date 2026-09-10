import { Pressable, StyleSheet } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

type CurrentLocationRowProps = { onPress: () => void };

export function CurrentLocationRow({ onPress }: CurrentLocationRowProps) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <Icon source="map-marker-radius-outline" size={21} color={tokens.color.navy[700]} />
      <Text style={styles.label}>Use my current location</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    width: '100%', maxWidth: 390, height: 47, alignSelf: 'center', flexDirection: 'row',
    alignItems: 'center', gap: 10, paddingVertical: 13, paddingHorizontal: 16,
    borderBottomWidth: 1, borderBottomColor: tokens.color.neutral[200],
  },
  pressed: { backgroundColor: tokens.color.neutral[50] },
  label: {
    color: tokens.color.navy[700], fontFamily: fontFamily.regular,
    fontSize: 16, lineHeight: 21, letterSpacing: 0,
  },
});
