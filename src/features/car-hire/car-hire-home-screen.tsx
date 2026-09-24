import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Image, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useState } from "react";
import { Icon, Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppHeader } from "@/features/home/components/app-header";
import { BottomNavigation } from "@/features/home/components/bottom-navigation";
import { ServiceSwitcher } from "@/features/home/components/service-switcher";
import { tokens } from "@/theme/tokens";
import { fontFamily } from "@/theme/typography";

type Car = {
  name: string;
  category: string;
  details: string;
  image: string;
};

const categories = ["All", "Economy", "Family", "SUV", "Luxury", "Bus"];

const cars: Car[] = [
  {
    name: "Mercedes-Benz G-Class",
    category: "Luxury",
    details: "AC · Bluetooth · Wi-Fi · Driver included",
    image:
      "https://images.unsplash.com/photo-1520031441872-265e4ff70366?auto=format&fit=crop&w=1000&q=85",
  },
  {
    name: "Toyota Camry",
    category: "Family",
    details: "AC · Bluetooth · Driver included",
    image:
      "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?auto=format&fit=crop&w=1000&q=85",
  },
  {
    name: "Kia Rio",
    category: "Economy",
    details: "AC · Bluetooth · Driver included",
    image:
      "https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=1000&q=85",
  },
  {
    name: "Toyota Hiace",
    category: "Bus",
    details: "AC · 14 seats · Driver included",
    image:
      "https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=1000&q=85",
  },
];

export function CarHireHomeScreen() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const visibleCars = selectedCategory === "All" ? cars : cars.filter((car) => car.category === selectedCategory);

  return (
    <SafeAreaView edges={["left", "right"]} style={styles.screen}>
      <StatusBar style="light" />
      <AppHeader />
      <ScrollView
        showsVerticalScrollIndicator={false}
        bounces={false}
        style={styles.scroll}
      >
        <View style={styles.content}>
          <ServiceSwitcher />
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
            {visibleCars.map((car) => (
              <CarCard key={car.name} car={car} />
            ))}
          </View>
        </View>
      </ScrollView>
      <BottomNavigation />
    </SafeAreaView>
  );
}

function CarCard({ car }: { car: Car }) {
  return (
    <View style={styles.card}>
      <View>
        <Image
          source={{ uri: car.image }}
          style={styles.carImage}
          resizeMode="cover"
        />
        <View style={styles.escrowBadge}>
          <Icon
            source="shield-check-outline"
            size={12}
            color={tokens.color.navy[700]}
          />
          <Text style={styles.escrowText}>Escrow</Text>
        </View>
      </View>
      <View style={styles.cardBody}>
        <View style={styles.titleRow}>
          <Text style={styles.carName}>{car.name}</Text>
          <Text style={styles.categoryText}>{car.category}</Text>
        </View>
        <Text style={styles.details}>{car.details}</Text>
        <View style={styles.actions}>
          <Pressable
            style={styles.detailsButton}
            accessibilityRole="button"
            onPress={() => router.push("/car-hire-details")}
          >
            <Text style={styles.detailsButtonText}>View details</Text>
          </Pressable>
          <Pressable
            style={styles.bookButton}
            accessibilityRole="button"
            onPress={() => router.push("/car-hire-booking")}
          >
            <Text style={styles.bookButtonText}>Book now</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.neutral[50] },
  scroll: { flex: 1 },
  content: { paddingTop: 16, paddingBottom: 24, gap: 16 },
  categories: { gap: 10, paddingHorizontal: 16 },
  category: {
    height: 40,
    paddingHorizontal: 18,
    borderRadius: tokens.radius.medium,
    borderWidth: 1,
    borderColor: tokens.color.neutral[200],
    backgroundColor: tokens.color.neutral[0],
    justifyContent: "center",
    alignItems: "center",
  },
  selectedCategory: {
    backgroundColor: tokens.color.navy[700],
    borderColor: tokens.color.navy[700],
  },
  categoryLabel: {
    color: tokens.color.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 13,
  },
  selectedCategoryLabel: {
    color: tokens.color.neutral[0],
    fontFamily: fontFamily.medium,
  },
  list: { gap: 16, paddingHorizontal: 16 },
  card: {
    overflow: "hidden",
    borderRadius: tokens.radius.large,
    backgroundColor: tokens.color.neutral[0],
  },
  carImage: {
    width: "100%",
    height: 208,
    backgroundColor: tokens.color.neutral[200],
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
    color: tokens.color.navy[700],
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
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.medium,
    fontSize: 20,
    lineHeight: 26,
  },
  categoryText: {
    color: tokens.color.neutral[400],
    fontFamily: fontFamily.regular,
    fontSize: 13,
  },
  details: {
    color: tokens.color.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 14,
  },
  actions: { flexDirection: "row", gap: 10, marginTop: 6 },
  detailsButton: {
    flex: 1,
    height: 50,
    borderRadius: tokens.radius.medium,
    borderWidth: 1,
    borderColor: tokens.color.neutral[200],
    alignItems: "center",
    justifyContent: "center",
  },
  detailsButtonText: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.medium,
    fontSize: 17,
  },
  bookButton: {
    flex: 1,
    height: 50,
    borderRadius: tokens.radius.medium,
    backgroundColor: tokens.color.amber[400],
    alignItems: "center",
    justifyContent: "center",
  },
  bookButtonText: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.medium,
    fontSize: 17,
  },
});

export default CarHireHomeScreen;
