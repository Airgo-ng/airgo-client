import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Image,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import { Icon, Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

import { BottomNavigation } from "@/features/home/components/bottom-navigation";
import {
  type Booking,
  bookingAmount,
  imageSource,
  money,
  staysApi,
} from "@/features/stays/stays-api";
import { useBookingStore } from "@/store/booking-store";
import { useRideStore } from "@/store/ride-store";
import { tokens } from "@/theme/tokens";

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from "@/theme/typography";

type TimeTab = "Upcoming" | "Past";
type ActivityFilter = "All" | "Stays" | "Rides" | "Send" | "Car Hire";

const filters: ActivityFilter[] = ["All", "Stays", "Rides", "Send", "Car Hire"];

export function ActivityScreen() {
  const styles = useStyles();
  const tc = useColors();
  const bookingId = useBookingStore((state) => state.bookingId);

  const rideCompleted = useRideStore((state) => state.completed);
  const ridePickup = useRideStore((state) => state.pickup);
  const rideDropoff = useRideStore((state) => state.dropoff);
  const rideDriver = useRideStore((state) => state.driver);
  const rideFare = useRideStore((state) => state.fare);

  const [tab, setTab] = useState<TimeTab>("Upcoming");
  const [filter, setFilter] = useState<ActivityFilter>("All");

  const contentOpacity = useRef(new Animated.Value(1)).current;
  const contentTranslateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    contentOpacity.setValue(0.7);
    contentTranslateY.setValue(8);

    Animated.parallel([
      Animated.timing(contentOpacity, {
        toValue: 1,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.timing(contentTranslateY, {
        toValue: 0,
        duration: 220,
        useNativeDriver: true,
      }),
    ]).start();
  }, [tab, filter, contentOpacity, contentTranslateY]);

  const {
    data: booking,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["booking", bookingId],
    queryFn: () => staysApi.booking(bookingId),
    enabled: !!bookingId,
  });

  const visibleBooking = useMemo(() => {
    if (!booking) {
      return null;
    }

    const matchesFilter =
      filter === "All" ||
      (filter === "Stays" && booking.itemType === "hotel") ||
      (filter === "Car Hire" && booking.itemType === "car");

    if (!matchesFilter) {
      return null;
    }

    const past = isPastBooking(booking);

    if (tab === "Past" && !past) {
      return null;
    }

    if (tab === "Upcoming" && past) {
      return null;
    }

    return booking;
  }, [booking, filter, tab]);

  const showRide =
    rideCompleted && (filter === "All" || filter === "Rides") && tab === "Past";

  const hasActivity = showRide || Boolean(visibleBooking);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style={tc.dark ? "light" : "dark"} />

      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Activity</Text>

          <View style={styles.tabs}>
            <Pressable
              style={[styles.tab, tab === "Upcoming" && styles.activeTab]}
              onPress={() => setTab("Upcoming")}
            >
              <Text
                style={[
                  styles.tabText,
                  tab === "Upcoming" && styles.activeTabText,
                ]}
              >
                Upcoming
              </Text>
            </Pressable>

            <Pressable
              style={[styles.tab, tab === "Past" && styles.activeTab]}
              onPress={() => setTab("Past")}
            >
              <Text
                style={[styles.tabText, tab === "Past" && styles.activeTabText]}
              >
                Past
              </Text>
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filters}
          >
            {filters.map((item) => {
              const active = filter === item;

              return (
                <Pressable
                  key={item}
                  onPress={() => setFilter(item)}
                  style={[styles.filter, active && styles.activeFilter]}
                >
                  <Text
                    style={[
                      styles.filterText,
                      active && styles.activeFilterText,
                    ]}
                  >
                    {item}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        <Animated.View
          style={[
            styles.content,
            {
              opacity: contentOpacity,
              transform: [{ translateY: contentTranslateY }],
            },
          ]}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {isLoading && (
              <View style={styles.center}>
                <Text style={styles.mutedText}>Loading activity...</Text>
              </View>
            )}

            {error && (
              <View style={styles.center}>
                <Text style={styles.errorText}>
                  Unable to load your activity.
                </Text>
              </View>
            )}

            {!isLoading && !error && !hasActivity && <EmptyActivity />}

            {showRide && (
              <RideActivityCard
                pickup={ridePickup}
                dropoff={rideDropoff}
                driver={rideDriver}
                fare={rideFare}
              />
            )}

            {visibleBooking && <ActivityCard booking={visibleBooking} />}
          </ScrollView>
        </Animated.View>

        <BottomNavigation />
      </View>
    </SafeAreaView>
  );
}

function RideActivityCard({
  pickup,
  dropoff,
  driver,
  fare,
}: {
  pickup?: string | null;
  dropoff?: string | null;
  driver?: string | null;
  fare?: number | null;
}) {
  const tc = useColors();
  const styles = useStyles();
  return (
    <Pressable style={styles.card} onPress={() => router.push("/trip-details")}>
      <View style={styles.cardIcon}>
        <Icon source="car" size={22} color={tc.fg.navy[700]} />
      </View>

      <View style={styles.cardContent}>
        <Text style={styles.cardTitle}>Ride</Text>

        <Text style={styles.cardSubtitle}>
          {pickup || "Pickup"} → {dropoff || "Drop-off"}
        </Text>

        {driver ? <Text style={styles.cardMeta}>Driver: {driver}</Text> : null}

        {fare != null ? (
          <Text style={styles.cardAmount}>{money(fare)}</Text>
        ) : null}
      </View>

      <Icon
        source="chevron-right"
        size={22}
        color={tc.fg.neutral[500]}
      />
    </Pressable>
  );
}

function ActivityCard({ booking }: { booking: Booking }) {
  const tc = useColors();
  const styles = useStyles();
  const isStay = booking.itemType === "hotel";

  const { data: room } = useQuery({
    queryKey: ["room", booking.itemId],
    queryFn: () => staysApi.room(booking.itemId),
    enabled: isStay && Boolean(booking.itemId),
  });

  const roomName = room?.name;
  const hotelName = room?.hotelName;

  const title =
    booking.itemType === "hotel"
      ? hotelName || roomName || "Hotel booking"
      : "Car hire";

  const subtitle =
    booking.itemType === "hotel" ? roomName || "Stay" : "Car hire booking";

  const image = imageSource(room?.image ?? room?.images?.[0]);

  return (
    <Pressable style={styles.card}>
      {image ? (
        <Image source={image} style={styles.cardImage} />
      ) : (
        <View style={styles.cardIcon}>
          <Icon
            source={booking.itemType === "hotel" ? "bed" : "car"}
            size={22}
            color={tc.fg.navy[700]}
          />
        </View>
      )}

      <View style={styles.cardContent}>
        <Text style={styles.cardTitle}>{title}</Text>

        <Text style={styles.cardSubtitle}>{subtitle}</Text>

        <Text style={styles.cardMeta}>{formatBookingDates(booking)}</Text>

        <Text style={styles.cardAmount}>{money(bookingAmount(booking.itemId))}</Text>

        <Text style={styles.status}>{bookingStatus(booking)}</Text>
      </View>

      <Icon
        source="chevron-right"
        size={22}
        color={tc.fg.neutral[500]}
      />
    </Pressable>
  );
}

function EmptyActivity() {
  const tc = useColors();
  const styles = useStyles();
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Icon
          source="calendar-blank-outline"
          size={32}
          color={tc.fg.navy[700]}
        />
      </View>

      <Text style={styles.emptyTitle}>No activity yet</Text>

      <Text style={styles.emptyText}>
        Your bookings on this device will appear here.
      </Text>
    </View>
  );
}

function isPastBooking(booking: Booking) {
  const status = String(booking.status ?? "").toLowerCase();

  if (
    status === "completed" ||
    status === "cancelled" ||
    status === "refunded"
  ) {
    return true;
  }

  if (!booking.checkOut) {
    return false;
  }

  const checkout = new Date(booking.checkOut);

  if (Number.isNaN(checkout.getTime())) {
    return false;
  }

  return checkout.getTime() < Date.now();
}

function bookingStatus(booking: Booking) {
  const status = String(booking.status ?? "").toLowerCase();

  if (status === "completed") return "Completed";
  if (status === "cancelled") return "Cancelled";
  if (status === "refunded") return "Refunded";
  if (status === "confirmed") return "Confirmed";

  return booking.status || "Pending";
}

function formatBookingDates(booking: Booking) {
  if (!booking.checkIn || !booking.checkOut) {
    return "Dates unavailable";
  }

  const start = new Date(booking.checkIn);
  const end = new Date(booking.checkOut);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return "Dates unavailable";
  }

  return `${start.toLocaleDateString()} - ${end.toLocaleDateString()}`;
}

const useStyles = makeStyles((tc) => ({
  safeArea: {
    flex: 1,
    backgroundColor: tc.bg.neutral[0],
  },

  container: {
    flex: 1,
  },

  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },

  title: {
    fontFamily: fontFamily.bold,
    fontSize: 28,
    color: tc.fg.navy[900],
    marginBottom: 18,
  },

  tabs: {
    flexDirection: "row",
    gap: 24,
    borderBottomWidth: 1,
    borderBottomColor: tc.bg.neutral[200],
  },

  tab: {
    paddingBottom: 12,
  },

  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: tc.bg.navy[700],
  },

  tabText: {
    fontFamily: fontFamily.medium,
    fontSize: 15,
    color: tc.fg.neutral[500],
  },

  activeTabText: {
    color: tc.fg.navy[700],
  },

  filters: {
    minHeight: 46,
    alignItems: "center",
    gap: 8,
    paddingVertical: 8,
  },

  filter: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: tc.bg.neutral[100],
  },

  activeFilter: {
    backgroundColor: tc.bg.navy[700],
  },

  filterText: {
    fontFamily: fontFamily.medium,
    fontSize: 13,
    color: tc.fg.neutral[600],
  },

  activeFilterText: {
    color: tc.fg.neutral[0],
  },

  content: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 120,
  },

  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    marginBottom: 12,
    borderRadius: 16,
    backgroundColor: tc.bg.neutral[0],
    borderWidth: 1,
    borderColor: tc.bg.neutral[200],
  },

  cardIcon: {
    width: 46,
    height: 46,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tc.bg.neutral[100],
  },

  cardImage: {
    width: 58,
    height: 58,
    borderRadius: 12,
  },

  cardContent: {
    flex: 1,
    marginLeft: 12,
  },

  cardTitle: {
    fontFamily: fontFamily.bold,
    fontSize: 16,
    color: tc.fg.navy[900],
  },

  cardSubtitle: {
    marginTop: 3,
    fontFamily: fontFamily.regular,
    fontSize: 13,
    color: tc.fg.neutral[600],
  },

  cardMeta: {
    marginTop: 4,
    fontFamily: fontFamily.regular,
    fontSize: 12,
    color: tc.fg.neutral[500],
  },

  cardAmount: {
    marginTop: 6,
    fontFamily: fontFamily.bold,
    fontSize: 14,
    color: tc.fg.navy[700],
  },

  status: {
    marginTop: 4,
    fontFamily: fontFamily.medium,
    fontSize: 12,
    color: tc.fg.green[700],
  },

  center: {
    paddingVertical: 40,
    alignItems: "center",
  },

  mutedText: {
    color: tc.fg.neutral[500],
    fontFamily: fontFamily.regular,
  },

  errorText: {
    color: tc.fg.danger,
    fontFamily: fontFamily.medium,
  },

  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 70,
    paddingHorizontal: 30,
  },

  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tc.bg.neutral[100],
    marginBottom: 16,
  },

  emptyTitle: {
    fontFamily: fontFamily.bold,
    fontSize: 18,
    color: tc.fg.navy[900],
  },

  emptyText: {
    marginTop: 8,
    textAlign: "center",
    fontFamily: fontFamily.regular,
    fontSize: 14,
    color: tc.fg.neutral[500],
  },
}));
