import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Image, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Icon, Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

import { tokens } from "@/theme/tokens";
import { fontFamily } from "@/theme/typography";

const carImage =
  "https://images.unsplash.com/photo-1520031441872-265e4ff70366?auto=format&fit=crop&w=1200&q=90";
const driverImage =
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=240&q=85";
const ownerImage =
  "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=240&q=85";

export default function CarHireDetailsScreen() {
  return (
    <SafeAreaView edges={["bottom"]} style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.hero}>
          <Image
            source={{ uri: carImage }}
            style={styles.heroImage}
            resizeMode="cover"
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => router.back()}
            style={[styles.floatingButton, styles.backButton]}
          >
            <Icon
              source="arrow-left"
              size={30}
              color={tokens.color.neutral[900]}
            />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Share car"
            style={[styles.floatingButton, styles.shareButton]}
          >
            <Icon
              source="share-variant-outline"
              size={28}
              color={tokens.color.neutral[900]}
            />
          </Pressable>
        </View>
        <View style={styles.body}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>Mercedes-Benz G-Class</Text>
            <View style={styles.escrow}>
              <Icon
                source="shield-check-outline"
                size={27}
                color={tokens.color.navy[700]}
              />
              <Text style={styles.escrowText}>Escrow</Text>
            </View>
          </View>
          <View style={styles.location}>
            <Icon
              source="map-marker-outline"
              size={28}
              color={tokens.color.neutral[500]}
            />
            <Text style={styles.locationText}>Wuse 2, Abuja</Text>
          </View>
          <View style={styles.stats}>
            <Stat icon="car" label="SUV" />
            <Stat icon="account-outline" label="4 seats" />
            <Stat icon="steering" label="Driver included" wide />
          </View>
          <View style={styles.notice}>
            <Icon
              source="shield-check-outline"
              size={32}
              color={tokens.color.navy[700]}
            />
            <Text style={styles.noticeText}>
              A licensed driver comes with this car and stays with you for the
              whole hire.
            </Text>
          </View>
          <Text style={styles.sectionTitle}>Features</Text>
          <View style={styles.featureRow}>
            {["AC", "Bluetooth", "Wi-Fi", "Leather seats"].map((feature) => (
              <View key={feature} style={styles.feature}>
                <Text style={styles.featureText}>{feature}</Text>
              </View>
            ))}
          </View>
          <Text style={styles.sectionTitle}>Your driver</Text>
          <PersonCard
            image={driverImage}
            name="David Okonkwo"
            detail="4.9 · licensed driver"
          />
          <Text style={styles.sectionTitle}>Car owned by</Text>
          <PersonCard
            image={ownerImage}
            name="Victor O."
            detail="4.8 · 12 cars hired"
          />
        </View>
      </ScrollView>
      <View style={styles.footer}>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/car-hire-booking")}
          style={styles.bookButton}
        >
          <Text style={styles.bookText}>Book now</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function Stat({
  icon,
  label,
  wide = false,
}: {
  icon: string;
  label: string;
  wide?: boolean;
}) {
  return (
    <View style={[styles.stat, wide && styles.wideStat]}>
      <Icon source={icon} size={30} color={tokens.color.neutral[500]} />
      <Text style={styles.statText}>{label}</Text>
    </View>
  );
}

function PersonCard({
  image,
  name,
  detail,
}: {
  image: string;
  name: string;
  detail: string;
}) {
  return (
    <View style={styles.personCard}>
      <Image source={{ uri: image }} style={styles.avatar} />
      <View>
        <Text style={styles.personName}>{name}</Text>
        <Text style={styles.personDetail}>
          <Text style={styles.star}>★</Text> {detail}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.neutral[50] },
  scrollContent: { paddingBottom: 24 },
  hero: { height: 520, position: "relative" },
  heroImage: { width: "100%", height: "100%" },
  floatingButton: {
    position: "absolute",
    top: 104,
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "rgba(255,255,255,0.92)",
    alignItems: "center",
    justifyContent: "center",
  },
  backButton: { left: 32 },
  shareButton: { right: 32 },
  body: { padding: 32, gap: 22 },
  titleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  title: {
    flex: 1,
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.bold,
    fontSize: 42,
    lineHeight: 50,
  },
  escrow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 14,
    height: 48,
    borderRadius: 12,
    backgroundColor: tokens.color.navy[50],
  },
  escrowText: {
    color: tokens.color.navy[700],
    fontFamily: fontFamily.medium,
    fontSize: 18,
  },
  location: { flexDirection: "row", alignItems: "center", gap: 10 },
  locationText: {
    color: tokens.color.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 25,
  },
  stats: { flexDirection: "row", gap: 16 },
  stat: {
    flex: 1,
    height: 88,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: tokens.color.neutral[200],
    backgroundColor: tokens.color.neutral[0],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingHorizontal: 12,
  },
  wideStat: { flex: 1.7 },
  statText: {
    color: tokens.color.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 20,
  },
  notice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
    padding: 24,
    borderRadius: 24,
    backgroundColor: tokens.color.navy[50],
  },
  noticeText: {
    flex: 1,
    color: tokens.color.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 20,
    lineHeight: 28,
  },
  sectionTitle: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.bold,
    fontSize: 28,
    marginTop: 22,
  },
  featureRow: { flexDirection: "row", flexWrap: "wrap", gap: 16 },
  feature: {
    paddingHorizontal: 26,
    height: 72,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: tokens.color.neutral[200],
    backgroundColor: tokens.color.neutral[0],
    justifyContent: "center",
  },
  featureText: {
    color: tokens.color.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 20,
  },
  personCard: {
    height: 136,
    borderRadius: 24,
    backgroundColor: tokens.color.neutral[0],
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 24,
    gap: 22,
  },
  avatar: { width: 88, height: 88, borderRadius: 44 },
  personName: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 25,
  },
  personDetail: {
    color: tokens.color.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 17,
    marginTop: 6,
  },
  star: { color: tokens.color.amber[400], fontSize: 22 },
  footer: {
    padding: 28,
    borderTopWidth: 1,
    borderTopColor: tokens.color.neutral[200],
    backgroundColor: tokens.color.neutral[0],
  },
  bookButton: {
    width: 248,
    height: 104,
    borderRadius: 18,
    backgroundColor: tokens.color.amber[400],
    alignItems: "center",
    justifyContent: "center",
  },
  bookText: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.medium,
    fontSize: 28,
  },
});

export { CarHireDetailsScreen };
