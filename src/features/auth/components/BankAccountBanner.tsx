import { CheckCircle2, Loader2 } from "lucide-react-native";
import { Text, View } from "react-native";

import { tokens } from "@/theme/tokens";

import { makeStyles, useColors } from '@/theme/use-colors';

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
  const tc = useColors();
  const styles = useStyles();
  if (!accountName && !isResolving && !errorMessage) {
    return (
      <View style={[styles.banner, styles.neutral]}>
        <CheckCircle2 size={18} color={tc.fg.neutral[400]} />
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
        <Loader2 size={18} color={tc.fg.success[600]} />
      ) : (
        <CheckCircle2 size={18} color={tc.fg.success[600]} />
      )}
      <Text style={styles.successText}>
        {isResolving ? "Resolving account…" : accountName}
      </Text>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: tokens.spacing.sm,
    borderRadius: tokens.radius.small,
    padding: tokens.spacing.md,
  },
  neutral: { backgroundColor: tc.bg.neutral[50] },
  neutralText: {
    flex: 1,
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: tc.fg.neutral[600],
  },
  success: { backgroundColor: tc.bg.success[50] },
  successText: {
    flex: 1,
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: tc.fg.success[600],
  },
  error: { backgroundColor: tc.bg.dangerSubtle },
  errorText: {
    flex: 1,
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: tc.fg.danger,
  },
}));
