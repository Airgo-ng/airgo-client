import { router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, Image, Pressable, ScrollView, View } from "react-native";
import { useState } from "react";
import { Icon, Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

import { ActiveTripBanner } from "@/features/active/active-trip-banner";
import { AppHeader } from "@/features/home/components/app-header";
import { carHireApi, carImage, type Car } from "@/features/car-hire/api";
import { BottomNavigation } from "@/features/home/components/bottom-navigation";
import { ServiceSwitcher } from "@/features/home/components/service-switcher";
import { tokens } from "@/theme/tokens";

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from "@/theme/typography";
import { useCarHireStore } from "@/store/car-hire-store";

const categories = ["All", "Economy", "Family", "SUV", "Luxury", "Bus"];

function categoryFor(car: Car) {
  if (car.vehicleCategory === "shuttle" || /bus|hiace|van/i.test(car.type)) return "Bus";
  if (/suv|jeep/i.test(car.type)) return "SUV";
  if (/luxury|executive|premium/i.test(car.type)) return "Luxury";
  if (/family|saloon|sedan/i.test(car.type)) return "Family";
  return "Economy";
}

export function CarHireHomeScreen() {
  const tc = useColors();
  const styles = useStyles();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const cars = useQuery({ queryKey: ["car-hire-cars"], queryFn: carHireApi.listCars });
  const visibleCars = (cars.data ?? []).filter(
    (car) => selectedCategory === "All" || categoryFor(car) === selectedCategory,
  );

  return (
    <SafeAreaView edges={["left", "right"]} style={styles.screen}>
      <StatusBar style="light" />
      <AppHeader subtitle="Car hire payments are held in escrow" />
      <ServiceSwitcher />
      <ScrollView
        showsVerticalScrollIndicator={false}
        bounces={false}
        style={styles.scroll}
      >
        <View style={styles.content}>
          {/* A request the customer left (waiting for a price, a price to answer, or payment). */}
          <ActiveTripBanner kind="car-hire" style={styles.banner} />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categories}
          >
            {categories.map((category, index) => (
              <Pressable
                key={category}
                onPress={() => setSelectedCategory(category)}
                style={[
                  styles.category,
                  selectedCategory === category && styles.selectedCategory,
                ]}
              >
                <Text
                  style={[
                    styles.categoryLabel,
                    selectedCategory === category && styles.selectedCategoryLabel,
                  ]}
                >
                  {category}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
          <View style={styles.list}>
            {cars.isLoading ? <ActivityIndicator color={tc.fg.navy[700]} /> : null}
            {cars.isError ? (
              <Pressable onPress={() => void cars.refetch()} style={styles.empty}>
                <Text style={styles.emptyText}>Could not load cars. Tap to retry.</Text>
              </Pressable>
            ) : null}
            {visibleCars.map((car) => (
              <CarCard key={car._id} car={car} />
            ))}
            {!cars.isLoading && !cars.isError && visibleCars.length === 0 ? (
              <View style={styles.empty}><Text style={styles.emptyText}>No cars are available in this category.</Text></View>
            ) : null}
          </View>
        </View>
      </ScrollView>
      <BottomNavigation />
    </SafeAreaView>
  );
}

function CarCard({ car }: { car: Car }) {
  const tc = useColors();
  const styles = useStyles();
  const selectCar = useCarHireStore((state) => state.selectCar);
  const open = (screen: "/car-hire-details" | "/car-hire-booking") => {
    selectCar(car);
    router.push({ pathname: screen, params: { carId: car._id } });
  };
  const category = categoryFor(car);
  return (
    <View style={styles.card}>
      <View>
        <Image
          source={{ uri: carImage(car) }}
          style={styles.carImage}
          resizeMode="cover"
        />
        <View style={styles.escrowBadge}>
          <Icon
            source="shield-check-outline"
            size={12}
            color={tc.fg.navy[700]}
          />
          <Text style={styles.escrowText}>Escrow</Text>
        </View>
      </View>
      <View style={styles.cardBody}>
        <View style={styles.titleRow}>
          <Text style={styles.carName}>{car.name}</Text>
          <Text style={styles.categoryText}>{category}</Text>
        </View>
        <Text style={styles.details}>
          {[car.features, car.capacity && `${car.capacity} seats`, "Driver included"].filter(Boolean).join(" · ")}
        </Text>
        <View style={styles.actions}>
          <Pressable
            style={styles.detailsButton}
            accessibilityRole="button"
            onPress={() => open("/car-hire-details")}
          >
            <Text style={styles.detailsButtonText}>View details</Text>
          </Pressable>
          <Pressable
            style={styles.bookButton}
            accessibilityRole="button"
            onPress={() => open("/car-hire-booking")}
          >
            <Text style={styles.bookButtonText}>Book now</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, backgroundColor: tc.bg.neutral[50] },
  scroll: { flex: 1 },
  content: { paddingTop: 12, paddingBottom: 24, gap: 16 },
  categories: { gap: 10, paddingHorizontal: 16 },
  banner: { marginHorizontal: 16 },
  category: {
    height: 40,
    paddingHorizontal: 18,
    borderRadius: tokens.radius.medium,
    borderWidth: 1,
    borderColor: tc.bg.neutral[200],
    backgroundColor: tc.bg.neutral[0],
    justifyContent: "center",
    alignItems: "center",
  },
  selectedCategory: {
    backgroundColor: tc.bg.navy[700],
    borderColor: tc.bg.navy[700],
  },
  categoryLabel: {
    color: tc.fg.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 13,
  },
  selectedCategoryLabel: {
    color: tc.fg.neutral[0],
    fontFamily: fontFamily.medium,
  },
  list: { gap: 16, paddingHorizontal: 16 },
  card: {
    overflow: "hidden",
    borderRadius: tokens.radius.large,
    backgroundColor: tc.bg.neutral[0],
  },
  carImage: {
    width: "100%",
    height: 180,
    backgroundColor: tc.bg.neutral[200],
  },
  escrowBadge: {
    position: "absolute",
    top: 14,
    left: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 8,
    height: 32,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.94)",
  },
  escrowText: {
    color: tc.fg.navy[700],
    fontFamily: fontFamily.medium,
    fontSize: 12,
  },
  cardBody: { padding: 16, gap: 8 },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  carName: {
    flex: 1,
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.medium,
    fontSize: 20,
    lineHeight: 26,
  },
  categoryText: {
    color: tc.fg.neutral[400],
    fontFamily: fontFamily.regular,
    fontSize: 13,
  },
  details: {
    color: tc.fg.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 14,
  },
  empty: { minHeight: 90, alignItems: "center", justifyContent: "center", padding: 20 },
  emptyText: { color: tc.fg.neutral[500], fontFamily: fontFamily.regular, textAlign: "center" },
  actions: { flexDirection: "row", gap: 10, marginTop: 6 },
  detailsButton: {
    flex: 1,
    height: 50,
    borderRadius: tokens.radius.medium,
    borderWidth: 1,
    borderColor: tc.bg.neutral[200],
    alignItems: "center",
    justifyContent: "center",
  },
  detailsButtonText: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.medium,
    fontSize: 17,
  },
  bookButton: {
    flex: 1,
    height: 50,
    borderRadius: tokens.radius.medium,
    backgroundColor: tc.bg.amber[400],
    alignItems: "center",
    justifyContent: "center",
  },
  bookButtonText: {
    color: tokens.color.neutral[900] /* text on amber stays dark in both themes */,
    fontFamily: fontFamily.medium,
    fontSize: 17,
  },
}));

export default CarHireHomeScreen;
