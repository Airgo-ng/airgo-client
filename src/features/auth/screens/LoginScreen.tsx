import { zodResolver } from "@hookform/resolvers/zod";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { Icon } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

import { PasswordField } from "@/components/ui/PasswordField";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { TextField } from "@/components/ui/TextField";
import { authApi } from "@/features/auth/api";
import { getGoogleIdToken, GoogleSignInCancelled } from "@/features/auth/google-sign-in";
import { ApiError } from "@/lib/api-client";
import { loginSchema, type LoginFormValues } from "@/lib/validation/auth-schemas";
import { useAuthStore } from "@/store/auth-store";
import { tokens } from "@/theme/tokens";

import { makeStyles, useColors } from '@/theme/use-colors';

export function LoginScreen() {
  const styles = useStyles();
  const tc = useColors();
  const [googleBusy, setGoogleBusy] = useState(false);
  const params = useLocalSearchParams<{ email?: string; registered?: string; verified?: string; reset?: string }>();
  const setSession = useAuthStore((state) => state.setSession);
  const {
    control,
    handleSubmit,
    setError,
    clearErrors,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: params.email ?? "", password: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const session = await authApi.login(values);
      if (isPartnerAccount(session.role)) throw new Error(PARTNER_MESSAGE);
      setSession(session);
      router.replace("/");
    } catch (error) {
      setError("root", { message: readableAuthError(error) });
    }
  });

  const signInWithGoogle = async () => {
    if (googleBusy) return;
    setGoogleBusy(true);
    clearErrors("root");
    try {
      const credential = await getGoogleIdToken();
      const session = await authApi.google(credential);
      if (isPartnerAccount(session.role)) throw new Error(PARTNER_MESSAGE);
      setSession(session);
      router.replace("/");
    } catch (error) {
      if (!(error instanceof GoogleSignInCancelled)) {
        setError("root", {
          message: error instanceof Error ? error.message : "Google sign-in failed. Please try again.",
        });
      }
    } finally {
      setGoogleBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.hero}>
            <Text style={styles.brand}>Airgo<Text style={styles.brandAccent}>.ng</Text></Text>
            <Text style={styles.title}>Welcome back</Text>
            <Text style={styles.subtitle}>Sign in to manage your stays, rides, payments, and activity.</Text>
          </View>

          {params.registered === "1" ? (
            <Text accessibilityRole="alert" style={styles.success}>
              Account created. Verify your email using the message we sent, then sign in.
            </Text>
          ) : null}
          {params.verified === "1" ? (
            <Text accessibilityRole="alert" style={styles.success}>
              Email verified. You can now sign in.
            </Text>
          ) : null}
          {params.reset === "1" ? (
            <Text accessibilityRole="alert" style={styles.success}>
              Password changed. Sign in with your new password.
            </Text>
          ) : null}
          {errors.root?.message ? (
            <Text accessibilityRole="alert" style={styles.formError}>{errors.root.message}</Text>
          ) : null}

          <Controller control={control} name="email" render={({ field }) => (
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
              error={errors.email?.message}
            />
          )} />
          <Controller control={control} name="password" render={({ field }) => (
            <PasswordField
              label="Password"
              placeholder="Your password"
              autoComplete="current-password"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={errors.password?.message}
              onSubmitEditing={() => void onSubmit()}
            />
          )} />

          <Pressable
            accessibilityRole="link"
            style={styles.forgot}
            onPress={() => router.push({ pathname: "/(auth)/forgot-password", params: { email: getValues("email") } })}
          >
            <Text style={styles.switchLink}>Forgot password?</Text>
          </Pressable>

          <PrimaryButton label="Sign in" onPress={() => void onSubmit()} isLoading={isSubmitting} />

          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Continue with Google"
            disabled={googleBusy || isSubmitting}
            onPress={() => void signInWithGoogle()}
            style={({ pressed }) => [styles.googleButton, pressed && styles.googlePressed]}
          >
            {googleBusy ? (
              <ActivityIndicator color={tc.fg.neutral[900]} />
            ) : (
              <>
                <Icon source="google" size={20} color={tc.fg.neutral[900]} />
                <Text style={styles.googleText}>Continue with Google</Text>
              </>
            )}
          </Pressable>
          <View style={styles.switchRow}>
            <Text style={styles.switchCopy}>New to Airgo?</Text>
            <Pressable accessibilityRole="link" onPress={() => router.push("/(auth)/register")}>
              <Text style={styles.switchLink}>Create account</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// Partner and driver accounts use the partner apps. The server also refuses them; this covers older servers.
const PARTNER_MESSAGE = "This is a partner account. Please sign in with the Airgo partner app, or use a different email for customer bookings.";
const isPartnerAccount = (role?: string) => role === "partner" || role === "driver";

function readableAuthError(error: unknown) {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message === PARTNER_MESSAGE) return error.message;
  return "We could not sign you in. Check your connection and try again.";
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, backgroundColor: tc.bg.neutral[0] },
  flex: { flex: 1 },
  content: { flexGrow: 1, justifyContent: "center", paddingHorizontal: tokens.spacing.md, paddingVertical: tokens.spacing.xl, gap: tokens.spacing.md },
  hero: { marginBottom: tokens.spacing.md, gap: tokens.spacing.sm },
  brand: { color: tc.fg.navy[700], fontFamily: "Inter_800ExtraBold", fontSize: 23 },
  brandAccent: { color: tc.fg.amber[600] },
  title: { color: tc.fg.neutral[900], fontFamily: "Inter_700Bold", fontSize: 34, lineHeight: 42 },
  subtitle: { maxWidth: 360, color: tc.fg.neutral[600], fontFamily: "Inter_400Regular", fontSize: 15, lineHeight: 22 },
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
  dividerRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  dividerLine: { flex: 1, height: 1, backgroundColor: tc.bg.neutral[200] },
  dividerText: { color: tc.fg.neutral[500], fontFamily: "Inter_400Regular", fontSize: 13 },
  googleButton: {
    minHeight: 52, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10,
    borderRadius: tokens.radius.small, borderWidth: 1, borderColor: tc.bg.neutral[300],
    backgroundColor: tc.bg.neutral[0],
  },
  googlePressed: { backgroundColor: tc.bg.neutral[50] },
  googleText: { color: tc.fg.neutral[900], fontFamily: "Inter_600SemiBold", fontSize: 15 },
  forgot: { alignSelf: "flex-end", marginTop: -tokens.spacing.sm },
  switchRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5 },
  switchCopy: { color: tc.fg.neutral[600], fontFamily: "Inter_400Regular", fontSize: 14 },
  switchLink: { color: tc.fg.navy[700], fontFamily: "Inter_600SemiBold", fontSize: 14 },
}));
