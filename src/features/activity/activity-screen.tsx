import { useQuery, useQueries } from "@tanstack/react-query";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useMemo, useState } from "react";
import { Image, Pressable, ScrollView, View } from "react-native";
import { Icon, Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

import { formatStayRange } from "@/features/booking-details/booking-summary";
import { getNightCount, parseCalendarDate } from "@/features/date-picker/date-utils";
import { BottomNavigation } from "@/features/home/components/bottom-navigation";
import {
  type Booking,
  bookingAmount,
  imageSource,
  money,
  staysApi,
} from "@/features/stays/stays-api";
import { ActiveTripBanner } from "@/features/active/active-trip-banner";
import { flightsApi } from "@/features/flights/flights-api";
import { FlightTripCard, isUpcomingFlight } from "@/features/flights/flight-trip-card";
import { openCarHire } from "@/features/car-hire/resume";
import { useAuthStore } from "@/store/auth-store";
import { useDeliveryStore } from "@/store/delivery-store";
import { useBookingStore } from "@/store/booking-store";
import { tokens } from "@/theme/tokens";
import type { ThemeColors } from "@/theme/palette";
import { makeStyles, useColors } from "@/theme/use-colors";
import { fontFamily } from "@/theme/typography";

// Figma 16 Activity: one list of everything the customer has booked, filtered by service.
type ActivityFilter = "All" | "Flights" | "Stays" | "Rides" | "Send" | "Car hire";
const filters: ActivityFilter[] = ["All", "Flights", "Stays", "Rides", "Send", "Car hire"];

type StatusTone = "brand" | "success" | "warning" | "neutral";

/** Ride-hailing trips are stored as car bookings created from a ride request. */
const isRide = (booking: Booking) => booking.itemId === "taxi_ride" || booking.itemName.startsWith("Taxi Ride");
/** Send (dispatch) deliveries are stored the same way, as package deliveries. */
const isDelivery = (booking: Booking) => booking.itemId === "package_delivery" || booking.itemName.startsWith("Package Delivery");
const isTrip = (booking: Booking) => isRide(booking) || isDelivery(booking);
/** A car hired with its driver from a car owner (priced by offers, then paid into escrow). */
const isCarHire = (booking: Booking) => booking.itemType === "car" && !isTrip(booking);

type TripBooking = Booking & { rideRequestId?: string; offerStatus?: string };
const OPEN_TRIP_STATUSES = ["Accepted", "Trip Start Pending", "Trip Started", "Trip End Pending"];
const isOpenTrip = (booking: TripBooking) =>
  isTrip(booking) && !String(booking.status).toLowerCase().includes("cancel") &&
  (OPEN_TRIP_STATUSES.includes(booking.status) || ["Pending Partner", "Pending Client"].includes(String(booking.offerStatus)));

/** Opens the live screen for a ride or delivery that is still going, or its receipt once it is over. */
function openTrip(booking: TripBooking) {
  if (isOpenTrip(booking) && isDelivery(booking)) {
    useDeliveryStore.getState().setRequestId(booking.rideRequestId || null);
    useDeliveryStore.getState().setBookingId(booking._id);
    router.push("/rider-search");
  } else if (isOpenTrip(booking)) {
    router.push("/active-ride");
  } else {
    router.push({ pathname: "/trip-details", params: { bookingId: booking._id } });
  }
}

export function ActivityScreen() {
  const tc = useColors();
  const styles = useStyles();
  const [filter, setFilter] = useState<ActivityFilter>("All");
  const signedIn = useAuthStore((state) => Boolean(state.token));
  const bookingId = useBookingStore((state) => state.bookingId);

  // Signed-in customers get their full history; guests still see the booking made on this device.
  const history = useQuery({ queryKey: ["bookings"], queryFn: staysApi.bookings, enabled: signedIn });
  const flightOrders = useQuery({ queryKey: ["flight-orders"], queryFn: flightsApi.orders, enabled: signedIn });
  const flights = useMemo(() => {
    const list = flightOrders.data?.orders ?? [];
    const upcoming = list.filter(isUpcomingFlight).sort((a, b) => Date.parse(a.slices[0].departAt) - Date.parse(b.slices[0].departAt));
    return [...upcoming, ...list.filter((o) => !isUpcomingFlight(o))];
  }, [flightOrders.data]);
  const [current] = useQueries({
    queries: [{ queryKey: ["booking", bookingId], queryFn: () => staysApi.booking(bookingId), enabled: !!bookingId }],
  });

  const bookings = useMemo(() => {
    const list = [...(history.data ?? [])];
    if (current.data && !list.some((item) => item._id === current.data._id)) list.push(current.data);
    return list.sort((a, b) => Date.parse(b.checkIn) - Date.parse(a.checkIn));
  }, [history.data, current.data]);

  const visibleFlights = filter === "All" || filter === "Flights" ? flights : [];
  const visible = filter === "Flights" ? [] : bookings.filter((booking) =>
    filter === "All" ||
    (filter === "Stays" && booking.itemType === "hotel") ||
    (filter === "Rides" && isRide(booking)) ||
    (filter === "Send" && isDelivery(booking)) ||
    (filter === "Car hire" && booking.itemType === "car" && !isTrip(booking)));
  const isLoading = history.isLoading || current.isLoading;
  const failed = !isLoading && !bookings.length && (history.error || current.error);

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.screen}>
      <StatusBar style={tc.dark ? "light" : "dark"} />
      <View style={styles.header}>
        <Text style={styles.title}>Activity</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          {filters.map((item) => {
            const active = filter === item;
            return (
              <Pressable
                key={item}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => setFilter(item)}
                style={[styles.filter, active && styles.activeFilter]}>
                <Text style={[styles.filterText, active && styles.activeFilterText]}>{item}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        <ActiveTripBanner />
        {isLoading ? <Text style={styles.muted}>Loading activity...</Text> : null}
        {failed ? <Text style={styles.muted}>Unable to load your activity. Pull down or try again later.</Text> : null}
        {visibleFlights.map((order) => <FlightTripCard key={order.id} order={order} />)}
        {visible.map((booking) => <BookingActivityCard key={booking._id} booking={booking} />)}
        {!isLoading && !failed && !visible.length && !visibleFlights.length ? <EmptyActivity /> : null}
      </ScrollView>
      <BottomNavigation />
    </SafeAreaView>
  );
}

function BookingActivityCard({ booking }: { booking: Booking }) {
  const isStay = booking.itemType === "hotel";
  const delivery = isDelivery(booking);
  const ride = isTrip(booking);
  const { data: room } = useQuery({
    queryKey: ["room", booking.itemId],
    queryFn: () => staysApi.room(booking.itemId),
    enabled: isStay && Boolean(booking.itemId),
  });
  const checkIn = parseCalendarDate(booking.checkIn.slice(0, 10));
  const checkOut = parseCalendarDate(booking.checkOut.slice(0, 10));
  const nights = getNightCount(checkIn, checkOut);
  const [itemTitle, itemSubtitle] = booking.itemName.split(" - ");
  const rideRoute = booking.itemName.replace(/^(Taxi Ride|Package Delivery):\s*/, "");
  const when = new Date(booking.checkIn);

  return (
    <ActivityCard
      image={isStay ? imageSource(room?.image ?? room?.images?.[0]) : undefined}
      icon={isStay ? "bed" : delivery ? "package-variant" : "car"}
      status={statusFor(booking)}
      title={delivery ? "Delivery" : ride ? "Ride" : room?.hotelName || itemTitle || (isStay ? "Stay" : "Car hire")}
      subtitle={ride ? rideRoute : room?.name || itemSubtitle}
      meta={ride
        ? `${when.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })} · ${when.toLocaleTimeString("en-NG", { hour: "numeric", minute: "2-digit" })}`
        : `${formatStayRange(checkIn, checkOut)} · ${nights} ${nights === 1 ? "night" : "nights"}`}
      reference={booking.bookingRef || booking._id.slice(0, 12).toUpperCase()}
      amount={bookingAmount(booking.totalPrice)}
      onPress={() => (ride ? openTrip(booking)
        : isCarHire(booking) ? void openCarHire(booking._id)
        : router.push({ pathname: "/booking-details", params: { bookingId: booking._id } }))}
    />
  );
}

type ActivityCardProps = {
  image?: ReturnType<typeof imageSource>;
  icon: string;
  status: { label: string; tone: StatusTone };
  title: string;
  subtitle?: string;
  meta?: string;
  reference?: string;
  amount?: number | null;
  onPress: () => void;
};

function ActivityCard({ amount, icon, image, meta, onPress, reference, status, subtitle, title }: ActivityCardProps) {
  const tc = useColors();
  const styles = useStyles();
  const tone = toneColors(tc, status.tone);
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.cardBody}>
        {image ? (
          <Image source={image} style={styles.thumb} />
        ) : (
          <View style={[styles.thumb, styles.iconThumb]}>
            <Icon source={icon} size={22} color={tc.fg.navy[700]} />
          </View>
        )}
        <View style={styles.cardCopy}>
          <View style={[styles.badge, { backgroundColor: tone.bg }]}>
            <Text style={[styles.badgeText, { color: tone.fg }]}>{status.label}</Text>
          </View>
          <Text numberOfLines={1} style={styles.cardTitle}>{title}</Text>
          {subtitle ? <Text numberOfLines={1} style={styles.cardMeta}>{subtitle}</Text> : null}
          {meta ? <Text numberOfLines={1} style={styles.cardMeta}>{meta}</Text> : null}
        </View>
        <Icon source="chevron-right" size={22} color={tc.fg.neutral[400]} />
      </View>
      {reference || amount != null ? (
        <View style={styles.cardFooter}>
          <Text style={styles.reference}>{reference ?? ""}</Text>
          {amount != null ? <Text style={styles.amount}>{money(amount)}</Text> : null}
        </View>
      ) : null}
    </Pressable>
  );
}

function EmptyActivity() {
  const tc = useColors();
  const styles = useStyles();
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Icon source="calendar-blank-outline" size={32} color={tc.fg.navy[700]} />
      </View>
      <Text style={styles.emptyTitle}>No activity yet</Text>
      <Text style={styles.muted}>Your stays, rides, deliveries and car hires will appear here.</Text>
    </View>
  );
}

function statusFor(booking: Booking): { label: string; tone: StatusTone } {
  const status = String(booking.status ?? "").toLowerCase();
  if (status.includes("cancel")) return { label: "CANCELLED", tone: "neutral" };
  if (isDelivery(booking)) {
    if (status === "trip started" || status === "trip end pending") return { label: "IN TRANSIT", tone: "brand" };
    if (status.includes("complete") || status.includes("trip ended") || status.includes("paid") || status.includes("disburse")) return { label: "DELIVERED", tone: "success" };
    return { label: "RIDER ASSIGNED", tone: "brand" };
  }
  if (isRide(booking)) {
    // Rides are paid after the trip, so "completed" alone still means payment is due.
    if (status === "trip started") return { label: "ON TRIP", tone: "brand" };
    if (status === "completed" || status === "trip ended") return { label: "PAYMENT DUE", tone: "warning" };
    if (status.includes("paid") || status.includes("disburse") || status.includes("awaiting")) return { label: "COMPLETED", tone: "success" };
    return { label: "DRIVER ASSIGNED", tone: "brand" };
  }
  if (isCarHire(booking)) {
    const offer = String((booking as TripBooking).offerStatus ?? "");
    if (offer === "Pending Partner") return { label: "WAITING FOR PRICE", tone: "warning" };
    if (offer === "Pending Client") return { label: "PRICE TO ANSWER", tone: "warning" };
    if (offer === "Rejected") return { label: "DECLINED", tone: "neutral" };
    if (offer === "Accepted" && (status === "accepted" || status === "pending escrow")) return { label: "AWAITING PAYMENT", tone: "warning" };
  }
  if (status.includes("refund")) return { label: "REFUNDED", tone: "neutral" };
  if (status.includes("complete") || Date.parse(booking.checkOut) < Date.now()) return { label: "COMPLETED", tone: "success" };
  if (status.includes("escrow") || status.includes("paid") || status.includes("confirm")) return { label: "ESCROW HELD", tone: "brand" };
  return { label: "AWAITING PAYMENT", tone: "warning" };
}

function toneColors(tc: ThemeColors, tone: StatusTone) {
  switch (tone) {
    case "success": return { bg: tc.bg.success[50], fg: tc.fg.success[600] };
    case "warning": return { bg: tc.bg.amber[50], fg: tc.fg.amber[800] };
    case "neutral": return { bg: tc.bg.neutral[100], fg: tc.fg.neutral[600] };
    default: return { bg: tc.bg.navy[50], fg: tc.fg.navy[700] };
  }
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, backgroundColor: tc.bg.neutral[50] },
  header: { paddingHorizontal: 16, paddingTop: 24, gap: 16, backgroundColor: tc.bg.neutral[0], paddingBottom: 12,
    borderBottomWidth: 1, borderBottomColor: tc.bg.neutral[200] },
  title: { color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 28, lineHeight: 36, letterSpacing: -0.5 },
  filters: { gap: 8, paddingRight: 16 },
  filter: {
    height: 36, justifyContent: "center", paddingHorizontal: 14, borderRadius: tokens.radius.small,
    borderWidth: 1, borderColor: tc.bg.neutral[200], backgroundColor: tc.bg.neutral[0],
  },
  activeFilter: { borderColor: tc.bg.navy[700], backgroundColor: tc.bg.navy[50] },
  filterText: { color: tc.fg.neutral[900], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  activeFilterText: { color: tc.fg.navy[700], fontFamily: fontFamily.medium },
  scroll: { flex: 1 },
  list: { width: "100%", maxWidth: 390, alignSelf: "center", padding: 16, gap: 12 },
  card: { overflow: "hidden", borderRadius: tokens.radius.medium, backgroundColor: tc.bg.neutral[0] },
  pressed: { opacity: 0.9 },
  cardBody: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12 },
  thumb: { width: 56, height: 56, borderRadius: tokens.radius.small },
  iconThumb: { alignItems: "center", justifyContent: "center", backgroundColor: tc.bg.navy[50] },
  cardCopy: { flex: 1, gap: 2 },
  badge: { alignSelf: "flex-start", paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, marginBottom: 2 },
  badgeText: { fontFamily: fontFamily.medium, fontSize: 10, lineHeight: 14, letterSpacing: 0.4 },
  cardTitle: { color: tc.fg.neutral[900], fontFamily: fontFamily.medium, fontSize: 16, lineHeight: 22 },
  cardMeta: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 18 },
  cardFooter: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 12, paddingVertical: 10,
    borderTopWidth: 1, borderTopColor: tc.bg.neutral[100], backgroundColor: tc.bg.neutral[50],
  },
  reference: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 18 },
  amount: { color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 15, lineHeight: 20 },
  muted: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20, textAlign: "center" },
  empty: { alignItems: "center", gap: 10, paddingTop: 64, paddingHorizontal: 24 },
  emptyIcon: { width: 64, height: 64, borderRadius: 32, alignItems: "center", justifyContent: "center", backgroundColor: tc.bg.navy[50] },
  emptyTitle: { color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 18, lineHeight: 24 },
}));
