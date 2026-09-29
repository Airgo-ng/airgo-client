import { Eye, EyeOff } from "lucide-react-native";
import { forwardRef, useState } from "react";
import { Pressable, type TextInput, type TextInputProps } from "react-native";

import { tokens } from "@/theme/tokens";

import { useColors } from '@/theme/use-colors';

import { TextField } from "./TextField";

type PasswordFieldProps = Omit<TextInputProps, "secureTextEntry"> & {
  label: string;
  error?: string;
};

export const PasswordField = forwardRef<TextInput, PasswordFieldProps>(
  ({ label, error, ...inputProps }, ref) => {
    const tc = useColors();
    const [isVisible, setIsVisible] = useState(false);

    return (
      <TextField
        ref={ref}
        label={label}
        error={error}
        secureTextEntry={!isVisible}
        autoCapitalize="none"
        autoCorrect={false}
        rightAccessory={
          <Pressable
            hitSlop={8}
            onPress={() => setIsVisible((prev) => !prev)}
            accessibilityRole="button"
            accessibilityLabel={isVisible ? "Hide password" : "Show password"}
          >
            {isVisible ? (
              <EyeOff size={20} color={tc.fg.neutral[600]} />
            ) : (
              <Eye size={20} color={tc.fg.neutral[600]} />
            )}
          </Pressable>
        }
        {...inputProps}
      />
    );
  },
);
PasswordField.displayName = "PasswordField";
