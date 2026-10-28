import { StatusBar } from "expo-status-bar";
import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import { useDeliveryStore } from "@/store/delivery-store";
import { useCurrentDeliveryLocation } from "./use-current-delivery-location";
import { Icon, Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

import { RouteMapLayer } from "@/components/maps/route-map";
import { ActiveTripBanner } from "@/features/active/active-trip-banner";
import { AppHeader } from "@/features/home/components/app-header";
import { BottomNavigation } from "@/features/home/components/bottom-navigation";
import { ServiceSwitcher } from "@/features/home/components/service-switcher";
import { tokens } from "@/theme/tokens";

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from "@/theme/typography";
import { WelcomeOfferBanner } from '@/features/promos/welcome-offer';

export function SendHomeScreen() {
  const tc = useColors();
  const styles = useStyles();
  const pickup = useDeliveryStore((state) => state.pickupLocation);
  const destination = useDeliveryStore((state) => state.dropoffLocation);
  const currentLocation = useCurrentDeliveryLocation(!pickup);
  // The design is drawn for an 844pt-tall phone: shorter phones get a shorter map so the
  // "Send a package" button stays on screen, and the panel below scrolls if it still doesn't fit.
  const { height: screenHeight } = useWindowDimensions();
  const mapHeight = Math.max(150, Math.round(Math.min(286, (286 * screenHeight) / 844) - (screenHeight < 700 ? 40 : 0)));

  return (
    <SafeAreaView edges={["left", "right"]} style={styles.screen}>
      <StatusBar style="light" />
      <AppHeader subtitle="Verified riders for every delivery" />
      <ServiceSwitcher />
      <View style={[styles.map, { height: mapHeight }]} accessibilityLabel="Delivery route map">
        <RouteMapLayer
          pickup={pickup}
          dropoff={destination}
          nearby="delivery"
          nearbyLabel
          fallback={(
            <>
              <View style={[styles.road, styles.roadOne]} />
              <View style={[styles.road, styles.roadTwo]} />
              <View style={[styles.road, styles.roadThree]} />
              <View style={[styles.road, styles.roadFour]} />
              <View style={styles.river} />
              <View style={styles.route} />
              <View style={styles.pickupMarker}>
                <View style={styles.pickupDot} />
              </View>
              <View style={styles.dropoffMarker}>
                <Icon source="map-marker" size={42} color={tc.fg.navy[700]} />
              </View>
            </>
          )}
        />
      </View>
      <ScrollView style={styles.contentScroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <ActiveTripBanner kind="delivery" />
        <WelcomeOfferBanner style={{ marginBottom: 12 }} />
        <View style={styles.routeCard}>
          <View style={styles.timeline}>
            <View style={styles.pickupDotSmall} />
            <View style={styles.timelineLine} />
            <View style={styles.dropoffSquare} />
          </View>
          <View style={styles.routeCopy}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Change pickup location"
              onPress={() => router.push("/send-destination-search?field=pickup")}
            >
              <Text style={styles.label}>PICKUP · TAP TO CHANGE</Text>
              <Text numberOfLines={1} style={pickup ? styles.value : styles.placeholder}>
                {pickup?.label || (currentLocation.locating ? "Locating you…" : "Set pickup location")}
              </Text>
            </Pressable>
            <View style={styles.divider} />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Choose drop-off location"
              onPress={() => router.push("/send-destination-search")}
            >
              <Text style={styles.label}>DROP OFF</Text>
              <Text numberOfLines={1} style={destination ? styles.value : styles.placeholder}>
                {destination?.label || "Where to?"}
              </Text>
            </Pressable>
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("./package-details")}
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.primaryText}>Send a package</Text>
        </Pressable>
        <View style={styles.trustRow}>
          <Icon
            source="shield-check-outline"
            size={22}
            color={tc.fg.navy[700]}
          />
          <Text style={styles.trustText}>
            Verified riders · you or your recipient pays the rider
          </Text>
        </View>
      </ScrollView>
      <BottomNavigation />
    </SafeAreaView>
  );
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, backgroundColor: tc.bg.neutral[0] },
  map: {
    height: 286,
    overflow: "hidden",
    position: "relative",
    backgroundColor: "#e7eee5",
  },
  river: {
    position: "absolute",
    width: 520,
    height: 96,
    left: -90,
    top: 160,
    backgroundColor: "#c9ddeb",
    transform: [{ rotate: "22deg" }],
  },
  road: {
    position: "absolute",
    height: 7,
    borderRadius: 5,
    backgroundColor: "rgba(255,255,255,0.9)",
  },
  roadOne: { width: 380, left: -34, top: 70, transform: [{ rotate: "22deg" }] },
  roadTwo: {
    width: 420,
    left: 120,
    top: 208,
    transform: [{ rotate: "-28deg" }],
  },
  roadThree: {
    width: 310,
    left: 200,
    top: 118,
    transform: [{ rotate: "-8deg" }],
  },
  roadFour: {
    width: 350,
    left: -50,
    top: 228,
    transform: [{ rotate: "7deg" }],
  },
  route: {
    position: "absolute",
    width: 218,
    height: 5,
    left: 116,
    top: 164,
    borderRadius: 4,
    backgroundColor: tc.bg.navy[700],
    transform: [{ rotate: "-40deg" }],
  },
  pickupMarker: {
    position: "absolute",
    left: 75,
    top: 227,
    width: 26,
    height: 26,
    borderRadius: 15,
    borderWidth: 7,
    borderColor: "rgba(33,145,93,0.25)",
    backgroundColor: tc.bg.neutral[0],
    alignItems: "center",
    justifyContent: "center",
  },
  pickupDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: tc.bg.success[600],
  },
  dropoffMarker: { position: "absolute", left: 292, top: 61 },
  contentScroll: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: 16, paddingTop: 20, paddingBottom: 16, gap: 12 },
  routeCard: {
    minHeight: 121,
    flexDirection: "row",
    paddingHorizontal: 12,
    paddingVertical: 15,
    borderRadius: tokens.radius.medium,
    backgroundColor: tc.bg.neutral[50],
  },
  timeline: {
    width: 21,
    alignItems: "center",
    paddingTop: 22,
    paddingBottom: 21,
  },
  pickupDotSmall: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: tc.bg.success[600],
  },
  timelineLine: {
    flex: 1,
    width: 2,
    backgroundColor: tc.bg.neutral[200],
  },
  dropoffSquare: {
    width: 10,
    height: 10,
    borderRadius: 2,
    backgroundColor: tc.bg.amber[400],
  },
  routeCopy: { flex: 1, paddingLeft: 9 },
  label: {
    color: tc.fg.neutral[400],
    fontFamily: fontFamily.medium,
    fontSize: 11,
    lineHeight: 16,
  },
  value: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 16,
    lineHeight: 23,
  },
  placeholder: {
    color: tc.fg.neutral[400],
    fontFamily: fontFamily.regular,
    fontSize: 16,
    lineHeight: 23,
  },
  divider: {
    height: 1,
    marginVertical: 10,
    backgroundColor: tc.bg.neutral[200],
  },
  primaryButton: {
    height: 56,
    borderRadius: tokens.radius.medium,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tc.bg.amber[400],
  },
  primaryText: {
    color: tokens.color.neutral[900] /* text on amber stays dark in both themes */,
    fontFamily: fontFamily.medium,
    fontSize: 18,
  },
  pressed: { opacity: 0.82 },
  trustRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingTop: 2,
  },
  trustText: {
    color: tc.fg.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 12,
    flexShrink: 1,
  },
}));
