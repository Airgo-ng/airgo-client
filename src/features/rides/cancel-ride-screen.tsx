import { router } from "expo-router";
import { useState } from "react";
import { Pressable, View } from "react-native";
import { Icon, Text } from "react-native-paper";

import { RideBottomSheet } from "@/features/rides/components/ride-bottom-sheet";
import { RidePrimaryButton } from "@/features/rides/components/ride-primary-button";
import { ridesApi } from "@/features/rides/rides-api";
import { useRideStore } from "@/store/ride-store";
import { tokens } from "@/theme/tokens";

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from "@/theme/typography";

export function CancelRideScreen() {
  const tc = useColors();
  const styles = useStyles();
  const driver = useRideStore((state) => state.selectedDriver);
  const rideRequestId = useRideStore((state) => state.rideRequestId);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function cancelRide() {
    setBusy(true); setError("");
    try {
      // Cancelling the request also cancels the booking while the trip has not started.
      await ridesApi.cancel(rideRequestId);
      useRideStore.getState().resetTrip();
      router.replace("/ride-cancelled");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not cancel the ride.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <RideBottomSheet minHeight={344} onClose={() => router.back()}>
      <Text style={styles.heading}>Cancel this ride?</Text>
      <Text style={styles.body}>
        {driver.name.split(" ")[0]} is already on the way to you. Cancelling now
        may affect your rating.
      </Text>
      <View style={styles.notice}>
        <Icon source="alert-circle-outline" size={24} color={tc.fg.amber[600]} />
        <Text style={styles.noticeText}>
          Nothing has been charged. You only pay when a trip is completed.
        </Text>
      </View>
      {error ? <Text accessibilityRole="alert" style={styles.noticeText}>{error}</Text> : null}
      <RidePrimaryButton label="Keep my ride" onPress={() => router.back()} />
      <Pressable
        accessibilityRole="button"
        disabled={busy}
        onPress={() => void cancelRide()}
        style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}
      >
        <Text style={styles.secondaryText}>{busy ? "Cancelling…" : "Cancel ride"}</Text>
      </Pressable>
    </RideBottomSheet>
  );
}

const useStyles = makeStyles((tc) => ({
  heading: {
    marginTop: 4,
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.semibold,
    fontSize: 20,
    lineHeight: 28,
  },
  body: {
    marginTop: 8,
    color: tc.fg.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 16,
    lineHeight: 22,
  },
  notice: {
    minHeight: 61,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginVertical: 18,
    padding: 12,
    borderRadius: tokens.radius.medium,
    backgroundColor: tc.bg.amber[50],
  },
  noticeText: {
    flex: 1,
    color: tc.fg.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 18,
  },
  secondary: {
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    borderWidth: 1,
    borderColor: tc.bg.neutral[200],
    borderRadius: tokens.radius.small,
  },
  secondaryText: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.medium,
    fontSize: 17,
    lineHeight: 24,
  },
  pressed: { opacity: 0.72 },
}));
