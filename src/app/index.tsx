import { Redirect } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  LayoutAnimation,
  Platform,
  UIManager,
  View,
} from "react-native";

import { useServiceStore } from "@/store/service-store";
import { useAuthStore } from "@/store/auth-store";
import { usePreferencesStore } from "@/store/preferences-store";
import { HomeScreen } from "@/features/home/home-screen";
import { RideHomeScreen } from "@/features/rides/ride-home-screen";
import { CarHireHomeScreen } from "@/features/car-hire/car-hire-home-screen";
import { FlightComingSoonScreen } from "@/features/home/flight-coming-soon-screen";
import { SendHomeScreen } from "@/features/send/send-home-screen";
import { tokens } from "@/theme/tokens";

import { makeStyles, useColors } from '@/theme/use-colors';

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function Index() {
  const tc = useColors();
  const styles = useStyles();
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const token = useAuthStore((state) => state.token);
  const activeService = useServiceStore((state) => state.activeService);
  const opacity = useRef(new Animated.Value(1)).current;
  // The welcome slides show once, before the first sign-in (preferences are read from the phone first).
  const seenWelcome = usePreferencesStore((state) => state.seenWelcome);
  const setSeenWelcome = usePreferencesStore((state) => state.setSeenWelcome);
  const [preferencesReady, setPreferencesReady] = useState(() => usePreferencesStore.persist.hasHydrated());
  useEffect(() => {
    if (usePreferencesStore.persist.hasHydrated()) setPreferencesReady(true);
    return usePreferencesStore.persist.onFinishHydration(() => setPreferencesReady(true));
  }, []);
  // People already signed in when this update arrives never need the welcome slides.
  useEffect(() => {
    if (preferencesReady && token && !seenWelcome) setSeenWelcome(true);
  }, [preferencesReady, seenWelcome, setSeenWelcome, token]);

  useEffect(() => {
    LayoutAnimation.configureNext({
      duration: 240,
      update: { type: LayoutAnimation.Types.easeInEaseOut },
      create: {
        type: LayoutAnimation.Types.easeInEaseOut,
        property: LayoutAnimation.Properties.opacity,
      },
      delete: {
        type: LayoutAnimation.Types.easeInEaseOut,
        property: LayoutAnimation.Properties.opacity,
      },
    });

    opacity.setValue(0.92);

    Animated.timing(opacity, {
      toValue: 1,
      duration: 240,
      useNativeDriver: true,
    }).start();
  }, [activeService, opacity]);

  if (!hasHydrated || !preferencesReady) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={tc.fg.navy[700]} />
      </View>
    );
  }

  if (!token) {
    return <Redirect href={seenWelcome ? "/(auth)/login" : "/(auth)/welcome"} />;
  }

  return (
    <Animated.View style={{ flex: 1, opacity }}>
      {activeService === "rides" ? (
        <RideHomeScreen />
      ) : activeService === "car-hire" ? (
        <CarHireHomeScreen />
      ) : activeService === "flights" ? (
        <FlightComingSoonScreen />
      ) : activeService === "send" ? (
        <SendHomeScreen />
      ) : (
        <HomeScreen />
      )}
    </Animated.View>
  );
}

const useStyles = makeStyles((tc) => ({
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tc.bg.neutral[0],
  },
}));
