import { forwardRef, useState, type ReactNode } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";

import { tokens } from "@/theme/tokens";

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
            placeholderTextColor={tokens.color.neutral[400]}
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

const styles = StyleSheet.create({
  container: { gap: tokens.spacing.xs },
  label: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    letterSpacing: 0.4,
    color: tokens.color.neutral[600],
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: tokens.color.neutral[200],
    borderRadius: tokens.radius.small,
    backgroundColor: tokens.color.neutral[0],
    paddingHorizontal: tokens.spacing.md,
  },
  inputWrapperFocused: {
    borderColor: tokens.color.navy[700],
    borderWidth: 1.5,
  },
  inputWrapperError: { borderColor: tokens.color.danger },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    color: tokens.color.neutral[900],
  },
  errorText: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: tokens.color.danger,
  },
});
