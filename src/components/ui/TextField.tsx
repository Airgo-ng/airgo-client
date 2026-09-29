import { forwardRef, useState, type ReactNode } from "react";
import {
  Text,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";

import { tokens } from "@/theme/tokens";

import { makeStyles, useColors } from '@/theme/use-colors';

type TextFieldProps = TextInputProps & {
  label: string;
  error?: string;
  rightAccessory?: ReactNode;
};

export const TextField = forwardRef<TextInput, TextFieldProps>(
  (
    { label, error, rightAccessory, style, onFocus, onBlur, ...inputProps },
    ref,
  ) => {
    const tc = useColors();
    const styles = useStyles();
    const [isFocused, setIsFocused] = useState(false);

    return (
      <View style={styles.container}>
        <Text style={styles.label}>{label.toUpperCase()}</Text>
        <View
          style={[
            styles.inputWrapper,
            isFocused && styles.inputWrapperFocused,
            Boolean(error) && styles.inputWrapperError,
          ]}
        >
          <TextInput
            ref={ref}
            style={[styles.input, style]}
            placeholderTextColor={tc.fg.neutral[400]}
            onFocus={(event) => {
              setIsFocused(true);
              onFocus?.(event);
            }}
            onBlur={(event) => {
              setIsFocused(false);
              onBlur?.(event);
            }}
            {...inputProps}
          />
          {rightAccessory}
        </View>
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
      </View>
    );
  },
);
TextField.displayName = "TextField";

const useStyles = makeStyles((tc) => ({
  container: { gap: tokens.spacing.xs },
  label: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    letterSpacing: 0.4,
    color: tc.fg.neutral[600],
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: tc.bg.neutral[200],
    borderRadius: tokens.radius.small,
    backgroundColor: tc.bg.neutral[0],
    paddingHorizontal: tokens.spacing.md,
  },
  inputWrapperFocused: {
    borderColor: tc.bg.navy[700],
    borderWidth: 1.5,
  },
  inputWrapperError: { borderColor: tc.bg.danger },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    color: tc.fg.neutral[900],
  },
  errorText: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: tc.fg.danger,
  },
}));
