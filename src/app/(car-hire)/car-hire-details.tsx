import { router, useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import { Image, Pressable, ScrollView, View } from "react-native";
import { Icon, Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

import { tokens } from "@/theme/tokens";

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from "@/theme/typography";
import { carHireApi, carImage, carPrice } from "@/features/car-hire/api";
import { useCarHireStore } from "@/store/car-hire-store";

const driverImage =
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=240&q=85";
const ownerImage =
  "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=240&q=85";

export default function CarHireDetailsScreen() {
  const tc = useColors();
  const styles = useStyles();
  const params = useLocalSearchParams<{ carId?: string }>();
  const cachedCar = useCarHireStore((state) => state.selectedCar);
  const selectCar = useCarHireStore((state) => state.selectCar);
  const carId = params.carId || cachedCar?._id;
  const query = useQuery({
    queryKey: ["car-hire-car", carId],
    queryFn: () => carHireApi.getCar(carId!),
    enabled: Boolean(carId),
    initialData: cachedCar?._id === carId ? cachedCar : undefined,
  });
  const car = query.data;
  const book = () => {
    if (!car) return;
    selectCar(car);
    router.push({ pathname: "/car-hire-booking", params: { carId: car._id } });
  };

  if (!car) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.loading}>
          <Text style={styles.locationText}>{query.isError ? "This car is no longer available." : "Loading car…"}</Text>
          {query.isError ? <Pressable onPress={() => router.back()}><Text style={styles.star}>Go back</Text></Pressable> : null}
        </View>
      </SafeAreaView>
    );
  }
  const features = (car.features || "Air conditioning").split(/[,·]/).map((item) => item.trim()).filter(Boolean);
  return (
    <SafeAreaView edges={["bottom"]} style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.hero}>
          <Image
            source={{ uri: carImage(car) }}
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
              size={19}
              color={tc.fg.neutral[900]}
            />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Share car"
            style={[styles.floatingButton, styles.shareButton]}
          >
            <Icon
              source="share-variant-outline"
              size={19}
              color={tc.fg.neutral[900]}
            />
          </Pressable>
        </View>
        <View style={styles.body}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{car.name}</Text>
            <View style={styles.escrow}>
              <Icon
                source="shield-check-outline"
                size={19}
                color={tc.fg.navy[700]}
              />
              <Text style={styles.escrowText}>Escrow</Text>
            </View>
          </View>
          <View style={styles.location}>
            <Icon
              source="map-marker-outline"
              size={19}
              color={tc.fg.neutral[500]}
            />
            <Text style={styles.locationText}>{[car.location, car.state].filter(Boolean).join(", ") || "Location available after booking"}</Text>
          </View>
          <View style={styles.stats}>
            <Stat icon="car" label={car.type} />
            <Stat icon="account-outline" label={car.capacity ? `${car.capacity} seats` : "Seats"} />
            <Stat icon="steering" label="Driver included" wide />
          </View>
          <View style={styles.notice}>
            <Icon
              source="shield-check-outline"
              size={19}
              color={tc.fg.navy[700]}
            />
            <Text style={styles.noticeText}>
              A licensed driver comes with this car and stays with you for the
              whole hire.
            </Text>
          </View>
          <Text style={styles.sectionTitle}>Features</Text>
          <View style={styles.featureRow}>
            {features.map((feature) => (
              <View key={feature} style={styles.feature}>
                <Text style={styles.featureText}>{feature}</Text>
              </View>
            ))}
          </View>
          <Text style={styles.sectionTitle}>Your driver</Text>
          <PersonCard
            image={driverImage}
            name={car.driverName || "Assigned after booking"}
            detail="Licensed driver"
          />
          <Text style={styles.sectionTitle}>Car owned by</Text>
          <PersonCard
            image={ownerImage}
            name="Verified AirGo partner"
            detail="Vehicle owner"
          />
        </View>
      </ScrollView>
      <View style={styles.footer}>
        <Pressable
          accessibilityRole="button"
          onPress={book}
          style={styles.bookButton}
        >
          <Text style={styles.bookText}>Book for ₦{carPrice(car).toLocaleString()} / day</Text>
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
  const tc = useColors();
  const styles = useStyles();
  return (
    <View style={[styles.stat, wide && styles.wideStat]}>
      <Icon source={icon} size={19} color={tc.fg.neutral[500]} />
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
  const styles = useStyles();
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

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, backgroundColor: tc.bg.neutral[50] },
  loading: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16 },
  scrollContent: { paddingBottom: 24 },
  hero: { height: 280, position: "relative" },
  heroImage: { width: "100%", height: "100%" },
  floatingButton: {
    position: "absolute",
    top: 60,
    width: 30,
    height: 30,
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
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.bold,
    fontSize: 25,
    lineHeight: 30,
  },
  escrow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    height: 30,
    borderRadius: 12,
    backgroundColor: tc.bg.navy[50],
  },
  escrowText: {
    color: tc.fg.navy[700],
    fontFamily: fontFamily.medium,
    fontSize: 13,
  },
  location: { flexDirection: "row", alignItems: "center", gap: 10 },
  locationText: {
    color: tc.fg.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 15,
  },
  stats: { flexDirection: "row", gap: 16 },
  stat: {
    flex: 1,
    height: 50,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: tc.bg.neutral[200],
    backgroundColor: tc.bg.neutral[0],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingHorizontal: 13,
  },
  wideStat: { flex: 1.7 },
  statText: {
    color: tc.fg.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 14,
  },
  notice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
    padding: 18,
    borderRadius: 24,
    backgroundColor: tc.bg.navy[50],
  },
  noticeText: {
    flex: 1,
    color: tc.fg.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 15,
    lineHeight: 18,
  },
  sectionTitle: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.bold,
    fontSize: 18,
    marginTop: 10,
  },
  featureRow: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  feature: {
    paddingHorizontal: 15,
    height: 40,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: tc.bg.neutral[200],
    backgroundColor: tc.bg.neutral[0],
    justifyContent: "center",
  },
  featureText: {
    color: tc.fg.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 12,
  },
  personCard: {
    height: 90,
    borderRadius: 24,
    backgroundColor: tc.bg.neutral[0],
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 19,
    gap: 20,
  },
  avatar: { width: 50, height: 50, borderRadius: 44 },
  personName: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 19,
  },
  personDetail: {
    color: tc.fg.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 13,
    marginTop: 4,
  },
  star: { color: tc.fg.amber[400], fontSize: 13 },
  footer: {
    padding: 28,
    borderTopWidth: 1,
    borderTopColor: tc.bg.neutral[200],
    backgroundColor: tc.bg.neutral[0],
  },
  bookButton: {
    width: 124,
    height: 52,
    borderRadius: 18,
    backgroundColor: tc.bg.amber[400],
    alignItems: "center",
    justifyContent: "center",
  },
  bookText: {
    color: tokens.color.neutral[900] /* text on amber stays dark in both themes */,
    fontFamily: fontFamily.medium,
    fontSize: 15,
    fontWeight: "500",
  },
}));

export { CarHireDetailsScreen };
