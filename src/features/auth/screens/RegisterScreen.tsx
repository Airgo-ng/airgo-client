import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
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
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { TextField } from "@/components/ui/TextField";
import { authApi } from "@/features/auth/api";
import { ApiError } from "@/lib/api-client";
import {
  signupSchema,
  type SignupFormValues,
} from "@/lib/validation/auth-schemas";
import { tokens } from "@/theme/tokens";

import { makeStyles } from '@/theme/use-colors';

export function RegisterScreen() {
  const styles = useStyles();
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: "", email: "", phone: "", password: "", confirmPassword: "" },
  });

  const onSubmit = handleSubmit(async ({ confirmPassword: _confirmPassword, ...values }) => {
    try {
      await authApi.registerClient(values);
      router.replace({
        pathname: "/(auth)/verify-email",
        params: { email: values.email.trim().toLowerCase() },
      });
    } catch (error) {
      setError("root", { message: readableAuthError(error, "We could not create your account. Try again.") });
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
          <ScreenHeader onBack={() => router.back()} />
          <View style={styles.brandRow}>
            <Text style={styles.brand}>Airgo<Text style={styles.brandAccent}>.ng</Text></Text>
          </View>
          <View style={styles.heading}>
            <Text style={styles.title}>Create your account</Text>
            <Text style={styles.subtitle}>Book stays and rides with one secure Airgo account.</Text>
          </View>

          {errors.root?.message ? (
            <Text accessibilityRole="alert" style={styles.formError}>{errors.root.message}</Text>
          ) : null}

          <Controller control={control} name="name" render={({ field }) => (
            <TextField
              label="Full name"
              placeholder="Your full name"
              autoCapitalize="words"
              autoComplete="name"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={errors.name?.message}
            />
          )} />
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
          <Controller control={control} name="phone" render={({ field }) => (
            <TextField
              label="Phone number"
              placeholder="08031234567"
              keyboardType="phone-pad"
              autoComplete="tel"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={errors.phone?.message}
            />
          )} />
          <Controller control={control} name="password" render={({ field }) => (
            <PasswordField
              label="Password"
              placeholder="At least 8 characters"
              autoComplete="new-password"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={errors.password?.message}
            />
          )} />
          <Controller control={control} name="confirmPassword" render={({ field }) => (
            <PasswordField
              label="Confirm password"
              placeholder="Repeat your password"
              autoComplete="new-password"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={errors.confirmPassword?.message}
              onSubmitEditing={() => void onSubmit()}
            />
          )} />

          <PrimaryButton label="Create account" onPress={() => void onSubmit()} isLoading={isSubmitting} />
          <View style={styles.switchRow}>
            <Text style={styles.switchCopy}>Already have an account?</Text>
            <Pressable accessibilityRole="link" onPress={() => router.replace("/(auth)/login")}>
              <Text style={styles.switchLink}>Sign in</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function readableAuthError(error: unknown, fallback: string) {
  return error instanceof ApiError ? error.message : fallback;
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, backgroundColor: tc.bg.neutral[0] },
  flex: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: tokens.spacing.md, paddingBottom: tokens.spacing.xl, gap: tokens.spacing.md },
  brandRow: { marginTop: tokens.spacing.xs },
  brand: { color: tc.fg.navy[700], fontFamily: "Inter_800ExtraBold", fontSize: 20 },
  brandAccent: { color: tc.fg.amber[600] },
  heading: { gap: tokens.spacing.xs, marginBottom: tokens.spacing.xs },
  title: { color: tc.fg.neutral[900], fontFamily: "Inter_700Bold", fontSize: 30, lineHeight: 38 },
  subtitle: { color: tc.fg.neutral[600], fontFamily: "Inter_400Regular", fontSize: 15, lineHeight: 22 },
  formError: {
    paddingHorizontal: 12, paddingVertical: 10, borderRadius: tokens.radius.small,
    color: tc.fg.danger, backgroundColor: tc.bg.amber[50],
    fontFamily: "Inter_400Regular", fontSize: 13, lineHeight: 19,
  },
  switchRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5 },
  switchCopy: { color: tc.fg.neutral[600], fontFamily: "Inter_400Regular", fontSize: 14 },
  switchLink: { color: tc.fg.navy[700], fontFamily: "Inter_600SemiBold", fontSize: 14 },
}));
