import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import { Icon, Text } from "react-native-paper";

import { DriverSummary } from "@/features/rides/components/driver-summary";
import { RideBottomSheet } from "@/features/rides/components/ride-bottom-sheet";
import { bookingFare, ridesApi } from "@/features/rides/rides-api";
import { useRideStore } from "@/store/ride-store";
import { tokens } from "@/theme/tokens";

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from "@/theme/typography";

export function WaitingDriverScreen() {
  const tc = useColors();
  const styles = useStyles();
  const driver = useRideStore((state) => state.selectedDriver);
  const offer = useRideStore((state) => state.offer);
  const rideBookingId = useRideStore((state) => state.rideBookingId);
  const rideRequestId = useRideStore((state) => state.rideRequestId);
  const setAgreedFare = useRideStore((state) => state.setAgreedFare);
  const [cancelling, setCancelling] = useState(false);
  const firstName = driver.name.split(" ")[0];

  const { data: booking } = useQuery({
    queryKey: ["ride-booking", rideBookingId],
    queryFn: () => ridesApi.booking(rideBookingId),
    enabled: !!rideBookingId,
    refetchInterval: 3000,
  });

  // The driver answers from their app: accept, decline, or send their own price.
  useEffect(() => {
    if (!booking) return;
    if (booking.offerStatus === "Accepted") {
      setAgreedFare(bookingFare(booking) || offer);
      router.replace("/driver-on-way");
    } else if (booking.offerStatus === "Pending Client") {
      router.replace("/counter-offer");
    } else if (booking.offerStatus === "Rejected" || booking.status === "Cancelled") {
      router.replace("/offer-declined");
    }
  }, [booking, offer, setAgreedFare]);

  async function withdrawOffer() {
    setCancelling(true);
    // Sending a counter closes the request to other drivers, so withdrawing means searching again.
    if (rideRequestId) await ridesApi.cancel(rideRequestId).catch(() => undefined);
    useRideStore.getState().resetTrip();
    router.replace("/finding-drivers");
  }

  return (
    <RideBottomSheet minHeight={346}>
      <DriverSummary driver={driver} />
      <View style={styles.waitIcon}>
        <Icon source="refresh" size={29} color={tc.fg.navy[700]} />
      </View>
      <Text style={styles.heading}>Waiting for {firstName} to respond</Text>
      <Text style={styles.body}>
        You offered {money(offer)}. {firstName} can accept, decline or send another price.
      </Text>
      <Pressable
        accessibilityRole="button"
        disabled={cancelling}
        onPress={() => void withdrawOffer()}
        style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
      >
        <Text style={styles.backText}>{cancelling ? "Cancelling…" : "Withdraw and find other drivers"}</Text>
      </Pressable>
    </RideBottomSheet>
  );
}

function money(value: number) {
  return `₦${value.toLocaleString("en-NG")}`;
}

const useStyles = makeStyles((tc) => ({
  waitIcon: {
    width: 56,
    height: 56,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
    borderRadius: 28,
    backgroundColor: tc.bg.navy[50],
  },
  heading: {
    marginTop: 33,
    color: tc.fg.neutral[900],
    textAlign: "center",
    fontFamily: fontFamily.semibold,
    fontSize: 17,
    lineHeight: 24,
  },
  body: {
    marginTop: 2,
    paddingHorizontal: 6,
    color: tc.fg.neutral[600],
    textAlign: "center",
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  backButton: {
    alignSelf: "center",
    marginTop: 22,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  backText: {
    color: tc.fg.navy[700],
    fontFamily: fontFamily.medium,
    fontSize: 16,
    lineHeight: 22,
  },
  pressed: { opacity: 0.72 },
}));
