import { router } from "expo-router";
import { ShieldCheck, User, Wallet } from "lucide-react-native";
import type { ComponentType } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { SecondaryButton } from "@/components/ui/SecondaryButton";
import { tokens } from "@/theme/tokens";

const BENEFITS: Array<{
  icon: ComponentType<{ size: number; color: string }>;
  title: string;
  body: string;
}> = [
  {
    icon: ShieldCheck,
    title: "You always get paid",
    body: "Airgo holds every payment in escrow and releases it when the job is done.",
  },
  {
    icon: Wallet,
    title: "One balance",
    body: "Money from stays, rides and hire arrives in a single payout.",
  },
  {
    icon: User,
    title: "You stay in control",
    body: "Set your own prices and accept only the jobs you want.",
  },
];

export function PartnerIntroScreen() {
  return (
    <SafeAreaView style={styles.screen} edges={["bottom"]}>
      <View style={styles.hero}>
        <Text style={styles.brand}>
          Airgo<Text style={styles.brandAccent}>.ng</Text>
        </Text>
        <Text style={styles.title}>Earn with Airgo</Text>
        <Text style={styles.subtitle}>
          List a property, drive, or hire out your vehicles. One app, one
          payout.
        </Text>
      </View>

      <View style={styles.benefits}>
        {BENEFITS.map(({ icon: Icon, title, body }) => (
          <View key={title} style={styles.benefitRow}>
            <View style={styles.benefitIcon}>
              <Icon size={20} color={tokens.color.navy[700]} />
            </View>
            <View style={styles.benefitText}>
              <Text style={styles.benefitTitle}>{title}</Text>
              <Text style={styles.benefitBody}>{body}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.actions}>
        <PrimaryButton
          label="Become a partner"
          onPress={() => router.push("/(auth)/register")}
        />
        <SecondaryButton
          label="I already have an account"
        //   onPress={() => router.push("/(auth)/login")}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.neutral[0] },
  hero: {
    backgroundColor: tokens.color.navy[900],
    paddingTop: tokens.spacing.xxl,
    paddingHorizontal: tokens.spacing.md,
    paddingBottom: tokens.spacing.xl,
    gap: tokens.spacing.sm,
  },
  brand: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    color: tokens.color.neutral[0],
  },
  brandAccent: { color: tokens.color.amber[400] },
  title: {
    fontFamily: "Inter_800ExtraBold",
    fontSize: 36,
    color: tokens.color.neutral[0],
  },
  subtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    lineHeight: 22,
    color: tokens.color.navy[100],
  },
  benefits: {
    flex: 1,
    paddingHorizontal: tokens.spacing.md,
    paddingTop: tokens.spacing.xl,
    gap: tokens.spacing.lg,
  },
  benefitRow: { flexDirection: "row", gap: tokens.spacing.md },
  benefitIcon: {
    width: 44,
    height: 44,
    borderRadius: tokens.radius.medium,
    backgroundColor: tokens.color.navy[50],
    alignItems: "center",
    justifyContent: "center",
  },
  benefitText: { flex: 1, gap: 4 },
  benefitTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 17,
    color: tokens.color.neutral[900],
  },
  benefitBody: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    lineHeight: 20,
    color: tokens.color.neutral[600],
  },
  actions: {
    paddingHorizontal: tokens.spacing.md,
    paddingBottom: tokens.spacing.md,
    gap: tokens.spacing.sm,
  },
});
