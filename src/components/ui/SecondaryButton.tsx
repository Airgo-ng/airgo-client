import { Pressable, StyleSheet, Text, type PressableProps } from "react-native";

import { tokens } from "@/theme/tokens";

type SecondaryButtonProps = PressableProps & { label: string };

export function SecondaryButton({
  label,
  style,
  ...pressableProps
}: SecondaryButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      style={(state) => [
        styles.base,
        state.pressed && styles.pressed,
        typeof style === "function" ? style(state) : style,
      ]}
      {...pressableProps}
    >
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: 1,
    borderColor: tokens.color.neutral[200],
    borderRadius: tokens.radius.small,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tokens.color.neutral[0],
  },
  pressed: { backgroundColor: tokens.color.neutral[50] },
  label: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: tokens.color.neutral[900],
  },
});
