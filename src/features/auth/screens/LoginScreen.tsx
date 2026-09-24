import { zodResolver } from "@hookform/resolvers/zod";
import { router, useLocalSearchParams } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { PasswordField } from "@/components/ui/PasswordField";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { TextField } from "@/components/ui/TextField";
import { authApi } from "@/features/auth/api";
import { ApiError } from "@/lib/api-client";
import { loginSchema, type LoginFormValues } from "@/lib/validation/auth-schemas";
import { useAuthStore } from "@/store/auth-store";
import { tokens } from "@/theme/tokens";

export function LoginScreen() {
  const params = useLocalSearchParams<{ email?: string; registered?: string; verified?: string }>();
  const setSession = useAuthStore((state) => state.setSession);
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: params.email ?? "", password: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const session = await authApi.login(values);
      setSession(session);
      router.replace("/");
    } catch (error) {
      setError("root", { message: readableAuthError(error) });
    }
  });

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

          <PrimaryButton label="Sign in" onPress={() => void onSubmit()} isLoading={isSubmitting} />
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

function readableAuthError(error: unknown) {
  return error instanceof ApiError ? error.message : "We could not sign you in. Check your connection and try again.";
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.neutral[0] },
  flex: { flex: 1 },
  content: { flexGrow: 1, justifyContent: "center", paddingHorizontal: tokens.spacing.md, paddingVertical: tokens.spacing.xl, gap: tokens.spacing.md },
  hero: { marginBottom: tokens.spacing.md, gap: tokens.spacing.sm },
  brand: { color: tokens.color.navy[700], fontFamily: "Inter_800ExtraBold", fontSize: 23 },
  brandAccent: { color: tokens.color.amber[600] },
  title: { color: tokens.color.neutral[900], fontFamily: "Inter_700Bold", fontSize: 34, lineHeight: 42 },
  subtitle: { maxWidth: 360, color: tokens.color.neutral[600], fontFamily: "Inter_400Regular", fontSize: 15, lineHeight: 22 },
  success: {
    paddingHorizontal: 12, paddingVertical: 10, borderRadius: tokens.radius.small,
    color: tokens.color.success[600], backgroundColor: tokens.color.success[50],
    fontFamily: "Inter_400Regular", fontSize: 13, lineHeight: 19,
  },
  formError: {
    paddingHorizontal: 12, paddingVertical: 10, borderRadius: tokens.radius.small,
    color: tokens.color.danger, backgroundColor: tokens.color.amber[50],
    fontFamily: "Inter_400Regular", fontSize: 13, lineHeight: 19,
  },
  switchRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5 },
  switchCopy: { color: tokens.color.neutral[600], fontFamily: "Inter_400Regular", fontSize: 14 },
  switchLink: { color: tokens.color.navy[700], fontFamily: "Inter_600SemiBold", fontSize: 14 },
});
