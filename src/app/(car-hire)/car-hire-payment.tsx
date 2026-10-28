import { router } from "expo-router";
import { useMutation } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { Alert, AppState, Image, Pressable, ScrollView, View } from "react-native";
import { Icon, Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

import { tokens } from "@/theme/tokens";

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from "@/theme/typography";
import { carHireApi, carImage } from "@/features/car-hire/api";
import { useCarHireStore } from "@/store/car-hire-store";
import { paymentReturnUrl } from "@/lib/payment-return";
import { PaystackCheckout } from "@/features/payment/paystack-checkout";

export default function CarHirePaymentScreen() {
  const tc = useColors();
  const styles = useStyles();
  const [paymentMethod, setPaymentMethod] = useState<"bank" | "card">("bank");
  const car = useCarHireStore((state) => state.selectedCar);
  const booking = useCarHireStore((state) => state.booking);
  const reference = useCarHireStore((state) => state.paymentReference);
  const setReference = useCarHireStore((state) => state.setPaymentReference);
  // Paystack opens inside the app; it closes by itself when Paystack sends the customer back.
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [lastCheckoutUrl, setLastCheckoutUrl] = useState<string | null>(null);
  const [checkCount, setCheckCount] = useState(0);
  const amount = Number(String(booking?.totalPrice ?? "0").replace(/[^0-9.-]/g, "")) || 0;
  const payment = useMutation({
    mutationFn: async () => {
      if (!booking) throw new Error("Booking details are missing.");
      if (reference) {
        const result = await carHireApi.paymentStatus(reference);
        // Not finished yet: open the same checkout again so the customer can complete it.
        if (lastCheckoutUrl && !["success", "failed", "abandoned", "reversed"].includes(result.status)) {
          setCheckoutUrl(lastCheckoutUrl);
          return { kind: "opened" as const };
        }
        return { kind: "status" as const, result };
      }
      const initialized = await carHireApi.initializePayment(
        booking._id,
        paymentMethod === "bank" ? "Bank transfer" : "Debit or credit card",
        paymentReturnUrl("car-hire-payment"),
      );
      setReference(initialized.reference);
      setLastCheckoutUrl(initialized.authorizationUrl);
      setCheckoutUrl(initialized.authorizationUrl);
      return { kind: "opened" as const };
    },
    onSuccess: (result) => {
      if (result.kind === "status") {
        if (result.result.status === "success") router.replace("/car-hire-booked");
        else if (["failed", "abandoned", "reversed"].includes(result.result.status)) {
          // The last checkout can no longer complete; the next tap opens a fresh one.
          setReference(null);
          setLastCheckoutUrl(null);
          Alert.alert("Payment didn't go through", "Nothing was charged. Tap pay to try again.");
        } else Alert.alert("Payment not confirmed", "Complete the Paystack payment, then check again.");
      }
    },
    onError: (error) => Alert.alert("Payment failed", error.message),
  });

  // Back from Paystack (the return page reopens this screen, or the customer switches back to the app):
  // check the payment quietly and move on as soon as it has gone through.
  useEffect(() => {
    if (!reference) return undefined;
    let done = false;
    const check = () => {
      if (done) return;
      void carHireApi.paymentStatus(reference).then((result) => {
        if (!done && result.status === "success") { done = true; router.replace("/car-hire-booked"); }
      }).catch(() => undefined);
    };
    check();
    const subscription = AppState.addEventListener("change", (state) => { if (state === "active") check(); });
    // While the in-app checkout is open (and after it closes), keep checking so the screen moves on
    // as soon as Paystack confirms.
    const timer = checkoutUrl || checkCount > 0 ? setInterval(check, 4000) : null;
    return () => { done = true; subscription.remove(); if (timer) clearInterval(timer); };
  }, [reference, checkoutUrl, checkCount]);

  if (!booking || !car) {
    return <SafeAreaView style={styles.screen}><View style={styles.missing}><Text>No active car booking was found.</Text><Pressable onPress={() => router.replace("/")}><Text style={styles.link}>Choose a car</Text></Pressable></View></SafeAreaView>;
  }

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <StatusBar style={tc.dark ? "light" : "dark"} />
      <PaystackCheckout
        url={checkoutUrl}
        returnUrl={paymentReturnUrl("car-hire-payment")}
        onClose={() => { setCheckoutUrl(null); setCheckCount((count) => count + 1); }}
      />
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => router.back()}
        >
          <Icon
            source="arrow-left"
            size={29}
            color={tc.fg.neutral[900]}
          />
        </Pressable>
        <Text style={styles.headerTitle}>Confirm and pay</Text>
      </View>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Image
          source={{ uri: carImage(car) }}
          style={styles.carImage}
          resizeMode="cover"
        />
        <Text style={styles.sectionTitle}>Trip summary</Text>
        <View style={styles.card}>
          <SummaryRow label="Car" value={booking.itemName} />
          <SummaryRow label="Driver" value={booking.driverName || car.driverName || "Assigned by owner"} />
          <SummaryRow label="Route" value={`${booking.pickupAddress || "Pickup"} → ${booking.destinationAddress || "Destination"}`} />
          <SummaryRow label="Pickup" value={new Date(booking.checkIn).toLocaleString()} />
          <SummaryRow label="Duration" value={`${booking.durationValue || 1} ${booking.durationUnit || "day"}${(booking.durationValue || 1) === 1 ? "" : "s"}`} />
        </View>
        <Text style={styles.sectionTitle}>Total</Text>
        <View style={styles.totalCard}>
          <Text style={styles.total}>₦{amount.toLocaleString()}</Text>
          <Text style={styles.totalCaption}>
            Final price calculated securely by AirGo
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
          subtitle="Paystack secured"
          selected={paymentMethod === "card"}
          onPress={() => setPaymentMethod("card")}
        />
        <View style={styles.escrow}>
          <Icon
            source="shield-check-outline"
            size={19}
            color={tc.fg.neutral[500]}
          />
          <Text style={styles.escrowText}>
            Held in escrow · released to the vehicle partner after your hire starts
          </Text>
        </View>
      </ScrollView>
      <View style={styles.footer}>
        <Pressable
          accessibilityRole="button"
          onPress={() => payment.mutate()}
          disabled={payment.isPending}
          style={[styles.payButton, payment.isPending && styles.disabled]}
        >
          <Text style={styles.payText}>
            {payment.isPending ? "Please wait…" : reference ? "Check payment status" : `Pay ₦${amount.toLocaleString()}`}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  const styles = useStyles();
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
  const tc = useColors();
  const styles = useStyles();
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
        color={selected ? tc.fg.navy[700] : tc.fg.neutral[500]}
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

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, backgroundColor: tc.bg.neutral[50] },
  header: {
    height: 70,
    paddingHorizontal: 32,
    flexDirection: "row",
    alignItems: "center",
    gap: 30,
    backgroundColor: tc.bg.neutral[0],
    borderBottomWidth: 1,
    borderBottomColor: tc.bg.neutral[200],
  },
  headerTitle: {
    fontFamily: fontFamily.medium,
    fontSize: 20,
    color: tc.fg.neutral[900],
  },
  content: { padding: 32, paddingBottom: 36 },
  carImage: { width: "100%", height: 140, borderRadius: 12 },
  sectionTitle: {
    marginTop: 9,
    marginBottom: 10,
    fontFamily: fontFamily.bold,
    fontSize: 20,
    color: tc.fg.neutral[900],
  },
  card: {
    backgroundColor: tc.bg.neutral[0],
    borderRadius: 24,
    padding: 20,
    gap: 10,
  },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 16 },
  label: {
    fontFamily: fontFamily.regular,
    fontSize: 15,
    color: tc.fg.neutral[500],
  },
  value: {
    flex: 1,
    textAlign: "right",
    fontFamily: fontFamily.regular,
    fontSize: 15,
    color: tc.fg.neutral[900],
  },
  totalCard: {
    borderRadius: 24,
    backgroundColor: tc.bg.navy[700],
    alignItems: "center",
    paddingVertical: 20,
  },
  total: {
    fontFamily: fontFamily.bold,
    fontSize: 27,
    color: tc.fg.neutral[0],
  },
  totalCaption: {
    marginTop: 9,
    fontFamily: fontFamily.regular,
    fontSize: 13,
    color: tc.fg.neutral[0],
  },
  payment: {
    minHeight: 92,
    marginBottom: 8,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: tc.bg.neutral[200],
    backgroundColor: tc.bg.neutral[0],
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  selected: {
    borderWidth: 2,
    borderColor: tc.bg.navy[700],
    backgroundColor: tc.bg.navy[50],
  },
  paymentCopy: { flex: 1 },
  paymentTitle: {
    fontFamily: fontFamily.medium,
    fontSize: 15,
    color: tc.fg.neutral[900],
  },
  paymentSubtitle: {
    marginTop: 4,
    fontFamily: fontFamily.regular,
    fontSize: 13,
    color: tc.fg.neutral[500],
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 22,
    borderWidth: 5,
    borderColor: tc.bg.neutral[300],
    alignItems: "center",
    justifyContent: "center",
  },
  radioSelected: {
    borderColor: tc.bg.navy[700],
    backgroundColor: tc.bg.navy[700],
  },
  radioDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: tc.bg.neutral[0],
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
    color: tc.fg.neutral[500],
  },
  footer: {
    padding: 28,
    backgroundColor: tc.bg.neutral[0],
    borderTopWidth: 1,
    borderTopColor: tc.bg.neutral[200],
  },
  payButton: {
    height: 44,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tc.bg.amber[400],
  },
  payText: {
    fontFamily: fontFamily.medium,
    fontSize: 18,
    color: tokens.color.neutral[900] /* text on amber stays dark in both themes */,
  },
  disabled: { opacity: 0.6 },
  missing: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16 },
  link: { color: tc.fg.navy[700], fontFamily: fontFamily.medium },
}));
