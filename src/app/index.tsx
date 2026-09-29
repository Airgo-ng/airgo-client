import { Redirect } from "expo-router";
import { useEffect, useRef } from "react";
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

  if (!hasHydrated) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={tc.fg.navy[700]} />
      </View>
    );
  }

  if (!token) {
    return <Redirect href="/(auth)/login" />;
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
