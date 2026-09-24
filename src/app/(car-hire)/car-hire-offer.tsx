import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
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
import { tokens } from "@/theme/tokens";
import { fontFamily } from "@/theme/typography";

const carImage =
  "https://images.unsplash.com/photo-1520031441872-265e4ff70366?auto=format&fit=crop&w=1200&q=90";
const ownerImage =
  "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=240&q=85";
const driverImage =
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=240&q=85";

export default function CarHireOfferScreen() {
  const [counterVisible, setCounterVisible] = useState(false);
  const [acceptVisible, setAcceptVisible] = useState(false);
  const [offer, setOffer] = useState("240,000");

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
        <Text style={styles.headerTitle}>Owner's offer</Text>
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
        <View style={styles.ownerCard}>
          <Image source={{ uri: ownerImage }} style={styles.ownerAvatar} />
          <View>
            <Text style={styles.ownerName}>Victor O.</Text>
            <Text style={styles.ownerTrip}>
              Mercedes-Benz G-Class · Wuse 2 → Kaduna
            </Text>
          </View>
        </View>
        <View style={styles.priceBlock}>
          <Text style={styles.priceLabel}>Victor's price for 3 days</Text>
          <Text style={styles.price}>₦270,000</Text>
          <Text style={styles.savings}>₦15,000 less than your estimate</Text>
        </View>
        <Text style={styles.sectionTitle}>Your trip</Text>
        <View style={styles.tripCard}>
          <TripRow label="Route" value="Wuse 2, Abuja → Kaduna" />
          <TripRow label="Pickup" value="Fri, 19 Sep 2026 · 8:00 AM" />
          <TripRow label="Duration" value="3 days" />
          <TripRow label="Out of state" value="Yes" />
          <TripRow label="Passengers" value="3" />
        </View>
        <View style={styles.driverCard}>
          <Image source={{ uri: driverImage }} style={styles.driverAvatar} />
          <View>
            <Text style={styles.driverLabel}>DRIVER</Text>
            <Text style={styles.driverName}>David Okonkwo · 4.9</Text>
          </View>
        </View>
        <View style={styles.escrowNotice}>
          <Icon
            source="shield-check-outline"
            size={20}
            color={tokens.color.navy[700]}
          />
          <Text style={styles.escrowText}>
            Accepting holds this amount in escrow. Victor is paid 1 hour after
            the hire starts.
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/car-hire-booking")}
          style={styles.editButton}
        >
          <Text style={styles.editText}>Edit hours or days</Text>
        </Pressable>
      </ScrollView>
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          onPress={() => setAcceptVisible(true)}
          style={styles.accept}
        >
          <Text style={styles.acceptText}>Accept ₦270,000</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => setCounterVisible(true)}
          style={styles.secondary}
        >
          <Text style={styles.secondaryText}>Counter</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.replace("/")}
          style={styles.secondary}
        >
          <Text style={styles.secondaryText}>Decline</Text>
        </Pressable>
      </View>
      <Modal
        visible={acceptVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setAcceptVisible(false)}
      >
        <View style={styles.modalLayer}>
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => setAcceptVisible(false)}
          />
          <View style={styles.sheet}>
            <View style={styles.handle} />
            <View style={styles.sheetOwner}>
              <Image source={{ uri: ownerImage }} style={styles.sheetAvatar} />
              <View>
                <Text style={styles.sheetOwnerName}>Victor O. · ★ 4.8</Text>
                <Text style={styles.sheetTrip}>
                  Mercedes-Benz G-Class · 3 days
                </Text>
              </View>
            </View>
            <Text style={styles.counterSummary}>
              You offered ₦240,000 · Victor counters with
            </Text>
            <Text style={styles.requestedPrice}>₦255,000</Text>
            <Text style={styles.middleMessage}>
              Meets you in the middle. Accept to confirm the hire.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setAcceptVisible(false);
                router.push("/(car-hire)/car-hire-payment");
              }}
              style={styles.sendOffer}
            >
              <Text style={styles.sendOfferText}>Accept ₦255,000</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setAcceptVisible(false);
                router.replace("/");
              }}
              style={styles.declineLink}
            >
              <Text style={styles.declineLinkText}>
                Decline, see other cars
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
      <Modal
        visible={counterVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setCounterVisible(false)}
      >
        <View style={styles.modalLayer}>
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => setCounterVisible(false)}
          />
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.sheet}
          >
            <View style={styles.handle} />
            <Text style={styles.sheetTitle}>Send your price</Text>
            <View style={styles.sheetOwner}>
              <Image source={{ uri: ownerImage }} style={styles.sheetAvatar} />
              <View>
                <Text style={styles.sheetOwnerName}>Victor O. · ★ 4.8</Text>
                <Text style={styles.sheetTrip}>
                  Mercedes-Benz G-Class · 3 days
                </Text>
              </View>
            </View>
            <Text style={styles.requestedLabel}>Victor asked for</Text>
            <Text style={styles.requestedPrice}>₦270,000</Text>
            <Text style={styles.requestedLabel}>Your offer</Text>
            <TextInput
              accessibilityLabel="Your offer"
              value={`₦${offer}`}
              onChangeText={(value) => setOffer(value.replace(/[^0-9,]/g, ""))}
              keyboardType="number-pad"
              style={styles.offerInput}
              autoFocus
            />
            <Text style={styles.helper}>
              Victor can accept, decline, or send another price
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setCounterVisible(false);
                router.push("/(car-hire)/car-hire-sending");
              }}
              style={styles.sendOffer}
            >
              <Text style={styles.sendOfferText}>
                Send ₦{offer || "0"} offer
              </Text>
            </Pressable>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function TripRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.tripRow}>
      <Text style={styles.tripLabel}>{label}</Text>
      <Text style={styles.tripValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.neutral[50] },
  header: {
    height: 80,
    paddingHorizontal: 32,
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
    backgroundColor: tokens.color.neutral[0],
    borderBottomWidth: 1,
    borderBottomColor: tokens.color.neutral[200],
  },
  headerTitle: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.medium,
    fontSize: 20,
  },
  content: { padding: 32, paddingBottom: 28 },
  carImage: { width: "100%", height: 140, borderRadius: 12 },
  ownerCard: {
    marginTop: 10,
    minHeight: 68,
    borderRadius: 24,
    backgroundColor: tokens.color.neutral[0],
    flexDirection: "row",
    alignItems: "center",
    padding: 19,
    gap: 22,
  },
  ownerAvatar: { width: 44, height: 44, borderRadius: 44 },
  ownerName: {
    fontFamily: fontFamily.medium,
    fontSize: 15,
    color: tokens.color.neutral[900],
  },
  ownerTrip: {
    marginTop: 4,
    fontFamily: fontFamily.regular,
    fontSize: 11,
    color: tokens.color.neutral[600],
  },
  priceBlock: { alignItems: "center", paddingVertical: 30 },
  priceLabel: {
    fontFamily: fontFamily.regular,
    fontSize: 15,
    color: tokens.color.neutral[500],
  },
  price: {
    fontFamily: fontFamily.bold,
    fontSize: 45,
    lineHeight: 50,
    color: tokens.color.neutral[900],
  },
  savings: { fontFamily: fontFamily.regular, fontSize: 15, color: "#168b5b" },
  sectionTitle: {
    fontFamily: fontFamily.bold,
    fontSize: 18,
    color: tokens.color.neutral[900],
    marginBottom: 10,
  },
  tripCard: {
    backgroundColor: tokens.color.neutral[0],
    borderRadius: 24,
    padding: 20,
    gap: 18,
  },
  tripRow: { flexDirection: "row", justifyContent: "space-between", gap: 18 },
  tripLabel: {
    fontFamily: fontFamily.regular,
    fontSize: 13,
    color: tokens.color.neutral[500],
  },
  tripValue: {
    flex: 1,
    textAlign: "right",
    fontFamily: fontFamily.regular,
    fontSize: 13,
    color: tokens.color.neutral[900],
  },
  driverCard: {
    marginTop: 10,
    minHeight: 90,
    borderRadius: 24,
    backgroundColor: tokens.color.neutral[0],
    flexDirection: "row",
    alignItems: "center",
    padding: 19,
    gap: 20,
  },
  driverAvatar: { width: 44, height: 44, borderRadius: 39 },
  driverLabel: {
    fontFamily: fontFamily.medium,
    fontSize: 13,
    color: tokens.color.neutral[500],
  },
  driverName: {
    marginTop: 8,
    fontFamily: fontFamily.regular,
    fontSize: 15,
    color: tokens.color.neutral[900],
  },
  escrowNotice: {
    marginTop: 18,
    borderRadius: 18,
    backgroundColor: tokens.color.navy[50],
    padding: 16,
    flexDirection: "row",
    gap: 12,
  },
  escrowText: {
    flex: 1,
    fontFamily: fontFamily.regular,
    fontSize: 13,
    color: tokens.color.neutral[500],
  },
  editButton: { alignItems: "center", paddingVertical: 18 },
  editText: {
    fontFamily: fontFamily.regular,
    fontSize: 16,
    color: tokens.color.navy[700],
  },
  actions: {
    padding: 14,
    gap: 8,
    backgroundColor: tokens.color.neutral[0],
    borderTopWidth: 1,
    borderTopColor: tokens.color.neutral[200],
  },
  accept: {
    height: 50,
    borderRadius: 9,
    backgroundColor: tokens.color.amber[400],
    alignItems: "center",
    justifyContent: "center",
  },
  acceptText: {
    fontFamily: fontFamily.medium,
    fontSize: 18,
    color: tokens.color.neutral[900],
  },
  secondary: {
    height: 50,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: tokens.color.neutral[200],
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryText: {
    fontFamily: fontFamily.medium,
    fontSize: 18,
    color: tokens.color.neutral[900],
  },
  modalLayer: { flex: 1, justifyContent: "flex-end" },
  modalBackdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(10,10,16,0.94)",
  },
  sheet: {
    backgroundColor: tokens.color.neutral[0],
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
    backgroundColor: tokens.color.neutral[300],
    marginBottom: 28,
  },
  sheetTitle: {
    fontFamily: fontFamily.bold,
    fontSize: 20,
    color: tokens.color.neutral[900],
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
    color: tokens.color.neutral[900],
  },
  requestedLabel: {
    fontFamily: fontFamily.regular,
    fontSize: 18,
    color: tokens.color.neutral[500],
    marginBottom: 6,
  },
  requestedPrice: {
    fontFamily: fontFamily.bold,
    fontSize: 38,
    color: tokens.color.neutral[900],
    marginBottom: 13,
  },
  counterSummary: {
    fontFamily: fontFamily.regular,
    fontSize: 15,
    color: tokens.color.neutral[500],
    marginBottom: 6,
  },
  middleMessage: {
    fontFamily: fontFamily.regular,
    fontSize: 17,
    color: tokens.color.neutral[600],
    marginBottom: 13,
  },
  offerInput: {
    height: 64,
    borderWidth: 3,
    borderColor: tokens.color.navy[700],
    borderRadius: 16,
    paddingHorizontal: 22,
    fontFamily: fontFamily.bold,
    fontSize: 17,
    color: tokens.color.neutral[900],
    marginBottom: 22,
  },
  helper: {
    fontFamily: fontFamily.regular,
    fontSize: 17,
    color: tokens.color.neutral[500],
    marginBottom: 13,
  },
  sendOffer: {
    height: 50,
    borderRadius: 9,
    backgroundColor: tokens.color.amber[400],
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  sendOfferText: {
    fontFamily: fontFamily.medium,
    fontSize: 18,
    color: tokens.color.neutral[900],
  },
  declineLink: { alignItems: "center", paddingTop: 12 },
  declineLinkText: {
    fontFamily: fontFamily.regular,
    fontSize: 15,
    color: tokens.color.navy[700],
  },
  sheetTrip: {
    marginTop: 4,
    fontFamily: fontFamily.regular,
    fontSize: 14,
    color: tokens.color.neutral[600],
  },
});
