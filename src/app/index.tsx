import { useEffect, useRef } from "react";
import { Animated, LayoutAnimation, Platform, UIManager } from "react-native";
import { useServiceStore } from "@/store/service-store";
import { HomeScreen } from "@/features/home/home-screen";
import { RideHomeScreen } from "@/features/rides/ride-home-screen";
import { CarHireHomeScreen } from "@/features/car-hire/car-hire-home-screen";
import { FlightComingSoonScreen } from "@/features/home/flight-coming-soon-screen";
import { SendHomeScreen } from "@/features/send/send-home-screen";

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function Index() {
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
