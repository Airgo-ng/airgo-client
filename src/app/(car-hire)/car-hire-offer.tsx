import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { Icon, Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

import { bookingAmount, carHireApi, carImage, money } from "@/features/car-hire/api";
import { useCarHireStore } from "@/store/car-hire-store";
import { tokens } from "@/theme/tokens";

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from "@/theme/typography";

/** Figma CH6–CH8: the owner has sent a price. Accept it, counter it, or decline. */
export default function CarHireOfferScreen() {
  const tc = useColors();
  const styles = useStyles();
  const car = useCarHireStore((state) => state.selectedCar);
  const booking = useCarHireStore((state) => state.booking);
  const setBooking = useCarHireStore((state) => state.setBooking);
  const [counterVisible, setCounterVisible] = useState(false);
  const [busy, setBusy] = useState<"" | "accept" | "counter" | "decline">("");
  const [error, setError] = useState("");

  // Keep the owner's latest price on screen (they may update it, cancel, or the request may expire).
  const [openedAt] = useState(() => Date.now());
  const { data: latest, dataUpdatedAt } = useQuery({
    queryKey: ["car-hire-booking", booking?._id, "offer"],
    queryFn: () => carHireApi.getBooking(booking!._id),
    enabled: !!booking?._id && !busy,
    refetchInterval: 5000,
    gcTime: 0,
  });
  useEffect(() => {
    if (!latest || dataUpdatedAt < openedAt) return;
    setBooking(latest);
    if (latest.offerStatus === "Pending Partner") router.replace("/car-hire-sending");
    else if (latest.offerStatus === "Accepted") router.replace("/car-hire-payment");
  }, [latest, dataUpdatedAt, openedAt, setBooking]);
  const closed = booking?.offerStatus === "Rejected" || booking?.status === "Cancelled";
  const countersLeft = Math.max(0, 2 - (booking?.clientCounterCount ?? 0));
  const replyBy = booking?.negotiationUpdatedAt ? new Date(new Date(booking.negotiationUpdatedAt).getTime() + 12 * 3600_000) : null;

  const ownerPrice = bookingAmount(booking?.counterPrice || booking?.totalPrice);
  const yourPrice = bookingAmount(booking?.offeredPrice);
  const [offer, setOffer] = useState(() => String(Math.round((yourPrice || ownerPrice) / 1000) * 1000 || ""));
  const owner = booking?.partnerName || "The owner";
  const ownerFirst = owner.split(" ")[0];
  const durationValue = booking?.durationValue ?? 1;
  const durationLabel = `${durationValue} ${booking?.durationUnit === "hour" ? (durationValue === 1 ? "hour" : "hours") : durationValue === 1 ? "day" : "days"}`;
  const difference = yourPrice - ownerPrice;
  const route = [booking?.pickupAddress, ...(booking?.stops ?? []), booking?.destinationAddress].filter(Boolean).join(" → ");
  const pickup = booking ? new Date(booking.checkIn) : null;

  async function run(kind: "accept" | "counter" | "decline", action: () => Promise<unknown>, next: () => void) {
    if (!booking) return;
    setBusy(kind); setError("");
    try {
      await action();
      setBooking(await carHireApi.getBooking(booking._id));
      next();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong. Please try again.");
    } finally {
      setBusy("");
    }
  }

  const accept = () => run("accept", () => carHireApi.answerOffer(booking!._id, true), () => router.replace("/car-hire-payment"));
  const decline = () => run("decline", () => carHireApi.answerOffer(booking!._id, false), () => router.replace("/"));
  const sendCounter = () => {
    const amount = Number(offer.replace(/[^0-9]/g, ""));
    if (!amount) { setError("Enter the price you want to offer."); return; }
    setCounterVisible(false);
    void run("counter", () => carHireApi.counterOffer(booking!._id, amount), () => router.replace("/car-hire-sending"));
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <StatusBar style={tc.dark ? "light" : "dark"} />
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()}>
          <Icon source="arrow-left" size={29} color={tc.fg.neutral[900]} />
        </Pressable>
        <Text style={styles.headerTitle}>Owner&apos;s offer</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {car ? <Image source={{ uri: carImage(car) }} style={styles.carImage} resizeMode="cover" /> : null}
        <View style={styles.ownerCard}>
          <View style={[styles.ownerAvatar, styles.initialAvatar]}>
            <Text style={styles.initial}>{owner.charAt(0).toUpperCase()}</Text>
          </View>
          <View style={styles.ownerCopy}>
            <Text style={styles.ownerName}>{owner}</Text>
            <Text numberOfLines={1} style={styles.ownerTrip}>{[car?.name, route].filter(Boolean).join(" · ")}</Text>
          </View>
        </View>
        <View style={styles.priceBlock}>
          <Text style={styles.priceLabel}>{ownerFirst}&apos;s price for {durationLabel}</Text>
          <Text style={styles.price}>{money(ownerPrice)}</Text>
          {yourPrice && difference !== 0 ? (
            <Text style={difference > 0 ? styles.savings : styles.priceLabel}>
              {money(Math.abs(difference))} {difference > 0 ? "less" : "more"} than your price of {money(yourPrice)}
            </Text>
          ) : null}
        </View>
        <Text style={styles.sectionTitle}>Your trip</Text>
        <View style={styles.tripCard}>
          {route ? <TripRow label="Route" value={route} /> : null}
          {pickup ? (
            <TripRow label="Pickup" value={`${pickup.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })} · ${pickup.toLocaleTimeString("en-NG", { hour: "numeric", minute: "2-digit" })}`} />
          ) : null}
          <TripRow label="Duration" value={durationLabel} />
          <TripRow label="Out of state" value={booking?.travelScope === "Inter-State" ? "Yes" : "No"} />
          <TripRow label="Passengers" value={String(booking?.guests ?? 1)} />
        </View>
        {car?.driverName ? (
          <View style={styles.driverCard}>
            <View style={[styles.driverAvatar, styles.initialAvatar]}>
              <Text style={styles.initial}>{car.driverName.charAt(0).toUpperCase()}</Text>
            </View>
            <View>
              <Text style={styles.driverLabel}>DRIVER</Text>
              <Text style={styles.driverName}>{car.driverName}</Text>
            </View>
          </View>
        ) : null}
        <View style={styles.escrowNotice}>
          <Icon source="shield-check-outline" size={20} color={tc.fg.navy[700]} />
          <Text style={styles.escrowText}>
            Accepting holds this amount in escrow. {ownerFirst} is paid 1 hour after the hire starts.
          </Text>
        </View>
        {!closed && replyBy ? (
          <Text style={styles.helperNote}>
            Answer by {replyBy.toLocaleString("en-NG", { weekday: "short", hour: "numeric", minute: "2-digit" })} or this request closes.
            {countersLeft === 0 ? " You've used both counter-offers, so you can accept or decline." : ` You can counter ${countersLeft === 1 ? "once more" : "twice"}.`}
          </Text>
        ) : null}
        {closed ? <Text accessibilityRole="alert" style={styles.errorText}>This request has closed. Nothing has been charged.</Text> : null}
        {error ? <Text accessibilityRole="alert" style={styles.errorText}>{error}</Text> : null}
      </ScrollView>
      {closed ? (
        <View style={styles.actions}>
          <Pressable accessibilityRole="button" onPress={() => router.replace("/")} style={styles.accept}>
            <Text style={styles.acceptText}>See other cars</Text>
          </Pressable>
        </View>
      ) : (
      <View style={styles.actions}>
        <Pressable accessibilityRole="button" disabled={!!busy || !ownerPrice} onPress={() => void accept()} style={styles.accept}>
          <Text style={styles.acceptText}>{busy === "accept" ? "Accepting…" : `Accept ${money(ownerPrice)}`}</Text>
        </Pressable>
        {countersLeft > 0 ? (
          <Pressable accessibilityRole="button" disabled={!!busy} onPress={() => {
            // Start from the latest prices (the owner may have changed theirs since the screen opened).
            setOffer(String(Math.round((yourPrice || ownerPrice) / 1000) * 1000 || ""));
            setCounterVisible(true);
          }} style={styles.secondary}>
            <Text style={styles.secondaryText}>{busy === "counter" ? "Sending…" : "Counter"}</Text>
          </Pressable>
        ) : null}
        <Pressable accessibilityRole="button" disabled={!!busy} onPress={() => void decline()} style={styles.secondary}>
          <Text style={styles.secondaryText}>{busy === "decline" ? "Declining…" : "Decline"}</Text>
        </Pressable>
      </View>
      )}
      <Modal visible={counterVisible} transparent animationType="slide" onRequestClose={() => setCounterVisible(false)}>
        <View style={styles.modalLayer}>
          <Pressable style={styles.modalBackdrop} onPress={() => setCounterVisible(false)} />
          <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.sheet}>
            <View style={styles.handle} />
            <Text style={styles.sheetTitle}>Send your price</Text>
            <View style={styles.sheetOwner}>
              <View style={[styles.sheetAvatar, styles.initialAvatar]}>
                <Text style={styles.initial}>{owner.charAt(0).toUpperCase()}</Text>
              </View>
              <View>
                <Text style={styles.sheetOwnerName}>{owner}</Text>
                <Text style={styles.sheetTrip}>{[car?.name, durationLabel].filter(Boolean).join(" · ")}</Text>
              </View>
            </View>
            <Text style={styles.requestedLabel}>{ownerFirst} asked for</Text>
            <Text style={styles.requestedPrice}>{money(ownerPrice)}</Text>
            <Text style={styles.requestedLabel}>Your offer</Text>
            <TextInput
              accessibilityLabel="Your offer"
              value={offer ? money(Number(offer.replace(/[^0-9]/g, "")) || 0) : ""}
              onChangeText={(value) => setOffer(value.replace(/[^0-9]/g, ""))}
              keyboardType="number-pad"
              style={styles.offerInput}
              autoFocus
            />
            <Text style={styles.helper}>{ownerFirst} can accept, decline, or send another price</Text>
            <Pressable accessibilityRole="button" onPress={sendCounter} style={styles.sendOffer}>
              <Text style={styles.sendOfferText}>Send {money(Number(offer) || 0)} offer</Text>
            </Pressable>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function TripRow({ label, value }: { label: string; value: string }) {
  const styles = useStyles();
  return (
    <View style={styles.tripRow}>
      <Text style={styles.tripLabel}>{label}</Text>
      <Text style={styles.tripValue}>{value}</Text>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  initialAvatar: { alignItems: 'center', justifyContent: 'center', backgroundColor: tc.bg.navy[50] },
  initial: { color: tc.fg.navy[700], fontFamily: fontFamily.semibold, fontSize: 16 },
  ownerCopy: { flex: 1 },
  helperNote: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 19, textAlign: 'center', marginTop: 12 },
  errorText: { color: tc.fg.danger, fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20, textAlign: 'center', marginTop: 12 },
  screen: { flex: 1, backgroundColor: tc.bg.neutral[50] },
  header: {
    height: 60,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    backgroundColor: tc.bg.neutral[0],
    borderBottomWidth: 1,
    borderBottomColor: tc.bg.neutral[200],
  },
  headerTitle: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.medium,
    fontSize: 18,
  },
  content: { padding: 16, paddingBottom: 20 },
  carImage: { width: "100%", height: 140, borderRadius: 12 },
  ownerCard: {
    marginTop: 10,
    minHeight: 68,
    borderRadius: 24,
    backgroundColor: tc.bg.neutral[0],
    flexDirection: "row",
    alignItems: "center",
    padding: 19,
    gap: 22,
  },
  ownerAvatar: { width: 44, height: 44, borderRadius: 44 },
  ownerName: {
    fontFamily: fontFamily.medium,
    fontSize: 15,
    color: tc.fg.neutral[900],
  },
  ownerTrip: {
    marginTop: 4,
    fontFamily: fontFamily.regular,
    fontSize: 11,
    color: tc.fg.neutral[600],
  },
  priceBlock: { alignItems: "center", paddingVertical: 30 },
  priceLabel: {
    fontFamily: fontFamily.regular,
    fontSize: 15,
    color: tc.fg.neutral[500],
  },
  price: {
    fontFamily: fontFamily.bold,
    fontSize: 45,
    lineHeight: 50,
    color: tc.fg.neutral[900],
  },
  savings: { fontFamily: fontFamily.regular, fontSize: 15, color: tc.fg.success[600] },
  sectionTitle: {
    fontFamily: fontFamily.bold,
    fontSize: 18,
    color: tc.fg.neutral[900],
    marginBottom: 10,
  },
  tripCard: {
    backgroundColor: tc.bg.neutral[0],
    borderRadius: 24,
    padding: 20,
    gap: 18,
  },
  tripRow: { flexDirection: "row", justifyContent: "space-between", gap: 18 },
  tripLabel: {
    fontFamily: fontFamily.regular,
    fontSize: 13,
    color: tc.fg.neutral[500],
  },
  tripValue: {
    flex: 1,
    textAlign: "right",
    fontFamily: fontFamily.regular,
    fontSize: 13,
    color: tc.fg.neutral[900],
  },
  driverCard: {
    marginTop: 10,
    minHeight: 90,
    borderRadius: 24,
    backgroundColor: tc.bg.neutral[0],
    flexDirection: "row",
    alignItems: "center",
    padding: 19,
    gap: 20,
  },
  driverAvatar: { width: 44, height: 44, borderRadius: 39 },
  driverLabel: {
    fontFamily: fontFamily.medium,
    fontSize: 13,
    color: tc.fg.neutral[500],
  },
  driverName: {
    marginTop: 8,
    fontFamily: fontFamily.regular,
    fontSize: 15,
    color: tc.fg.neutral[900],
  },
  escrowNotice: {
    marginTop: 18,
    borderRadius: 18,
    backgroundColor: tc.bg.navy[50],
    padding: 16,
    flexDirection: "row",
    gap: 12,
  },
  escrowText: {
    flex: 1,
    fontFamily: fontFamily.regular,
    fontSize: 13,
    color: tc.fg.neutral[500],
  },
  editButton: { alignItems: "center", paddingVertical: 18 },
  editText: {
    fontFamily: fontFamily.regular,
    fontSize: 16,
    color: tc.fg.navy[700],
  },
  actions: {
    padding: 14,
    gap: 8,
    backgroundColor: tc.bg.neutral[0],
    borderTopWidth: 1,
    borderTopColor: tc.bg.neutral[200],
  },
  accept: {
    height: 50,
    borderRadius: 9,
    backgroundColor: tc.bg.amber[400],
    alignItems: "center",
    justifyContent: "center",
  },
  acceptText: {
    fontFamily: fontFamily.medium,
    fontSize: 18,
    color: tokens.color.neutral[900] /* text on amber stays dark in both themes */,
  },
  secondary: {
    height: 50,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: tc.bg.neutral[200],
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryText: {
    fontFamily: fontFamily.medium,
    fontSize: 18,
    color: tc.fg.neutral[900],
  },
  modalLayer: { flex: 1, justifyContent: "flex-end" },
  modalBackdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(10,10,16,0.94)",
  },
  sheet: {
    backgroundColor: tc.bg.neutral[0],
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    padding: 32,
    paddingBottom: 34,
  },
  handle: {
    alignSelf: "center",
    width: 72,
    height: 8,
    borderRadius: 8,
    backgroundColor: tc.bg.neutral[300],
    marginBottom: 28,
  },
  sheetTitle: {
    fontFamily: fontFamily.bold,
    fontSize: 20,
    color: tc.fg.neutral[900],
    marginBottom: 24,
  },
  sheetOwner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
    marginBottom: 28,
  },
  sheetAvatar: { width: 44, height: 44, borderRadius: 39 },
  sheetOwnerName: {
    fontFamily: fontFamily.medium,
    fontSize: 22,
    color: tc.fg.neutral[900],
  },
  requestedLabel: {
    fontFamily: fontFamily.regular,
    fontSize: 18,
    color: tc.fg.neutral[500],
    marginBottom: 6,
  },
  requestedPrice: {
    fontFamily: fontFamily.bold,
    fontSize: 38,
    color: tc.fg.neutral[900],
    marginBottom: 13,
  },
  counterSummary: {
    fontFamily: fontFamily.regular,
    fontSize: 15,
    color: tc.fg.neutral[500],
    marginBottom: 6,
  },
  middleMessage: {
    fontFamily: fontFamily.regular,
    fontSize: 17,
    color: tc.fg.neutral[600],
    marginBottom: 13,
  },
  offerInput: {
    height: 64,
    borderWidth: 3,
    borderColor: tc.bg.navy[700],
    borderRadius: 16,
    paddingHorizontal: 22,
    fontFamily: fontFamily.bold,
    fontSize: 17,
    color: tc.fg.neutral[900],
    marginBottom: 22,
  },
  helper: {
    fontFamily: fontFamily.regular,
    fontSize: 17,
    color: tc.fg.neutral[500],
    marginBottom: 13,
  },
  sendOffer: {
    height: 50,
    borderRadius: 9,
    backgroundColor: tc.bg.amber[400],
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  sendOfferText: {
    fontFamily: fontFamily.medium,
    fontSize: 18,
    color: tokens.color.neutral[900] /* text on amber stays dark in both themes */,
  },
  declineLink: { alignItems: "center", paddingTop: 12 },
  declineLinkText: {
    fontFamily: fontFamily.regular,
    fontSize: 15,
    color: tc.fg.navy[700],
  },
  sheetTrip: {
    marginTop: 4,
    fontFamily: fontFamily.regular,
    fontSize: 14,
    color: tc.fg.neutral[600],
  },
}));
