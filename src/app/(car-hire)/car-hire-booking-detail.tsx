import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Image, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Icon, Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

import { tokens } from "@/theme/tokens";
import { fontFamily } from "@/theme/typography";

const carImage =
  "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&w=1200&q=85";
const driverImage =
  "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=85";
const ownerImage =
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=85";

export default function CarHireBookingDetailScreen() {
  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <StatusBar style="dark" />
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
            color={tokens.color.neutral[900]}
          />
        </Pressable>
        <Text style={styles.headerTitle}>Booking detail</Text>
      </View>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Image
          source={{ uri: carImage }}
          style={styles.hero}
          resizeMode="cover"
        />
        <Text style={styles.title}>Mercedes-Benz G-Class</Text>
        <Text style={styles.upcoming}>
          Upcoming · Fri, 19 Sep – 22 Sep 2026
        </Text>
        <PersonCard
          image={ownerImage}
          role="OWNER"
          name="Victor O."
          detail="4.8 · 12 cars hired"
        />
        <PersonCard
          image={driverImage}
          role="DRIVER"
          name="David Okonkwo"
          detail="4.9 · licensed driver"
        />
        <Text style={styles.sectionTitle}>Payment</Text>
        <View style={styles.paymentCard}>
          <SummaryRow label="Booking ref" value="AGO-CH8204" />
          <SummaryRow label="Total paid" value="₦299,700" />
          <SummaryRow
            label={"Held in escrow, released to\nVictor"}
            value="1 hour after hire starts"
          />
        </View>
      </ScrollView>
      <View style={styles.footer}>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/cancel-booking")}
          style={styles.cancelButton}
        >
          <Text style={styles.cancelText}>Cancel booking</Text>
        </Pressable>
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

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}
function PersonCard({
  image,
  role,
  name,
  detail,
}: {
  image: string;
  role: string;
  name: string;
  detail: string;
}) {
  return (
    <View style={styles.personCard}>
      <Image source={{ uri: image }} style={styles.avatar} />
      <View>
        <Text style={styles.role}>{role}</Text>
        <Text style={styles.personName}>{name}</Text>
        <Text style={styles.detail}>{detail}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.neutral[50] },
  header: {
    height: 70,
    paddingHorizontal: 32,
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
    backgroundColor: tokens.color.neutral[0],
    borderBottomWidth: 1,
    borderBottomColor: tokens.color.neutral[200],
  },
  backButton: { padding: 2 },
  headerTitle: {
    fontFamily: fontFamily.medium,
    fontSize: 20,
    color: tokens.color.neutral[900],
  },
  content: { padding: 32, paddingBottom: 32 },
  hero: { width: "100%", height: 180, borderRadius: 12 },
  title: {
    marginTop: 17,
    fontFamily: fontFamily.bold,
    fontSize: 24,
    color: tokens.color.neutral[900],
  },
  upcoming: {
    marginTop: 4,
    fontFamily: fontFamily.regular,
    fontSize: 13,
    color: tokens.color.green[700],
  },
  personCard: {
    marginTop: 17,
    minHeight: 79,
    padding: 12,
    borderRadius: 12,
    backgroundColor: tokens.color.neutral[0],
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  avatar: { width: 40, height: 40, borderRadius: 40 },
  role: {
    fontFamily: fontFamily.regular,
    fontSize: 11,
    color: tokens.color.neutral[500],
  },
  personName: {
    marginTop: 5,
    fontFamily: fontFamily.regular,
    fontSize: 16,
    color: tokens.color.neutral[900],
  },
  detail: {
    marginTop: 5,
    fontFamily: fontFamily.regular,
    fontSize: 12,
    color: tokens.color.neutral[500],
  },
  sectionTitle: {
    marginTop: 20,
    marginBottom: 10,
    fontFamily: fontFamily.bold,
    fontSize: 18,
    color: tokens.color.neutral[900],
  },
  paymentCard: {
    padding: 12,
    gap: 11,
    borderRadius: 12,
    backgroundColor: tokens.color.neutral[0],
  },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
  label: {
    flex: 1,
    fontFamily: fontFamily.regular,
    fontSize: 12,
    color: tokens.color.neutral[500],
  },
  value: {
    flex: 1,
    textAlign: "right",
    fontFamily: fontFamily.regular,
    fontSize: 12,
    color: tokens.color.neutral[900],
  },
  footer: {
    padding: 32,
    borderTopWidth: 1,
    borderTopColor: tokens.color.neutral[200],
    backgroundColor: tokens.color.neutral[0],
  },
  cancelButton: {
    height: 44,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: tokens.color.neutral[300],
    alignItems: "center",
    justifyContent: "center",
  },
  cancelText: {
    fontFamily: fontFamily.medium,
    fontSize: 15,
    color: tokens.color.neutral[900],
  },
  homeButton: {
    height: 44,
    marginTop: 12,
    borderRadius: 9,
    backgroundColor: tokens.color.amber[400],
    alignItems: "center",
    justifyContent: "center",
  },
  homeText: {
    fontFamily: fontFamily.medium,
    fontSize: 15,
    color: tokens.color.neutral[900],
  },
});
