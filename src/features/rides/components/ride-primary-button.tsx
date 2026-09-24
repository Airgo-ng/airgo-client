import { Pressable, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';

import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

type RidePrimaryButtonProps = {
  label: string;
  onPress: () => void;
};

export function RidePrimaryButton({ label, onPress }: RidePrimaryButtonProps) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: '100%', height: 52, alignItems: 'center', justifyContent: 'center',
    borderRadius: tokens.radius.small, backgroundColor: tokens.color.amber[400],
  },
  pressed: { opacity: 0.82 },
  label: { color: tokens.color.neutral[900], fontFamily: fontFamily.medium, fontSize: 17, lineHeight: 24 },
});
