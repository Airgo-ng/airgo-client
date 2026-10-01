import { ArrowLeft } from "lucide-react-native";
import { Pressable } from "react-native";

import { tokens } from "@/theme/tokens";

import { makeStyles, useColors } from '@/theme/use-colors';

type ScreenHeaderProps = { onBack: () => void };

export function ScreenHeader({ onBack }: ScreenHeaderProps) {
  const tc = useColors();
  const styles = useStyles();
  return (
    <Pressable
      onPress={onBack}
      hitSlop={12}
      accessibilityRole="button"
      accessibilityLabel="Go back"
      style={styles.button}
    >
      <ArrowLeft size={24} color={tc.fg.neutral[900]} />
    </Pressable>
  );
}

const useStyles = makeStyles(() => ({
  button: { alignSelf: "flex-start", paddingVertical: tokens.spacing.xs },
}));
