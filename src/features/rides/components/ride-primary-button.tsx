import { Pressable } from 'react-native';
import { Text } from 'react-native-paper';

import { tokens } from '@/theme/tokens';

import { makeStyles } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

type RidePrimaryButtonProps = {
  label: string;
  onPress: () => void;
};

export function RidePrimaryButton({ label, onPress }: RidePrimaryButtonProps) {
  const styles = useStyles();
  return (
    <Pressable accessibilityRole="button" onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const useStyles = makeStyles((tc) => ({
  button: {
    width: '100%', height: 52, alignItems: 'center', justifyContent: 'center',
    borderRadius: tokens.radius.small, backgroundColor: tc.bg.amber[400],
  },
  pressed: { opacity: 0.82 },
  label: { color: tokens.color.neutral[900] /* text on amber stays dark in both themes */, fontFamily: fontFamily.medium, fontSize: 17, lineHeight: 24 },
}));
