import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { PasswordField } from "@/components/ui/PasswordField";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { StepProgress } from "@/components/ui/StepProgress";
import { TextField } from "@/components/ui/TextField";
import { BankAccountBanner } from "@/features/auth/components/BankAccountBanner";
import { BankSelectField } from "@/features/auth/components/BankSelectField";
import { useResolveBankAccount } from "@/features/auth/hooks/use-resolve-bank-account";
import {
  registerStepOneSchema,
  type RegisterStepOneFormValues,
} from "@/lib/validation/auth-schemas";
import { useRegistrationStore } from "@/store/registration-store";
import { tokens } from "@/theme/tokens";

export function RegisterScreen() {
  const draft = useRegistrationStore((state) => state.draft);
  const setStepOne = useRegistrationStore((state) => state.setStepOne);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RegisterStepOneFormValues>({
    resolver: zodResolver(registerStepOneSchema),
    defaultValues: {
      email: draft.email ?? "",
      password: draft.password ?? "",
      confirmPassword: draft.password ?? "",
      name: draft.name ?? "",
      phone: draft.phone ?? "",
      city: draft.city ?? "",
      bankCode: draft.bankCode ?? "",
      bankName: draft.bankName ?? "",
      accountNumber: draft.accountNumber ?? "",
      accountName: draft.accountName ?? "",
    },
  });

  const accountNumber = watch("accountNumber");
  const bankCode = watch("bankCode");
  const { accountName, isResolving, errorMessage } = useResolveBankAccount({
    accountNumber: accountNumber ?? "",
    bankCode: bankCode ?? "",
  });

  // Feed the resolved account name back into the form so it's validated
  // and included in the submitted payload.
  useEffect(() => {
    if (accountName)
      setValue("accountName", accountName, { shouldValidate: true });
  }, [accountName, setValue]);

  const onSubmit = handleSubmit((values) => {
    setStepOne(values);
    // Next: business-type selection + document upload (step 2/3), then the
    // final step calls authApi.register with the accumulated draft.
    // router.push("/(auth)/register-business");
  });

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={16}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <ScreenHeader onBack={() => router.back()} />
          <StepProgress totalSteps={3} currentStep={1} />

          <View style={styles.heading}>
            <Text style={styles.title}>Create your account</Text>
            <Text style={styles.subtitle}>
              One form. Everything Airgo needs to set you up and pay you.
            </Text>
          </View>

          <Controller
            control={control}
            name="email"
            render={({ field }) => (
              <TextField
                label="Email"
                placeholder="you@email.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={errors.email?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field }) => (
              <PasswordField
                label="Password"
                placeholder="At least 8 characters"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={errors.password?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="confirmPassword"
            render={({ field }) => (
              <PasswordField
                label="Confirm password"
                placeholder="Repeat your password"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={errors.confirmPassword?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="name"
            render={({ field }) => (
              <TextField
                label="Full name"
                placeholder="As it appears on your ID"
                autoCapitalize="words"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={errors.name?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="phone"
            render={({ field }) => (
              <TextField
                label="Phone number"
                placeholder="0803 123 4567"
                keyboardType="phone-pad"
                autoComplete="tel"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={errors.phone?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="city"
            render={({ field }) => (
              <TextField
                label="City"
                placeholder="Abuja"
                autoCapitalize="words"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={errors.city?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="bankCode"
            render={({ field }) => (
              <BankSelectField
                value={field.value}
                onSelect={(bank) => {
                  field.onChange(bank.code);
                  setValue("bankName", bank.name);
                }}
                error={errors.bankCode?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="accountNumber"
            render={({ field }) => (
              <TextField
                label="Account number"
                placeholder="10 digits"
                keyboardType="number-pad"
                maxLength={10}
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={errors.accountNumber?.message}
              />
            )}
          />

          <BankAccountBanner
            accountName={accountName}
            isResolving={isResolving}
            errorMessage={errors.accountName?.message ?? errorMessage}
          />

          <View style={styles.submit}>
            <PrimaryButton
              label="Continue"
              onPress={onSubmit}
              isLoading={isSubmitting}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.neutral[0] },
  flex: { flex: 1 },
  content: {
    paddingHorizontal: tokens.spacing.md,
    paddingBottom: tokens.spacing.xl,
    gap: tokens.spacing.md,
  },
  heading: { gap: tokens.spacing.xs, marginTop: tokens.spacing.sm },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    color: tokens.color.neutral[900],
  },
  subtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    lineHeight: 21,
    color: tokens.color.neutral[600],
  },
  submit: { marginTop: tokens.spacing.sm },
});
