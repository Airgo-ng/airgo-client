import { router, useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import { useRef, useState } from "react";
import { Image, Pressable, ScrollView, useWindowDimensions, View } from "react-native";
import { Icon, Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

import { tokens } from "@/theme/tokens";

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from "@/theme/typography";
import { carHireApi, carImage, carImages } from "@/features/car-hire/api";
import { useCarHireStore } from "@/store/car-hire-store";


export default function CarHireDetailsScreen() {
  const tc = useColors();
  const styles = useStyles();
  const { width: windowWidth } = useWindowDimensions();
  const [containerWidth, setContainerWidth] = useState(windowWidth);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const carouselRef = useRef<ScrollView>(null);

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
  const images = car ? carImages(car) : [];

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
  const slideWidth = containerWidth || windowWidth;

  return (
    <SafeAreaView edges={["bottom"]} style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View
          style={styles.hero}
          onLayout={(e) => {
            const w = e.nativeEvent.layout.width;
            if (w > 0) setContainerWidth(w);
          }}
        >
          {/* Swipeable Carousel */}
          <ScrollView
            ref={carouselRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            scrollEventThrottle={16}
            onMomentumScrollEnd={(e) => {
              const offset = e.nativeEvent.contentOffset.x;
              const index = Math.round(offset / slideWidth);
              setActiveImageIndex(index);
            }}
            style={styles.carousel}
          >
            {images.map((uri, index) => (
              <Image
                key={`${uri}-${index}`}
                source={{ uri }}
                style={[styles.heroImage, { width: slideWidth }]}
                resizeMode="cover"
              />
            ))}
          </ScrollView>

          {/* Previous / Next Chevron Buttons */}
          {images.length > 1 && activeImageIndex > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Previous image"
              onPress={() => {
                const nextIdx = Math.max(0, activeImageIndex - 1);
                carouselRef.current?.scrollTo({ x: nextIdx * slideWidth, animated: true });
                setActiveImageIndex(nextIdx);
              }}
              style={[styles.arrowButton, styles.prevButton]}
            >
              <Icon source="chevron-left" size={22} color={tc.fg.neutral[900]} />
            </Pressable>
          ) : null}

          {images.length > 1 && activeImageIndex < images.length - 1 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Next image"
              onPress={() => {
                const nextIdx = Math.min(images.length - 1, activeImageIndex + 1);
                carouselRef.current?.scrollTo({ x: nextIdx * slideWidth, animated: true });
                setActiveImageIndex(nextIdx);
              }}
              style={[styles.arrowButton, styles.nextButton]}
            >
              <Icon source="chevron-right" size={22} color={tc.fg.neutral[900]} />
            </Pressable>
          ) : null}

          {/* Pagination Dots Indicator */}
          {images.length > 1 ? (
            <View style={styles.paginationDots}>
              {images.map((_, idx) => (
                <Pressable
                  key={idx}
                  onPress={() => {
                    carouselRef.current?.scrollTo({ x: idx * slideWidth, animated: true });
                    setActiveImageIndex(idx);
                  }}
                  style={[
                    styles.dot,
                    idx === activeImageIndex ? styles.activeDot : styles.inactiveDot,
                  ]}
                />
              ))}
            </View>
          ) : null}

          {/* Photo Counter Badge */}
          {images.length > 1 ? (
            <View style={styles.photoBadge}>
              <Icon source="camera-outline" size={13} color="#ffffff" />
              <Text style={styles.photoBadgeText}>{`${activeImageIndex + 1} / ${images.length}`}</Text>
            </View>
          ) : null}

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
          <PersonCard name={car.driverName || "Assigned by the owner"} detail="Licensed driver" />
          <Text style={styles.sectionTitle}>Car owned by</Text>
          <PersonCard name="Verified Airgo partner" detail="Vehicle owner" />
        </View>
      </ScrollView>
      <View style={styles.footer}>
        <Pressable
          accessibilityRole="button"
          onPress={book}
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
  const tc = useColors();
  const styles = useStyles();
  return (
    <View style={[styles.stat, wide && styles.wideStat]}>
      <Icon source={icon} size={19} color={tc.fg.neutral[500]} />
      <Text style={styles.statText}>{label}</Text>
    </View>
  );
}

/** No stock photos: a stranger's face would read as the customer's real driver or owner. */
function PersonCard({ name, detail }: { name: string; detail: string }) {
  const styles = useStyles();
  return (
    <View style={styles.personCard}>
      <View style={[styles.avatar, styles.initialAvatar]}>
        <Text style={styles.initialText}>{name.charAt(0).toUpperCase()}</Text>
      </View>
      <View>
        <Text style={styles.personName}>{name}</Text>
        <Text style={styles.personDetail}>{detail}</Text>
      </View>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  initialAvatar: { alignItems: 'center', justifyContent: 'center', backgroundColor: tc.bg.navy[50] },
  initialText: { color: tc.fg.navy[700], fontFamily: fontFamily.semibold, fontSize: 16 },
  screen: { flex: 1, backgroundColor: tc.bg.neutral[50] },
  loading: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16 },
  scrollContent: { paddingBottom: 24 },
  hero: { height: 280, position: "relative" },
  carousel: { width: "100%", height: 280 },
  heroImage: { height: 280 },
  paginationDots: {
    position: "absolute",
    bottom: 12,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  activeDot: {
    width: 22,
    backgroundColor: "#ffffff",
  },
  inactiveDot: {
    width: 6,
    backgroundColor: "rgba(255,255,255,0.45)",
  },
  photoBadge: {
    position: "absolute",
    bottom: 10,
    right: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  photoBadgeText: {
    color: "#ffffff",
    fontFamily: fontFamily.medium,
    fontSize: 11,
  },
  arrowButton: {
    position: "absolute",
    top: 130,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(255,255,255,0.9)",
    alignItems: "center",
    justifyContent: "center",
  },
  prevButton: { left: 14 },
  nextButton: { right: 14 },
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
  // The owner prices each hire, so the footer is just the button, full width.
  bookButton: {
    width: "100%",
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
