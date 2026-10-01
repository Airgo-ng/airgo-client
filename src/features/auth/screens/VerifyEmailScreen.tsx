import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { TextField } from "@/components/ui/TextField";
import { authApi } from "@/features/auth/api";
import { ApiError } from "@/lib/api-client";
import { tokens } from "@/theme/tokens";

import { makeStyles } from '@/theme/use-colors';

export function VerifyEmailScreen() {
  const styles = useStyles();
  const params = useLocalSearchParams<{ email?: string; token?: string }>();
  const email = params.email?.trim().toLowerCase() ?? "";
  const [token, setToken] = useState(params.token?.trim().toUpperCase() ?? "");
  const [error, setError] = useState<string>();
  const [message, setMessage] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);

  async function verify() {
    const verificationToken = token.trim();
    if (!verificationToken) {
      setError("Enter the verification code from your email.");
      return;
    }

    setError(undefined);
    setSubmitting(true);
    try {
      await authApi.verifyEmail(verificationToken);
      router.replace({ pathname: "/(auth)/login", params: { email, verified: "1" } });
    } catch (requestError) {
      setError(readableAuthError(requestError, "We could not verify this code. Try again."));
    } finally {
      setSubmitting(false);
    }
  }

  async function resend() {
    if (!email) {
      setError("Return to sign up and enter your email again.");
      return;
    }

    setError(undefined);
    setMessage(undefined);
    setResending(true);
    try {
      const response = await authApi.resendVerification(email);
      setMessage(response.message);
    } catch (requestError) {
      setError(readableAuthError(requestError, "We could not resend the code. Try again."));
    } finally {
      setResending(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <KeyboardAvoidingView style={styles.content} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScreenHeader onBack={() => router.replace("/(auth)/login")} />
        <View style={styles.hero}>
          <Text style={styles.brand}>Airgo<Text style={styles.brandAccent}>.ng</Text></Text>
          <Text style={styles.title}>Verify your email</Text>
          <Text style={styles.subtitle}>
            Enter the verification code sent to {email || "your email address"}.
          </Text>
        </View>

        {message ? <Text accessibilityRole="alert" style={styles.success}>{message}</Text> : null}
        {error ? <Text accessibilityRole="alert" style={styles.formError}>{error}</Text> : null}

        <TextField
          label="Verification code"
          placeholder="Enter code"
          autoCapitalize="characters"
          autoCorrect={false}
          value={token}
          onChangeText={(value) => setToken(value.toUpperCase())}
          onSubmitEditing={() => void verify()}
        />
        <PrimaryButton label="Verify email" onPress={() => void verify()} isLoading={submitting} />
        <Pressable
          accessibilityRole="button"
          disabled={resending}
          onPress={() => void resend()}
          style={styles.resend}
        >
          <Text style={styles.resendText}>{resending ? "Sending…" : "Resend verification code"}</Text>
        </Pressable>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function readableAuthError(error: unknown, fallback: string) {
  return error instanceof ApiError ? error.message : fallback;
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, backgroundColor: tc.bg.neutral[0] },
  content: { flex: 1, justifyContent: "center", paddingHorizontal: tokens.spacing.md, gap: tokens.spacing.md },
  hero: { marginBottom: tokens.spacing.md, gap: tokens.spacing.sm },
  brand: { color: tc.fg.navy[700], fontFamily: "Inter_800ExtraBold", fontSize: 23 },
  brandAccent: { color: tc.fg.amber[600] },
  title: { color: tc.fg.neutral[900], fontFamily: "Inter_700Bold", fontSize: 30, lineHeight: 38 },
  subtitle: { color: tc.fg.neutral[600], fontFamily: "Inter_400Regular", fontSize: 15, lineHeight: 22 },
  success: {
    paddingHorizontal: 12, paddingVertical: 10, borderRadius: tokens.radius.small,
    color: tc.fg.success[600], backgroundColor: tc.bg.success[50],
    fontFamily: "Inter_400Regular", fontSize: 13, lineHeight: 19,
  },
  formError: {
    paddingHorizontal: 12, paddingVertical: 10, borderRadius: tokens.radius.small,
    color: tc.fg.danger, backgroundColor: tc.bg.amber[50],
    fontFamily: "Inter_400Regular", fontSize: 13, lineHeight: 19,
  },
  resend: { alignItems: "center", paddingVertical: 10 },
  resendText: { color: tc.fg.navy[700], fontFamily: "Inter_600SemiBold", fontSize: 14 },
}));
