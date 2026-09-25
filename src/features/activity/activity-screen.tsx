import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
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
import { fontFamily } from "@/theme/typography";

type TimeTab = "Upcoming" | "Past";
type ActivityFilter = "All" | "Stays" | "Rides" | "Send" | "Car Hire";

const filters: ActivityFilter[] = ["All", "Stays", "Rides", "Send", "Car Hire"];

export function ActivityScreen() {
  const bookingId = useBookingStore((state) => state.bookingId);
  const rideCompleted = useRideStore((state) => state.completed);
  const ridePickup = useRideStore((state) => state.pickup);
  const rideDropoff =
    useRideStore((state) => state.dropoff) || "Jabi Motor Park";
  const rideDriver = useRideStore((state) => state.selectedDriver);
  const rideFare = useRideStore((state) => state.agreedFare);
  const [tab, setTab] = useState<TimeTab>("Upcoming");
  const [filter, setFilter] = useState<ActivityFilter>("All");
  const contentOpacity = useRef(new Animated.Value(1)).current;
  const contentTranslateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    contentOpacity.setValue(0.35);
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
  const { data: room } = useQuery({
    queryKey: ["room", booking?.itemId],
    queryFn: () => staysApi.room(booking!.itemId),
    enabled: booking?.itemType === "hotel" && !!booking.itemId,
  });
  const visibleBooking = useMemo(() => {
    if (!booking) return null;
    const matchesType =
      filter === "All" ||
      (filter === "Stays" && booking.itemType === "hotel") ||
      (filter === "Car Hire" && booking.itemType === "car");
    return matchesType && (tab === "Past") === isPastBooking(booking)
      ? booking
      : null;
  }, [booking, filter, tab]);
  const showRide = rideCompleted && (filter === "All" || filter === "Rides");
  const hasActivity = showRide || Boolean(visibleBooking);

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.screen}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <Text style={styles.title}>Activity</Text>
        <View style={styles.tabs}>
          {(["Upcoming", "Past"] as TimeTab[]).map((item) => (
            <Pressable
              key={item}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === item }}
              onPress={() => setTab(item)}
              style={[styles.tab, tab === item && styles.activeTab]}
            >
              <Text
                style={[styles.tabLabel, tab === item && styles.activeTabLabel]}
              >
                {item}
              </Text>
            </Pressable>
          ))}
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
        >
          {filters.map((item) => (
            <Pressable
              key={item}
              accessibilityRole="tab"
              accessibilityState={{ selected: filter === item }}
              onPress={() => setFilter(item)}
              style={[styles.filter, filter === item && styles.activeFilter]}
            >
              <Text
                style={[
                  styles.filterLabel,
                  filter === item && styles.activeFilterLabel,
                ]}
              >
                {item}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={{
            opacity: contentOpacity,
            transform: [{ translateY: contentTranslateY }],
          }}
        >
          {isLoading ? (
            <Text style={styles.message}>Loading your activity...</Text>
          ) : null}
          {error ? (
            <Text style={styles.message}>
              Could not load activity. {error.message}
            </Text>
          ) : null}
          {showRide ? (
            <RideActivityCard
              pickup={ridePickup}
              dropoff={rideDropoff}
              driverName={rideDriver.name}
              car={rideDriver.car}
              fare={rideFare}
            />
          ) : null}
          {!isLoading && !hasActivity ? (
            <EmptyActivity tab={tab} filter={filter} />
          ) : null}
          {visibleBooking ? (
            <ActivityCard
              booking={visibleBooking}
              image={room?.image}
              roomName={room?.name}
              hotelName={room?.hotelName}
            />
          ) : null}
        </Animated.View>
      </ScrollView>
      <BottomNavigation />
    </SafeAreaView>
  );
}

function RideActivityCard({
  car,
  driverName,
  dropoff,
  fare,
  pickup,
}: {
  car: string;
  driverName: string;
  dropoff: string;
  fare: number;
  pickup: string;
}) {
  const shortPickup = pickup.replace(/,\s*Abuja$/i, "");
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push("/trip-details")}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.cardMain}>
        <View style={styles.rideIcon}>
          <Icon source="bus" size={25} color={tokens.color.navy[700]} />
        </View>
        <View style={styles.cardCopy}>
          <View
            style={[
              styles.badge,
              { backgroundColor: tokens.color.success[50] },
            ]}
          >
            <Text
              style={[styles.badgeText, { color: tokens.color.success[600] }]}
            >
              COMPLETED
            </Text>
          </View>
          <Text numberOfLines={1} style={styles.cardTitle}>
            {shortPickup} → {dropoff}
          </Text>
          <Text numberOfLines={1} style={styles.cardMeta}>
            {driverName} · {car}
          </Text>
          <Text style={styles.cardMeta}>Sep 8 · 11:26 am</Text>
        </View>
      </View>
      <View style={styles.cardFooter}>
        <Text style={styles.reference}>Trip AGR-8842</Text>
        <Text style={styles.amount}>{money(fare)}</Text>
      </View>
    </Pressable>
  );
}

function ActivityCard({
  booking,
  hotelName,
  image,
  roomName,
}: {
  booking: Booking;
  hotelName?: string;
  image?: string;
  roomName?: string;
}) {
  const isStay = booking.itemType === "hotel";
  const [storedHotel, storedRoom] = booking.itemName.split(" - ");
  const title = isStay
    ? hotelName || storedHotel || booking.itemName
    : booking.itemName;
  const subtitle = isStay
    ? roomName || storedRoom || "Stay"
    : booking.deliveryAddress || "Airgo ride";
  const status = bookingStatus(booking.status);
  const reference = `${isStay ? "AGO" : "AGR"}-${booking._id.slice(-5).toUpperCase()}`;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() =>
        router.push({
          pathname: "/booking-details",
          params: { bookingId: booking._id },
        })
      }
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.cardMain}>
        {isStay ? (
          <Image
            source={imageSource(image)}
            style={styles.thumbnail}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.rideIcon}>
            <Icon source="bus" size={25} color={tokens.color.navy[700]} />
          </View>
        )}
        <View style={styles.cardCopy}>
          <View style={[styles.badge, { backgroundColor: status.background }]}>
            <Text style={[styles.badgeText, { color: status.color }]}>
              {status.label}
            </Text>
          </View>
          <Text numberOfLines={1} style={styles.cardTitle}>
            {title}
          </Text>
          <Text numberOfLines={1} style={styles.cardMeta}>
            {subtitle}
          </Text>
          <Text style={styles.cardMeta}>{formatBookingDates(booking)}</Text>
        </View>
      </View>
      <View style={styles.cardFooter}>
        <Text style={styles.reference}>{reference}</Text>
        <Text style={styles.amount}>
          {money(bookingAmount(booking.totalPrice))}
        </Text>
        <Icon
          source="chevron-right"
          size={27}
          color={tokens.color.neutral[400]}
        />
      </View>
    </Pressable>
  );
}

function EmptyActivity({
  filter,
  tab,
}: {
  filter: ActivityFilter;
  tab: TimeTab;
}) {
  return (
    <View style={styles.empty}>
      <Icon
        source="briefcase-outline"
        size={34}
        color={tokens.color.neutral[400]}
      />
      <Text style={styles.emptyTitle}>
        No {tab.toLowerCase()}{" "}
        {filter === "All" ? "activity" : filter.toLowerCase()}
      </Text>
      <Text style={styles.emptyText}>
        Your bookings on this device will appear here.
      </Text>
    </View>
  );
}

function isPastBooking(booking: Booking) {
  if (["Completed", "Cancelled", "Refunded"].includes(booking.status))
    return true;
  return new Date(booking.checkOut).getTime() < Date.now();
}

function bookingStatus(status: string) {
  if (["Paid", "Paid - Escrow Secured", "Confirmed"].includes(status)) {
    return {
      label: "ESCROW HELD",
      color: tokens.color.navy[700],
      background: tokens.color.navy[50],
    };
  }
  if (status === "Completed")
    return {
      label: "COMPLETED",
      color: tokens.color.success[600],
      background: tokens.color.success[50],
    };
  if (status === "Cancelled")
    return {
      label: "CANCELLED",
      color: tokens.color.danger,
      background: "#FCEAEA",
    };
  return {
    label: status.toUpperCase(),
    color: tokens.color.amber[800],
    background: tokens.color.amber[50],
  };
}

function formatBookingDates(booking: Booking) {
  const start = new Date(booking.checkIn);
  const end = new Date(booking.checkOut);
  if (booking.itemType !== "hotel") {
    return new Intl.DateTimeFormat("en-NG", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(start);
  }
  const nights = Math.max(
    1,
    Math.round((end.getTime() - start.getTime()) / 86_400_000),
  );
  const month = new Intl.DateTimeFormat("en-NG", { month: "short" }).format(
    start,
  );
  const endLabel =
    start.getMonth() === end.getMonth()
      ? String(end.getDate())
      : new Intl.DateTimeFormat("en-NG", {
          month: "short",
          day: "numeric",
        }).format(end);
  return `${month} ${start.getDate()} – ${endLabel} · ${nights} ${nights === 1 ? "night" : "nights"}`;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.neutral[0] },
  header: {
    borderBottomWidth: 1,
    borderBottomColor: tokens.color.neutral[200],
    backgroundColor: tokens.color.neutral[0],
  },
  title: {
    marginTop: 25,
    marginHorizontal: 16,
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.semibold,
    fontSize: 29,
    lineHeight: 38,
    letterSpacing: -0.6,
  },
  tabs: {
    height: 43,
    flexDirection: "row",
    marginTop: 7,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: tokens.color.neutral[200],
  },
  tab: { flex: 1, alignItems: "center", justifyContent: "center" },
  activeTab: {
    borderBottomWidth: 1.5,
    borderBottomColor: tokens.color.navy[700],
  },
  tabLabel: {
    color: tokens.color.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 16,
    lineHeight: 22,
  },
  activeTabLabel: {
    color: tokens.color.navy[700],
    fontFamily: fontFamily.medium,
  },
  filters: {
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
  },
  filter: {
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: tokens.color.neutral[200],
    borderRadius: tokens.radius.pill,
  },
  activeFilter: {
    borderColor: tokens.color.navy[700],
    backgroundColor: tokens.color.navy[50],
  },
  filterLabel: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  activeFilterLabel: {
    color: tokens.color.navy[700],
    fontFamily: fontFamily.medium,
  },
  scroll: { flex: 1, backgroundColor: tokens.color.neutral[50] },
  content: { flexGrow: 1, padding: 16, paddingBottom: 32, gap: 12 },
  message: {
    color: tokens.color.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  card: {
    overflow: "hidden",
    borderRadius: tokens.radius.medium,
    backgroundColor: tokens.color.neutral[0],
    shadowColor: tokens.color.neutral[900],
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  cardMain: { minHeight: 112, flexDirection: "row", gap: 11, padding: 12 },
  thumbnail: { width: 56, height: 56, borderRadius: tokens.radius.small },
  rideIcon: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: tokens.radius.small,
    backgroundColor: tokens.color.navy[50],
  },
  cardCopy: { flex: 1, alignItems: "flex-start" },
  badge: {
    minHeight: 23,
    justifyContent: "center",
    paddingHorizontal: 8,
    borderRadius: 4,
    marginBottom: 4,
  },
  badgeText: { fontFamily: fontFamily.medium, fontSize: 11, lineHeight: 16 },
  cardTitle: {
    width: "100%",
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.medium,
    fontSize: 17,
    lineHeight: 23,
  },
  cardMeta: {
    width: "100%",
    color: tokens.color.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  cardFooter: {
    minHeight: 43,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 12,
    backgroundColor: tokens.color.neutral[50],
  },
  reference: {
    flex: 1,
    color: tokens.color.neutral[400],
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  amount: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.medium,
    fontSize: 16,
    lineHeight: 22,
  },
  pressed: { opacity: 0.82 },
  empty: {
    flex: 1,
    minHeight: 220,
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  emptyTitle: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.medium,
    fontSize: 17,
    lineHeight: 24,
  },
  emptyText: {
    maxWidth: 250,
    textAlign: "center",
    color: tokens.color.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
  },
});
