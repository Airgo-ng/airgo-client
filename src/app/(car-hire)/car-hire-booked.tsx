import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import {
  Animated,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { Icon, Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

import { tokens } from "@/theme/tokens";

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from "@/theme/typography";
import { useCarHireStore } from "@/store/car-hire-store";

const driverImage =
  "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=85";
const ownerImage =
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=85";

const confettiColors = ["#11118F", "#FFB71B", "#138A5B", "#E76F51", "#7B61FF"];

export default function CarHireBookedScreen() {
  const tc = useColors();
  const styles = useStyles();
  const [confettiProgress] = useState(() => new Animated.Value(0));
  const [showConfetti, setShowConfetti] = useState(true);
  const booking = useCarHireStore((state) => state.booking);
  const car = useCarHireStore((state) => state.selectedCar);
  const amount = Number(String(booking?.totalPrice ?? "0").replace(/[^0-9.-]/g, "")) || 0;

  useEffect(() => {
    const animation = Animated.timing(confettiProgress, {
      toValue: 1,
      duration: 2600,
      useNativeDriver: true,
    });
    animation.start(({ finished }) => {
      if (finished) setShowConfetti(false);
    });
    return () => animation.stop();
  }, [confettiProgress]);

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <StatusBar style={tc.dark ? "light" : "dark"} />
      {showConfetti ? (
        <View pointerEvents="none" style={styles.confettiLayer}>
          {Array.from({ length: 72 }, (_, index) => (
            <Animated.View
              key={index}
              style={[
                styles.confetti,
                {
                  left: `${(index * 37) % 101}%`,
                  top: (index * 53) % 80,
                  width: 5 + (index % 4) * 2,
                  height: 8 + (index % 5) * 3,
                  backgroundColor:
                    confettiColors[index % confettiColors.length],
                  opacity: confettiProgress.interpolate({
                    inputRange: [0, 0.8, 1],
                    outputRange: [1, 1, 0],
                  }),
                  transform: [
                    {
                      translateY: confettiProgress.interpolate({
                        inputRange: [0, 1],
                        outputRange: [
                          -80 - (index % 5) * 35,
                          680 + (index % 7) * 80,
                        ],
                      }),
                    },
                    { rotate: `${index * 47}deg` },
                  ],
                },
              ]}
            />
          ))}
        </View>
      ) : null}
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.successIcon}>
          <Icon source="check" size={22} color={tc.fg.green[700]} />
        </View>
        <Text style={styles.title}>Your car is booked</Text>
        <Text style={styles.subtitle}>
          {booking
            ? "Your " + booking.itemName + " is reserved for " + new Date(booking.checkIn).toLocaleString() + "."
            : "Your payment has been confirmed."}
        </Text>
        <View style={styles.summary}>
          <SummaryRow label="Booking ref" value={booking ? "AGO-CH" + booking._id.slice(-6).toUpperCase() : "AirGo"} />
          <SummaryRow label="Paid" value={"₦" + amount.toLocaleString()} />
          <SummaryRow
            label="Released to partner"
            value="1 hour after your hire starts"
          />
        </View>
        <Text style={styles.contactTitle}>Their contact</Text>
        <ContactCard image={driverImage} role="DRIVER" name={booking?.driverName || car?.driverName || "Assigned driver"} phone={booking?.driverPhone} />
        <ContactCard image={ownerImage} role="OWNER" name={booking?.partnerName || "Verified AirGo partner"} />
      </ScrollView>
      <View style={styles.footer}>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/car-hire-booking-detail")}
          style={styles.button}
        >
          <Text style={styles.buttonText}>View my bookings</Text>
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
function ContactCard({
  image,
  role,
  name,
  phone,
}: {
  image: string;
  role: string;
  name: string;
  phone?: string;
}) {
  const tc = useColors();
  const styles = useStyles();
  return (
    <View style={styles.contact}>
      <Image source={{ uri: image }} style={styles.avatar} />
      <View style={styles.contactCopy}>
        <Text style={styles.role}>{role}</Text>
        <Text style={styles.name}>{name}</Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Call ${name}`}
        onPress={() => phone && Linking.openURL("tel:" + phone)}
        disabled={!phone}
        style={[styles.call, !phone && styles.callDisabled]}
      >
        <Icon source="phone-outline" size={15} color={tc.fg.navy[700]} />
      </Pressable>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, backgroundColor: tc.bg.neutral[50] },
  confettiLayer: { ...StyleSheet.absoluteFill, zIndex: 5, overflow: "hidden" },
  confetti: {
    position: "absolute",
    top: 0,
    width: 8,
    height: 14,
    borderRadius: 2,
  },
  content: {
    padding: 32,
    paddingTop: 112,
    paddingBottom: 150,
    alignItems: "center",
  },
  successIcon: {
    width: 72,
    height: 72,
    borderRadius: 72,
    backgroundColor: tc.bg.green[50],
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 34,
  },
  title: {
    fontFamily: fontFamily.bold,
    fontSize: 30,
    color: tc.fg.neutral[900],
    textAlign: "center",
  },
  subtitle: {
    marginTop: 10,
    fontFamily: fontFamily.regular,
    fontSize: 16,
    lineHeight: 22,
    color: tc.fg.neutral[500],
    textAlign: "center",
  },
  summary: {
    width: "100%",
    marginTop: 25,
    padding: 20,
    gap: 10,
    borderRadius: 24,
    backgroundColor: tc.bg.neutral[0],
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
  contactTitle: {
    alignSelf: "flex-start",
    marginTop: 17,
    marginBottom: 10,
    fontFamily: fontFamily.bold,
    fontSize: 20,
    color: tc.fg.neutral[900],
  },
  contact: {
    width: "100%",
    minHeight: 64,
    marginBottom: 16,
    padding: 12,
    borderRadius: 24,
    backgroundColor: tc.bg.neutral[0],
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  avatar: { width: 40, height: 40, borderRadius: 40 },
  contactCopy: { flex: 1, marginLeft: 0 },
  role: {
    fontFamily: fontFamily.regular,
    fontSize: 13,
    color: tc.fg.neutral[500],
  },
  name: {
    marginTop: 4,
    fontFamily: fontFamily.regular,
    fontSize: 15,
    color: tc.fg.neutral[900],
  },
  call: {
    width: 32,
    height: 32,
    borderRadius: 32,
    backgroundColor: tc.bg.navy[50],
    alignItems: "center",
    justifyContent: "center",
  },
  callDisabled: { opacity: 0.35 },
  footer: { padding: 32, backgroundColor: tc.bg.neutral[50] },
  button: {
    height: 50,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tc.bg.amber[400],
  },
  buttonText: {
    fontFamily: fontFamily.medium,
    fontSize: 18,
    color: tokens.color.neutral[900] /* text on amber stays dark in both themes */,
  },
}));
