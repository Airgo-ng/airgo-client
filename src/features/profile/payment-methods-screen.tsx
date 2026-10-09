import { router } from "expo-router";
import { Linking, Pressable, Text, View } from "react-native";
import { Icon } from "react-native-paper";

import { Screen } from "@/components/ui/screen";
import { tokens } from "@/theme/tokens";

import { makeStyles, useColors } from "@/theme/use-colors";

const METHODS = [
  { icon: "credit-card-outline", title: "Debit or credit card", detail: "Visa, Mastercard and Verve" },
  { icon: "bank-outline", title: "Bank transfer", detail: "Pay from any Nigerian bank account" },
  { icon: "cellphone", title: "USSD", detail: "GTBank customers only (*737#)" },
  { icon: "cash", title: "Cash", detail: "Rides and deliveries: pay your driver or rider directly" },
];

/**
 * Airgo doesn't keep cards on file: every payment is made on Paystack's secure checkout,
 * so this screen explains the options rather than listing saved cards.
 */
export function PaymentMethodsScreen() {
  const styles = useStyles();
  const tc = useColors();
  return (
    <Screen title="Payment methods" onBack={() => router.back()}>
      <Text style={styles.lead}>
        You choose how to pay each time you book. Stays and car hire are paid in the app through Paystack, and Airgo never stores your card details. Rides and deliveries are paid to your driver or rider directly, in cash or by transfer.
      </Text>
      <View style={styles.card}>
        {METHODS.map((method, index) => (
          <View key={method.title} style={[styles.row, index > 0 && styles.rowBorder]}>
            <Icon source={method.icon} size={22} color={tc.fg.navy[700]} />
            <View style={styles.copy}>
              <Text style={styles.title}>{method.title}</Text>
              <Text style={styles.detail}>{method.detail}</Text>
            </View>
          </View>
        ))}
      </View>
      <View style={styles.note}>
        <Icon source="shield-check-outline" size={20} color={tc.fg.navy[700]} />
        <Text style={styles.noteText}>
          For stays and car hire, Airgo holds your payment in escrow and only releases it to the host or car owner once your booking starts.
        </Text>
      </View>
      <Pressable accessibilityRole="link" onPress={() => void Linking.openURL("https://airgo.ng/escrow")}>
        <Text style={styles.link}>How escrow protects you</Text>
      </Pressable>
    </Screen>
  );
}

const useStyles = makeStyles((tc) => ({
  lead: { color: tc.fg.neutral[600], fontFamily: "Inter_400Regular", fontSize: 15, lineHeight: 22 },
  card: { borderRadius: tokens.radius.small, borderWidth: 1, borderColor: tc.bg.neutral[200], backgroundColor: tc.bg.neutral[0] },
  row: { flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 16, paddingVertical: 14 },
  rowBorder: { borderTopWidth: 1, borderTopColor: tc.bg.neutral[200] },
  copy: { flex: 1, gap: 2 },
  title: { color: tc.fg.neutral[900], fontFamily: "Inter_600SemiBold", fontSize: 15 },
  detail: { color: tc.fg.neutral[500], fontFamily: "Inter_400Regular", fontSize: 13 },
  note: { flexDirection: "row", gap: 10, padding: 14, borderRadius: tokens.radius.small, backgroundColor: tc.bg.navy[50] },
  noteText: { flex: 1, color: tc.fg.neutral[900], fontFamily: "Inter_400Regular", fontSize: 13, lineHeight: 19 },
  link: { color: tc.fg.navy[700], fontFamily: "Inter_600SemiBold", fontSize: 14 },
}));
