import {
  ActivityIndicator,
  Pressable,
  Text,
  type PressableProps,
} from "react-native";

import { tokens } from "@/theme/tokens";

import { makeStyles, useColors } from '@/theme/use-colors';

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
  const tc = useColors();
  const styles = useStyles();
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
        <ActivityIndicator color={tokens.color.neutral[900]} />
      ) : (
        <Text style={styles.label}>{label}</Text>
      )}
    </Pressable>
  );
}

const useStyles = makeStyles((tc) => ({
  base: {
    backgroundColor: tc.bg.amber[400],
    borderRadius: tokens.radius.small,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { backgroundColor: tc.bg.amber[600] },
  disabled: { backgroundColor: tc.bg.amber[100] },
  label: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: tokens.color.neutral[900] /* text on amber stays dark in both themes */,
  },
}));
