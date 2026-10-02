import { zodResolver } from "@hookform/resolvers/zod";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { PasswordField } from "@/components/ui/PasswordField";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { TextField } from "@/components/ui/TextField";
import { authApi } from "@/features/auth/api";
import { ApiError } from "@/lib/api-client";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  type ForgotPasswordFormValues,
  type ResetPasswordFormValues,
} from "@/lib/validation/auth-schemas";
import { tokens } from "@/theme/tokens";

import { makeStyles } from "@/theme/use-colors";

/**
 * Step 1: the customer enters their email and we send a reset code.
 * Step 2: they enter the code and a new password.
 * The email's "Reset password" button opens /reset-password?token=..., which lands straight on step 2.
 */
export function ForgotPasswordScreen() {
  const styles = useStyles();
  const params = useLocalSearchParams<{ email?: string; token?: string }>();
  const [sentTo, setSentTo] = useState<string | null>(params.token ? params.email ?? "" : null);

  const emailForm = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: params.email ?? "" },
  });
  const resetForm = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { code: params.token ?? "", password: "", confirmPassword: "" },
  });

  const sendCode = emailForm.handleSubmit(async ({ email }) => {
    try {
      await authApi.forgotPassword(email.trim().toLowerCase());
      setSentTo(email.trim());
    } catch (error) {
      emailForm.setError("root", { message: readableError(error, "We could not send the reset email. Try again.") });
    }
  });

  const resetPassword = resetForm.handleSubmit(async ({ code, password }) => {
    try {
      await authApi.resetPassword(code.trim().toUpperCase(), password);
      router.replace({ pathname: "/(auth)/login", params: { email: sentTo ?? "", reset: "1" } });
    } catch (error) {
      resetForm.setError("root", { message: readableError(error, "We could not change your password. Try again.") });
    }
  });

  const onCodeStep = sentTo !== null;
  const rootError = onCodeStep ? resetForm.formState.errors.root?.message : emailForm.formState.errors.root?.message;

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={styles.hero}>
            <Text style={styles.brand}>Airgo<Text style={styles.brandAccent}>.ng</Text></Text>
            <Text style={styles.title}>{onCodeStep ? "Set a new password" : "Reset your password"}</Text>
            <Text style={styles.subtitle}>
              {onCodeStep
                ? sentTo
                  ? `We sent a reset code to ${sentTo}. It expires in 1 hour.`
                  : "Enter the reset code from your email and choose a new password."
                : "Enter the email you signed up with and we'll send you a reset code."}
            </Text>
          </View>

          {rootError ? <Text accessibilityRole="alert" style={styles.formError}>{rootError}</Text> : null}

          {onCodeStep ? (
            <>
              <Controller control={resetForm.control} name="code" render={({ field }) => (
                <TextField
                  label="Reset code"
                  placeholder="e.g. 4F9A21C7"
                  autoCapitalize="characters"
                  autoCorrect={false}
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  error={resetForm.formState.errors.code?.message}
                />
              )} />
              <Controller control={resetForm.control} name="password" render={({ field }) => (
                <PasswordField
                  label="New password"
                  placeholder="At least 8 characters"
                  autoComplete="new-password"
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  error={resetForm.formState.errors.password?.message}
                />
              )} />
              <Controller control={resetForm.control} name="confirmPassword" render={({ field }) => (
                <PasswordField
                  label="Confirm new password"
                  placeholder="Type it again"
                  autoComplete="new-password"
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  error={resetForm.formState.errors.confirmPassword?.message}
                  onSubmitEditing={() => void resetPassword()}
                />
              )} />
              <PrimaryButton label="Change password" onPress={() => void resetPassword()} isLoading={resetForm.formState.isSubmitting} />
              {sentTo ? (
                <Pressable accessibilityRole="button" style={styles.centerLink} onPress={() => void sendCode()}>
                  <Text style={styles.link}>Send the code again</Text>
                </Pressable>
              ) : null}
            </>
          ) : (
            <>
              <Controller control={emailForm.control} name="email" render={({ field }) => (
                <TextField
                  label="Email"
                  placeholder="you@email.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="email"
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  error={emailForm.formState.errors.email?.message}
                  onSubmitEditing={() => void sendCode()}
                />
              )} />
              <PrimaryButton label="Send reset code" onPress={() => void sendCode()} isLoading={emailForm.formState.isSubmitting} />
            </>
          )}

          <Pressable accessibilityRole="link" style={styles.centerLink} onPress={() => router.replace("/(auth)/login")}>
            <Text style={styles.link}>Back to sign in</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function readableError(error: unknown, fallback: string) {
  return error instanceof ApiError ? error.message : fallback;
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, backgroundColor: tc.bg.neutral[0] },
  flex: { flex: 1 },
  content: { flexGrow: 1, justifyContent: "center", paddingHorizontal: tokens.spacing.md, paddingVertical: tokens.spacing.xl, gap: tokens.spacing.md },
  hero: { marginBottom: tokens.spacing.md, gap: tokens.spacing.sm },
  brand: { color: tc.fg.navy[700], fontFamily: "Inter_800ExtraBold", fontSize: 23 },
  brandAccent: { color: tc.fg.amber[600] },
  title: { color: tc.fg.neutral[900], fontFamily: "Inter_700Bold", fontSize: 30, lineHeight: 38 },
  subtitle: { maxWidth: 360, color: tc.fg.neutral[600], fontFamily: "Inter_400Regular", fontSize: 15, lineHeight: 22 },
  formError: {
    paddingHorizontal: 12, paddingVertical: 10, borderRadius: tokens.radius.small,
    color: tc.fg.danger, backgroundColor: tc.bg.amber[50],
    fontFamily: "Inter_400Regular", fontSize: 13, lineHeight: 19,
  },
  centerLink: { alignSelf: "center", paddingVertical: 4 },
  link: { color: tc.fg.navy[700], fontFamily: "Inter_600SemiBold", fontSize: 14 },
}));
