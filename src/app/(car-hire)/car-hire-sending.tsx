import { useQuery } from "@tanstack/react-query";
import { Image } from "expo-image";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { router } from "expo-router";
import { Animated, Pressable, View } from "react-native";
import { Text } from "react-native-paper";

import { carHireApi, carImage } from "@/features/car-hire/api";
import { useCarHireStore } from "@/store/car-hire-store";
import { tokens } from "@/theme/tokens";

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from "@/theme/typography";

/** Figma CH5: the request is with the owner, who will send a price. */
export default function CarHireSendingScreen() {
  const styles = useStyles();
  const tc = useColors();
  const car = useCarHireStore((state) => state.selectedCar);
  const stored = useCarHireStore((state) => state.booking);
  const setBooking = useCarHireStore((state) => state.setBooking);
  const [progress] = useState(() => new Animated.Value(0.1));
  const [cancelling, setCancelling] = useState(false);

  // The owner answers from their app; check every few seconds. Only answers fetched after this screen
  // opened count: an earlier copy (e.g. the owner's previous price) must not bounce the customer back
  // to an offer they have already answered.
  const [openedAt] = useState(() => Date.now());
  const { data: fetched, dataUpdatedAt } = useQuery({
    queryKey: ["car-hire-booking", stored?._id, "waiting"],
    queryFn: () => carHireApi.getBooking(stored!._id),
    enabled: !!stored?._id,
    refetchInterval: 4000,
    gcTime: 0,
  });
  const booking = fetched && dataUpdatedAt >= openedAt ? fetched : stored;
  const owner = booking?.partnerName || "the owner";
  const declined = booking?.offerStatus === "Rejected" || booking?.status === "Cancelled";

  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(progress, { toValue: 1, duration: 1800, useNativeDriver: false }),
      Animated.timing(progress, { toValue: 0.1, duration: 0, useNativeDriver: false }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [progress]);

  useEffect(() => {
    if (!fetched || dataUpdatedAt < openedAt) return;
    setBooking(fetched);
    if (fetched.offerStatus === "Pending Client") router.replace("/car-hire-offer");
    else if (fetched.offerStatus === "Accepted") router.replace("/car-hire-payment");
  }, [fetched, dataUpdatedAt, openedAt, setBooking]);

  async function cancelRequest() {
    if (!stored?._id) return router.replace("/");
    setCancelling(true);
    await carHireApi.answerOffer(stored._id, false).catch(() => undefined);
    router.replace("/");
  }

  const route = [booking?.pickupAddress, booking?.destinationAddress].filter(Boolean).join(" to ");

  return (
    <View style={styles.screen}>
      <StatusBar style={tc.dark ? "light" : "dark"} />
      <View style={styles.content}>
        {car ? (
          <Image source={{ uri: carImage(car) }} style={styles.avatar} contentFit="cover" accessibilityLabel={car.name} />
        ) : null}
        <Text style={styles.title}>{declined ? `${owner} can't take this hire` : `Sending to ${owner}`}</Text>
        <Text style={styles.subtitle}>
          {declined
            ? "Nothing has been charged. Try another car or different dates."
            : `Waiting for ${owner} to price your hire${route ? ` from\n${route}` : ""}.`}
        </Text>
        {!declined ? (
          <View style={styles.progressTrack} accessibilityLabel="Waiting for the owner">
            <Animated.View style={[styles.progress, { width: progress.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] }) }]} />
          </View>
        ) : null}
        <Pressable accessibilityRole="button" disabled={cancelling}
          onPress={declined ? () => router.replace("/") : () => void cancelRequest()} style={styles.cancel}>
          <Text style={styles.cancelText}>{declined ? "See other cars" : cancelling ? "Cancelling…" : "Cancel request"}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  cancel: { marginTop: 24, paddingVertical: 12, paddingHorizontal: 16 },
  cancelText: { color: tc.fg.navy[700], fontFamily: fontFamily.medium, fontSize: 15, lineHeight: 21, textAlign: 'center' },
  screen: { flex: 1, backgroundColor: tc.bg.neutral[0] },
  content: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 32,
    paddingTop: "30%",
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 72,
    backgroundColor: tc.bg.neutral[200],
    marginBottom: 6,
  },
  title: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.bold,
    fontSize: 25,
    lineHeight: 30,
    textAlign: "center",
  },
  subtitle: {
    color: tc.fg.neutral[500],
    fontFamily: fontFamily.regular,
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
    marginTop: 10,
  },
  progressTrack: {
    width: "100%",
    height: 8,
    borderRadius: 4,
    backgroundColor: tc.bg.neutral[200],
    overflow: "hidden",
    marginTop: 72,
  },
  progress: {
    width: "38%",
    height: "100%",
    backgroundColor: tc.bg.navy[700],
  },
}));
