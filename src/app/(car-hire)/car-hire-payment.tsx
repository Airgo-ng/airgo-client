import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Icon, Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

import { tokens } from "@/theme/tokens";
import { fontFamily } from "@/theme/typography";

const carImage =
  "https://images.unsplash.com/photo-1520031441872-265e4ff70366?auto=format&fit=crop&w=1200&q=90";

export default function CarHirePaymentScreen() {
  const [paymentMethod, setPaymentMethod] = useState<"bank" | "card">("bank");

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => router.back()}
        >
          <Icon
            source="arrow-left"
            size={29}
            color={tokens.color.neutral[900]}
          />
        </Pressable>
        <Text style={styles.headerTitle}>Confirm and pay</Text>
      </View>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Image
          source={{ uri: carImage }}
          style={styles.carImage}
          resizeMode="cover"
        />
        <Text style={styles.sectionTitle}>Trip summary</Text>
        <View style={styles.card}>
          <SummaryRow label="Car" value="Mercedes-Benz G-Class" />
          <SummaryRow label="Driver" value="David Okonkwo" />
          <SummaryRow label="Route" value="Wuse 2, Abuja → Kaduna" />
          <SummaryRow label="Pickup" value="Fri, 19 Sep 2026 · 8:00 AM" />
          <SummaryRow label="Duration" value="3 days" />
        </View>
        <Text style={styles.sectionTitle}>Total</Text>
        <View style={styles.totalCard}>
          <Text style={styles.total}>₦299,700</Text>
          <Text style={styles.totalCaption}>
            ₦270,000 hire + ₦29,700 Airgo fee (11%)
          </Text>
        </View>
        <Text style={styles.sectionTitle}>Pay with</Text>
        <PaymentOption
          icon="bank"
          title="Bank transfer"
          subtitle="Paystack secured"
          selected={paymentMethod === "bank"}
          onPress={() => setPaymentMethod("bank")}
        />
        <PaymentOption
          icon="credit-card-outline"
          title="Debit card"
          subtitle="Visa ending 4417"
          selected={paymentMethod === "card"}
          onPress={() => setPaymentMethod("card")}
        />
        <View style={styles.escrow}>
          <Icon
            source="shield-check-outline"
            size={19}
            color={tokens.color.neutral[500]}
          />
          <Text style={styles.escrowText}>
            Held in escrow · released to Victor 1 hour after your hire starts
          </Text>
        </View>
      </ScrollView>
      <View style={styles.footer}>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/car-hire-booked")}
          style={styles.payButton}
        >
          <Text style={styles.payText}>Pay ₦299,700</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}
function PaymentOption({
  icon,
  title,
  subtitle,
  selected = false,
  onPress,
}: {
  icon: string;
  title: string;
  subtitle: string;
  selected?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.payment, selected && styles.selected]}
    >
      <Icon
        source={icon}
        size={19}
        color={selected ? tokens.color.navy[700] : tokens.color.neutral[500]}
      />
      <View style={styles.paymentCopy}>
        <Text style={styles.paymentTitle}>{title}</Text>
        <Text style={styles.paymentSubtitle}>{subtitle}</Text>
      </View>
      <View style={[styles.radio, selected && styles.radioSelected]}>
        {selected ? <View style={styles.radioDot} /> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.neutral[50] },
  header: {
    height: 70,
    paddingHorizontal: 32,
    flexDirection: "row",
    alignItems: "center",
    gap: 30,
    backgroundColor: tokens.color.neutral[0],
    borderBottomWidth: 1,
    borderBottomColor: tokens.color.neutral[200],
  },
  headerTitle: {
    fontFamily: fontFamily.medium,
    fontSize: 20,
    color: tokens.color.neutral[900],
  },
  content: { padding: 32, paddingBottom: 36 },
  carImage: { width: "100%", height: 140, borderRadius: 12 },
  sectionTitle: {
    marginTop: 9,
    marginBottom: 10,
    fontFamily: fontFamily.bold,
    fontSize: 20,
    color: tokens.color.neutral[900],
  },
  card: {
    backgroundColor: tokens.color.neutral[0],
    borderRadius: 24,
    padding: 20,
    gap: 10,
  },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 16 },
  label: {
    fontFamily: fontFamily.regular,
    fontSize: 15,
    color: tokens.color.neutral[500],
  },
  value: {
    flex: 1,
    textAlign: "right",
    fontFamily: fontFamily.regular,
    fontSize: 15,
    color: tokens.color.neutral[900],
  },
  totalCard: {
    borderRadius: 24,
    backgroundColor: tokens.color.navy[700],
    alignItems: "center",
    paddingVertical: 20,
  },
  total: {
    fontFamily: fontFamily.bold,
    fontSize: 27,
    color: tokens.color.neutral[0],
  },
  totalCaption: {
    marginTop: 9,
    fontFamily: fontFamily.regular,
    fontSize: 13,
    color: tokens.color.neutral[0],
  },
  payment: {
    minHeight: 92,
    marginBottom: 8,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: tokens.color.neutral[200],
    backgroundColor: tokens.color.neutral[0],
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  selected: {
    borderWidth: 2,
    borderColor: tokens.color.navy[700],
    backgroundColor: tokens.color.navy[50],
  },
  paymentCopy: { flex: 1 },
  paymentTitle: {
    fontFamily: fontFamily.medium,
    fontSize: 15,
    color: tokens.color.neutral[900],
  },
  paymentSubtitle: {
    marginTop: 4,
    fontFamily: fontFamily.regular,
    fontSize: 13,
    color: tokens.color.neutral[500],
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 22,
    borderWidth: 5,
    borderColor: tokens.color.neutral[300],
    alignItems: "center",
    justifyContent: "center",
  },
  radioSelected: {
    borderColor: tokens.color.navy[700],
    backgroundColor: tokens.color.navy[700],
  },
  radioDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: tokens.color.neutral[0],
  },
  escrow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 4,
  },
  escrowText: {
    flex: 1,
    fontFamily: fontFamily.regular,
    fontSize: 13,
    color: tokens.color.neutral[500],
  },
  footer: {
    padding: 28,
    backgroundColor: tokens.color.neutral[0],
    borderTopWidth: 1,
    borderTopColor: tokens.color.neutral[200],
  },
  payButton: {
    height: 44,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tokens.color.amber[400],
  },
  payText: {
    fontFamily: fontFamily.medium,
    fontSize: 18,
    color: tokens.color.neutral[900],
  },
});
