import { Pressable, Text, type PressableProps } from "react-native";

import { tokens } from "@/theme/tokens";

import { makeStyles } from '@/theme/use-colors';

type SecondaryButtonProps = PressableProps & { label: string };

export function SecondaryButton({
  label,
  style,
  ...pressableProps
}: SecondaryButtonProps) {
  const styles = useStyles();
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

const useStyles = makeStyles((tc) => ({
  base: {
    borderWidth: 1,
    borderColor: tc.bg.neutral[200],
    borderRadius: tokens.radius.small,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tc.bg.neutral[0],
  },
  pressed: { backgroundColor: tc.bg.neutral[50] },
  label: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: tc.fg.neutral[900],
  },
}));
