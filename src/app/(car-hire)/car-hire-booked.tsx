import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import {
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
import { fontFamily } from "@/theme/typography";

const driverImage =
  "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=85";
const ownerImage =
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=85";

export default function CarHireBookedScreen() {
  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.successIcon}>
          <Icon source="check" size={44} color={tokens.color.green[700]} />
        </View>
        <Text style={styles.title}>Your car is booked</Text>
        <Text style={styles.subtitle}>
          Victor and David are expecting you Fri, 19{`\n`}Sep at 8:00 AM in Wuse
          2.
        </Text>
        <View style={styles.summary}>
          <SummaryRow label="Booking ref" value="AGO-CH8204" />
          <SummaryRow label="Paid" value="₦299,700" />
          <SummaryRow
            label="Released to Victor"
            value="1 hour after your hire starts"
          />
        </View>
        <Text style={styles.contactTitle}>Their contact</Text>
        <ContactCard image={driverImage} role="DRIVER" name="David Okonkwo" />
        <ContactCard image={ownerImage} role="OWNER" name="Victor O." />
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
}: {
  image: string;
  role: string;
  name: string;
}) {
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
        onPress={() => Linking.openURL("tel:08000000000")}
        style={styles.call}
      >
        <Icon source="phone-outline" size={30} color={tokens.color.navy[700]} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.neutral[50] },
  content: {
    padding: 32,
    paddingTop: 112,
    paddingBottom: 150,
    alignItems: "center",
  },
  successIcon: {
    width: 144,
    height: 144,
    borderRadius: 72,
    backgroundColor: tokens.color.green[50],
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 34,
  },
  title: {
    fontFamily: fontFamily.bold,
    fontSize: 42,
    color: tokens.color.neutral[900],
    textAlign: "center",
  },
  subtitle: {
    marginTop: 22,
    fontFamily: fontFamily.regular,
    fontSize: 24,
    lineHeight: 34,
    color: tokens.color.neutral[500],
    textAlign: "center",
  },
  summary: {
    width: "100%",
    marginTop: 50,
    padding: 24,
    gap: 20,
    borderRadius: 24,
    backgroundColor: tokens.color.neutral[0],
  },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 16 },
  label: {
    fontFamily: fontFamily.regular,
    fontSize: 21,
    color: tokens.color.neutral[500],
  },
  value: {
    flex: 1,
    textAlign: "right",
    fontFamily: fontFamily.regular,
    fontSize: 21,
    color: tokens.color.neutral[900],
  },
  contactTitle: {
    alignSelf: "flex-start",
    marginTop: 34,
    marginBottom: 20,
    fontFamily: fontFamily.bold,
    fontSize: 34,
    color: tokens.color.neutral[900],
  },
  contact: {
    width: "100%",
    minHeight: 128,
    marginBottom: 16,
    padding: 24,
    borderRadius: 24,
    backgroundColor: tokens.color.neutral[0],
    flexDirection: "row",
    alignItems: "center",
    gap: 0,
  },
  avatar: { width: 80, height: 80, borderRadius: 40 },
  contactCopy: { flex: 1, marginLeft: 0 },
  role: {
    fontFamily: fontFamily.regular,
    fontSize: 18,
    color: tokens.color.neutral[500],
  },
  name: {
    marginTop: 4,
    fontFamily: fontFamily.regular,
    fontSize: 25,
    color: tokens.color.neutral[900],
  },
  call: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: tokens.color.navy[50],
    alignItems: "center",
    justifyContent: "center",
  },
  footer: { padding: 32, backgroundColor: tokens.color.neutral[50] },
  button: {
    height: 88,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tokens.color.amber[400],
  },
  buttonText: {
    fontFamily: fontFamily.medium,
    fontSize: 26,
    color: tokens.color.neutral[900],
  },
});
