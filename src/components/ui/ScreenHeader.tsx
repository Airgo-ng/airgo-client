import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet } from "react-native";

import { tokens } from "@/theme/tokens";

type ScreenHeaderProps = { onBack: () => void };

export function ScreenHeader({ onBack }: ScreenHeaderProps) {
  return (
    <Pressable
      onPress={onBack}
      hitSlop={12}
      accessibilityRole="button"
      accessibilityLabel="Go back"
      style={styles.button}
    >
      <ArrowLeft size={24} color={tokens.color.neutral[900]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { alignSelf: "flex-start", paddingVertical: tokens.spacing.xs },
});
