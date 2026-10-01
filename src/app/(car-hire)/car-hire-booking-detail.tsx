import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, Image, Linking, Pressable, ScrollView, View } from "react-native";
import { Icon, Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

import { tokens } from "@/theme/tokens";

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from "@/theme/typography";
import { carHireApi, carImage, type CarHireBooking } from "@/features/car-hire/api";
import { useCarHireStore } from "@/store/car-hire-store";

export default function CarHireBookingDetailScreen() {
  const tc = useColors();
  const styles = useStyles();
  const storedBooking = useCarHireStore((state) => state.booking);
  const setBooking = useCarHireStore((state) => state.setBooking);
  const car = useCarHireStore((state) => state.selectedCar);
  const queryClient = useQueryClient();
  // Always show the latest status from the server, not the copy saved when the booking was made.
  const { data: freshBooking } = useQuery({
    queryKey: ["car-hire-booking", storedBooking?._id],
    queryFn: () => carHireApi.getBooking(storedBooking!._id),
    enabled: !!storedBooking?._id,
  });
  const booking = freshBooking ?? storedBooking;
  const withdraw = useMutation({
    mutationFn: () => carHireApi.answerOffer(booking!._id, false),
    onSuccess: async () => {
      const updated = await carHireApi.getBooking(booking!._id);
      setBooking(updated);
      await queryClient.invalidateQueries({ queryKey: ["car-hire-booking", booking!._id] });
      Alert.alert("Booking cancelled", "Your car hire request has been cancelled. You were not charged.");
    },
    onError: (error) =>
      Alert.alert("Could not cancel", error instanceof Error ? error.message : "Please try again."),
  });
  const amount = Number(String(booking?.totalPrice ?? "0").replace(/[^0-9.-]/g, "")) || 0;
  if (!booking || !car) {
    return <SafeAreaView style={styles.screen}><View style={styles.missing}><Text>No car booking selected.</Text></View></SafeAreaView>;
  }
  const reference = "AGO-CH" + booking._id.slice(-6).toUpperCase();
  const stage = cancelStage(booking);
  const onCancel = () => {
    if (stage === "free") {
      Alert.alert("Cancel this car hire?", "You haven't paid yet, so nothing will be charged.", [
        { text: "Keep booking", style: "cancel" },
        { text: "Cancel booking", style: "destructive", onPress: () => withdraw.mutate() },
      ]);
      return;
    }
    Alert.alert(
      "Cancel a paid car hire",
      "Paid car hires are cancelled by our support team. Your money stays in escrow and is not released to the owner while we sort it out.",
      [
        { text: "Keep booking", style: "cancel" },
        {
          text: "Contact support",
          onPress: () =>
            Linking.openURL(
              `mailto:support@airgo.ng?subject=${encodeURIComponent(`Cancel car hire ${reference}`)}`,
            ),
        },
      ],
    );
  };
  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <StatusBar style={tc.dark ? "light" : "dark"} />
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Icon
            source="arrow-left"
            size={29}
            color={tc.fg.neutral[900]}
          />
        </Pressable>
        <Text style={styles.headerTitle}>Booking detail</Text>
      </View>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Image
          source={{ uri: carImage(car) }}
          style={styles.hero}
          resizeMode="cover"
        />
        <Text style={styles.title}>{booking.itemName}</Text>
        <Text style={styles.upcoming}>
          {booking.status} · {new Date(booking.checkIn).toLocaleString()}
        </Text>
        <PersonCard
          
          role="OWNER"
          name={booking.partnerName || "Verified AirGo partner"}
          detail="Vehicle owner"
        />
        <PersonCard
          
          role="DRIVER"
          name={booking.driverName || car.driverName || "Assigned driver"}
          detail="Licensed driver"
        />
        <Text style={styles.sectionTitle}>Payment</Text>
        <View style={styles.paymentCard}>
          <SummaryRow label="Booking ref" value={reference} />
          <SummaryRow label={stage === "free" ? "Agreed price" : "Total paid"} value={"₦" + amount.toLocaleString()} />
          <SummaryRow
            label={"Held in escrow, released to\npartner"}
            value="1 hour after hire starts"
          />
        </View>
      </ScrollView>
      <View style={styles.footer}>
        {stage !== "closed" ? (
          <Pressable
            accessibilityRole="button"
            onPress={onCancel}
            disabled={withdraw.isPending}
            style={styles.cancelButton}
          >
            <Text style={styles.cancelText}>{withdraw.isPending ? "Cancelling…" : "Cancel booking"}</Text>
          </Pressable>
        ) : null}
        <Pressable
          accessibilityRole="button"
          onPress={() => router.replace("/")}
          style={styles.homeButton}
        >
          <Text style={styles.homeText}>Go to Home</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

/**
 * free: not paid yet, the customer can withdraw straight away.
 * support: paid, so cancelling (and any refund) goes through Airgo support.
 * closed: cancelled, finished or already under way.
 */
function cancelStage(booking: CarHireBooking): "free" | "support" | "closed" {
  const closed = ["Cancelled", "Archived", "Trip Started", "Trip Start Pending", "Trip End Pending", "Trip Ended",
    "Completed", "Completed & Awaiting Disbursement", "Completed & Disbursed", "Paid Out", "Approved for Disbursement"];
  if (closed.includes(booking.status)) return "closed";
  const unpaid = ["Pending Escrow", "Accepted"].includes(booking.status) && !booking.paymentReference &&
    !!booking.isOffer && ["Pending Partner", "Pending Client", "Accepted"].includes(String(booking.offerStatus));
  return unpaid ? "free" : "support";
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
function PersonCard({
  role,
  name,
  detail,
}: {
  role: string;
  name: string;
  detail: string;
}) {
  const styles = useStyles();
  return (
    <View style={styles.personCard}>
      <View style={[styles.avatar, styles.initialAvatar]}><Text style={styles.initialText}>{name.charAt(0).toUpperCase()}</Text></View>
      <View>
        <Text style={styles.role}>{role}</Text>
        <Text style={styles.personName}>{name}</Text>
        <Text style={styles.detail}>{detail}</Text>
      </View>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  initialAvatar: { alignItems: 'center', justifyContent: 'center', backgroundColor: tc.bg.navy[50] },
  initialText: { color: tc.fg.navy[700], fontFamily: fontFamily.semibold, fontSize: 16 },
  screen: { flex: 1, backgroundColor: tc.bg.neutral[50] },
  missing: { flex: 1, alignItems: "center", justifyContent: "center" },
  header: {
    height: 70,
    paddingHorizontal: 32,
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
    backgroundColor: tc.bg.neutral[0],
    borderBottomWidth: 1,
    borderBottomColor: tc.bg.neutral[200],
  },
  backButton: { padding: 2 },
  headerTitle: {
    fontFamily: fontFamily.medium,
    fontSize: 20,
    color: tc.fg.neutral[900],
  },
  content: { padding: 32, paddingBottom: 32 },
  hero: { width: "100%", height: 180, borderRadius: 12 },
  title: {
    marginTop: 17,
    fontFamily: fontFamily.bold,
    fontSize: 24,
    color: tc.fg.neutral[900],
  },
  upcoming: {
    marginTop: 4,
    fontFamily: fontFamily.regular,
    fontSize: 13,
    color: tc.fg.green[700],
  },
  personCard: {
    marginTop: 17,
    minHeight: 79,
    padding: 12,
    borderRadius: 12,
    backgroundColor: tc.bg.neutral[0],
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  avatar: { width: 40, height: 40, borderRadius: 40 },
  role: {
    fontFamily: fontFamily.regular,
    fontSize: 11,
    color: tc.fg.neutral[500],
  },
  personName: {
    marginTop: 5,
    fontFamily: fontFamily.regular,
    fontSize: 16,
    color: tc.fg.neutral[900],
  },
  detail: {
    marginTop: 5,
    fontFamily: fontFamily.regular,
    fontSize: 12,
    color: tc.fg.neutral[500],
  },
  sectionTitle: {
    marginTop: 20,
    marginBottom: 10,
    fontFamily: fontFamily.bold,
    fontSize: 18,
    color: tc.fg.neutral[900],
  },
  paymentCard: {
    padding: 12,
    gap: 11,
    borderRadius: 12,
    backgroundColor: tc.bg.neutral[0],
  },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
  label: {
    flex: 1,
    fontFamily: fontFamily.regular,
    fontSize: 12,
    color: tc.fg.neutral[500],
  },
  value: {
    flex: 1,
    textAlign: "right",
    fontFamily: fontFamily.regular,
    fontSize: 12,
    color: tc.fg.neutral[900],
  },
  footer: {
    padding: 32,
    borderTopWidth: 1,
    borderTopColor: tc.bg.neutral[200],
    backgroundColor: tc.bg.neutral[0],
  },
  cancelButton: {
    height: 44,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: tc.bg.neutral[300],
    alignItems: "center",
    justifyContent: "center",
  },
  cancelText: {
    fontFamily: fontFamily.medium,
    fontSize: 15,
    color: tc.fg.neutral[900],
  },
  homeButton: {
    height: 44,
    marginTop: 12,
    borderRadius: 9,
    backgroundColor: tc.bg.amber[400],
    alignItems: "center",
    justifyContent: "center",
  },
  homeText: {
    fontFamily: fontFamily.medium,
    fontSize: 15,
    color: tokens.color.neutral[900] /* text on amber stays dark in both themes */,
  },
}));
