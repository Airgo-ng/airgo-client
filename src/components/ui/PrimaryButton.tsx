import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type PressableProps,
} from "react-native";

import { tokens } from "@/theme/tokens";

type PrimaryButtonProps = PressableProps & {
  label: string;
  isLoading?: boolean;
};

export function PrimaryButton({
  label,
  isLoading,
  disabled,
  style,
  ...pressableProps
}: PrimaryButtonProps) {
  const isDisabled = disabled || isLoading;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={isDisabled}
      style={(state) => [
        styles.base,
        isDisabled && styles.disabled,
        state.pressed && !isDisabled && styles.pressed,
        typeof style === "function" ? style(state) : style,
      ]}
      {...pressableProps}
    >
      {isLoading ? (
        <ActivityIndicator color={tokens.color.navy[900]} />
      ) : (
        <Text style={styles.label}>{label}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: tokens.color.amber[400],
    borderRadius: tokens.radius.small,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { backgroundColor: tokens.color.amber[600] },
  disabled: { backgroundColor: tokens.color.amber[100] },
  label: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: tokens.color.navy[900],
  },
});
