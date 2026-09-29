import { router } from "expo-router";
import { useEffect } from "react";
import { Pressable, View } from "react-native";
import { Icon, Text } from "react-native-paper";

import { DriverSummary } from "@/features/rides/components/driver-summary";
import { RideBottomSheet } from "@/features/rides/components/ride-bottom-sheet";
import { useRideStore } from "@/store/ride-store";
import { tokens } from "@/theme/tokens";

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from "@/theme/typography";

export function WaitingDriverScreen() {
  const tc = useColors();
  const styles = useStyles();
  const driver = useRideStore((state) => state.selectedDriver);
  const offer = useRideStore((state) => state.offer);

  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace(
        offer < driver.price - 500 ? "/offer-declined" : "/counter-offer",
      );
    }, 8_000);
    return () => clearTimeout(timer);
  }, [driver.price, offer]);

  return (
    <RideBottomSheet minHeight={346}>
      <DriverSummary driver={driver} />
      <View style={styles.waitIcon}>
        <Icon source="refresh" size={29} color={tc.fg.navy[700]} />
      </View>
      <Text style={styles.heading}>
        Waiting for {driver.name.split(" ")[0]} to respond
      </Text>
      <Text style={styles.body}>
        You offered {money(offer)}. {driver.name.split(" ")[0]} can accept,
        decline or send another price.
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.replace("/driver-bids")}
        style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
      >
        <Text style={styles.backText}>Back to all bids</Text>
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
