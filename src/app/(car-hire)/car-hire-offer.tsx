import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { useState } from "react";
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
            size={32}
            color={tokens.color.neutral[900]}
          />
        </Pressable>
        <Text style={styles.headerTitle}>Owner&apos;s offer</Text>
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
          <Text style={styles.priceLabel}>Victor&apos;s price for 3 days</Text>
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
            size={30}
            color={tokens.color.navy[700]}
          />
          <Text style={styles.escrowText}>
            Accepting holds this amount in escrow. Victor is paid after your
            hire.
          </Text>
        </View>
        <Pressable accessibilityRole="button" style={styles.editButton}>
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
        <Pressable accessibilityRole="button" style={styles.secondary}>
          <Text style={styles.secondaryText}>Decline</Text>
        </Pressable>
      </View>
      {acceptVisible ? (
        <View style={styles.modalLayer}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close acceptance response"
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
              onPress={() => router.push("/car-hire-payment")}
              style={styles.sendOffer}
            >
              <Text style={styles.sendOfferText}>Accept ₦255,000</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => setAcceptVisible(false)}
              style={styles.declineLink}
            >
              <Text style={styles.declineLinkText}>
                Decline, see other cars
              </Text>
            </Pressable>
          </View>
        </View>
      ) : null}
      {counterVisible ? (
        <View style={styles.modalLayer}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close counter offer"
            style={styles.modalBackdrop}
            onPress={() => setCounterVisible(false)}
          />
          <View style={styles.sheet}>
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
            />
            <Text style={styles.helper}>
              Victor can accept, decline, or send another price
            </Text>
            <Pressable accessibilityRole="button" style={styles.sendOffer}>
              <Text style={styles.sendOfferText}>
                Send ₦{offer || "0"} offer
              </Text>
            </Pressable>
          </View>
        </View>
      ) : null}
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
    height: 96,
    paddingHorizontal: 32,
    flexDirection: "row",
    alignItems: "center",
    gap: 30,
    backgroundColor: tokens.color.neutral[0],
    borderBottomWidth: 1,
    borderBottomColor: tokens.color.neutral[200],
  },
  headerTitle: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.medium,
    fontSize: 30,
  },
  content: { padding: 32, paddingBottom: 28 },
  carImage: { width: "100%", height: 272, borderRadius: 24 },
  ownerCard: {
    marginTop: 0,
    minHeight: 132,
    borderRadius: 24,
    backgroundColor: tokens.color.neutral[0],
    flexDirection: "row",
    alignItems: "center",
    padding: 24,
    gap: 22,
  },
  ownerAvatar: { width: 88, height: 88, borderRadius: 44 },
  ownerName: {
    fontFamily: fontFamily.medium,
    fontSize: 28,
    color: tokens.color.neutral[900],
  },
  ownerTrip: {
    marginTop: 8,
    fontFamily: fontFamily.regular,
    fontSize: 17,
    color: tokens.color.neutral[600],
  },
  priceBlock: { alignItems: "center", paddingVertical: 50 },
  priceLabel: {
    fontFamily: fontFamily.regular,
    fontSize: 24,
    color: tokens.color.neutral[500],
  },
  price: {
    fontFamily: fontFamily.bold,
    fontSize: 72,
    lineHeight: 82,
    color: tokens.color.neutral[900],
  },
  savings: { fontFamily: fontFamily.regular, fontSize: 23, color: "#168b5b" },
  sectionTitle: {
    fontFamily: fontFamily.bold,
    fontSize: 32,
    color: tokens.color.neutral[900],
    marginBottom: 20,
  },
  tripCard: {
    backgroundColor: tokens.color.neutral[0],
    borderRadius: 24,
    padding: 24,
    gap: 18,
  },
  tripRow: { flexDirection: "row", justifyContent: "space-between", gap: 18 },
  tripLabel: {
    fontFamily: fontFamily.regular,
    fontSize: 22,
    color: tokens.color.neutral[500],
  },
  tripValue: {
    flex: 1,
    textAlign: "right",
    fontFamily: fontFamily.regular,
    fontSize: 21,
    color: tokens.color.neutral[900],
  },
  driverCard: {
    marginTop: 24,
    minHeight: 160,
    borderRadius: 24,
    backgroundColor: tokens.color.neutral[0],
    flexDirection: "row",
    alignItems: "center",
    padding: 24,
    gap: 22,
  },
  driverAvatar: { width: 78, height: 78, borderRadius: 39 },
  driverLabel: {
    fontFamily: fontFamily.medium,
    fontSize: 16,
    color: tokens.color.neutral[500],
  },
  driverName: {
    marginTop: 8,
    fontFamily: fontFamily.regular,
    fontSize: 24,
    color: tokens.color.neutral[900],
  },
  escrowNotice: {
    marginTop: 24,
    borderRadius: 22,
    backgroundColor: tokens.color.navy[50],
    padding: 20,
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },
  escrowText: {
    flex: 1,
    fontFamily: fontFamily.regular,
    fontSize: 18,
    color: tokens.color.neutral[600],
  },
  editButton: { alignItems: "center", padding: 16 },
  editText: {
    color: tokens.color.navy[700],
    fontFamily: fontFamily.regular,
    fontSize: 24,
  },
  actions: {
    padding: 28,
    gap: 16,
    backgroundColor: tokens.color.neutral[0],
    borderTopWidth: 1,
    borderTopColor: tokens.color.neutral[200],
  },
  accept: {
    height: 88,
    borderRadius: 18,
    backgroundColor: tokens.color.amber[400],
    alignItems: "center",
    justifyContent: "center",
  },
  acceptText: {
    fontFamily: fontFamily.medium,
    fontSize: 26,
    color: tokens.color.neutral[900],
  },
  secondary: {
    height: 84,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: tokens.color.neutral[200],
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryText: {
    fontFamily: fontFamily.medium,
    fontSize: 26,
    color: tokens.color.neutral[900],
  },
  modalLayer: { ...StyleSheet.absoluteFill, justifyContent: "flex-end" },
  modalBackdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(10, 10, 16, 0.94)",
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
    marginBottom: 34,
  },
  sheetTitle: {
    fontFamily: fontFamily.bold,
    fontSize: 32,
    color: tokens.color.neutral[900],
    marginBottom: 34,
  },
  sheetOwner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
    marginBottom: 34,
  },
  sheetAvatar: { width: 82, height: 82, borderRadius: 41 },
  sheetOwnerName: {
    fontFamily: fontFamily.medium,
    fontSize: 25,
    color: tokens.color.neutral[900],
  },
  sheetTrip: {
    marginTop: 8,
    fontFamily: fontFamily.regular,
    fontSize: 19,
    color: tokens.color.neutral[600],
  },
  requestedLabel: {
    fontFamily: fontFamily.regular,
    fontSize: 20,
    color: tokens.color.neutral[500],
    marginBottom: 8,
  },
  requestedPrice: {
    fontFamily: fontFamily.bold,
    fontSize: 40,
    color: tokens.color.neutral[900],
    marginBottom: 38,
  },
  offerInput: {
    height: 112,
    borderWidth: 3,
    borderColor: tokens.color.navy[700],
    borderRadius: 16,
    paddingHorizontal: 24,
    fontFamily: fontFamily.bold,
    fontSize: 38,
    color: tokens.color.neutral[900],
    marginBottom: 28,
  },
  helper: {
    fontFamily: fontFamily.regular,
    fontSize: 18,
    color: tokens.color.neutral[500],
    marginBottom: 30,
  },
  sendOffer: {
    height: 88,
    borderRadius: 18,
    backgroundColor: tokens.color.amber[400],
    alignItems: "center",
    justifyContent: "center",
  },
  sendOfferText: {
    fontFamily: fontFamily.medium,
    fontSize: 25,
    color: tokens.color.neutral[900],
  },
  counterSummary: {
    fontFamily: fontFamily.regular,
    fontSize: 22,
    color: tokens.color.neutral[500],
    marginBottom: 8,
  },
  middleMessage: {
    fontFamily: fontFamily.regular,
    fontSize: 18,
    color: tokens.color.neutral[600],
    marginBottom: 30,
  },
  declineLink: { alignItems: "center", paddingTop: 28 },
  declineLinkText: {
    fontFamily: fontFamily.regular,
    fontSize: 24,
    color: tokens.color.navy[700],
  },
});
