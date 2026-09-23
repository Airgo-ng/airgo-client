import { CheckCircle2, Loader2 } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";

import { tokens } from "@/theme/tokens";

type BankAccountBannerProps = {
  accountName?: string;
  isResolving: boolean;
  errorMessage?: string;
};

export function BankAccountBanner({
  accountName,
  isResolving,
  errorMessage,
}: BankAccountBannerProps) {
  if (!accountName && !isResolving && !errorMessage) {
    return (
      <View style={[styles.banner, styles.neutral]}>
        <CheckCircle2 size={18} color={tokens.color.neutral[400]} />
        <Text style={styles.neutralText}>
          Your account name appears here once the number is entered
        </Text>
      </View>
    );
  }

  if (errorMessage) {
    return (
      <View style={[styles.banner, styles.error]}>
        <Text style={styles.errorText}>{errorMessage}</Text>
      </View>
    );
  }

  return (
    <View style={[styles.banner, styles.success]}>
      {isResolving ? (
        <Loader2 size={18} color={tokens.color.success[600]} />
      ) : (
        <CheckCircle2 size={18} color={tokens.color.success[600]} />
      )}
      <Text style={styles.successText}>
        {isResolving ? "Resolving account…" : accountName}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing.sm,
    borderRadius: tokens.radius.small,
    padding: tokens.spacing.md,
  },
  neutral: { backgroundColor: tokens.color.neutral[50] },
  neutralText: {
    flex: 1,
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: tokens.color.neutral[600],
  },
  success: { backgroundColor: tokens.color.success[50] },
  successText: {
    flex: 1,
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: tokens.color.success[600],
  },
  error: { backgroundColor: "#FBEAEA" },
  errorText: {
    flex: 1,
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: tokens.color.danger,
  },
});
