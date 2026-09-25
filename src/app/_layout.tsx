import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
  useFonts,
} from "@expo-google-fonts/inter";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { StatusBar } from "expo-status-bar";

import { AppProvider } from "@/providers/app-provider";

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) void SplashScreen.hideAsync();
  }, [fontError, fontsLoaded]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <AppProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{ headerShown: false, animation: "slide_from_right" }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="(send)/send" />
        <Stack.Screen name="(send)/package-details" />
        <Stack.Screen name="(send)/rider-search" />
        <Stack.Screen name="(send)/delivery-receipt" />
        <Stack.Screen name="activity" />
        <Stack.Screen name="account" />
        <Stack.Screen name="destination-search" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="ride-destination-search" />
        <Stack.Screen name="choose-car" />
        <Stack.Screen name="finding-drivers" options={{ animation: "fade" }} />
        <Stack.Screen name="driver-bids" options={{ animation: "fade" }} />
        <Stack.Screen name="no-drivers" options={{ animation: "fade" }} />
        <Stack.Screen
          name="confirm-ride"
          options={{
            animation: "fade",
            contentStyle: { backgroundColor: "transparent" },
            presentation: "transparentModal",
          }}
        />
        <Stack.Screen
          name="send-price"
          options={{
            animation: "fade",
            contentStyle: { backgroundColor: "transparent" },
            presentation: "transparentModal",
          }}
        />
        <Stack.Screen
          name="waiting-driver"
          options={{
            animation: "fade",
            contentStyle: { backgroundColor: "transparent" },
            presentation: "transparentModal",
          }}
        />
        <Stack.Screen
          name="counter-offer"
          options={{
            animation: "fade",
            contentStyle: { backgroundColor: "transparent" },
            presentation: "transparentModal",
          }}
        />
        <Stack.Screen
          name="offer-declined"
          options={{
            animation: "fade",
            contentStyle: { backgroundColor: "transparent" },
            presentation: "transparentModal",
          }}
        />
        <Stack.Screen name="driver-on-way" options={{ animation: "fade" }} />
        <Stack.Screen name="on-trip" options={{ animation: "fade" }} />
        <Stack.Screen
          name="ride-safety"
          options={{ animation: "slide_from_right" }}
        />
        <Stack.Screen name="ride-cancelled" options={{ animation: "fade" }} />
        <Stack.Screen name="ride-complete" options={{ animation: "fade" }} />
        <Stack.Screen
          name="trip-details"
          options={{ animation: "slide_from_right" }}
        />
        <Stack.Screen
          name="cancel-ride"
          options={{
            animation: "fade",
            contentStyle: { backgroundColor: "transparent" },
            presentation: "transparentModal",
          }}
        />
        <Stack.Screen
          name="share-trip"
          options={{
            animation: "fade",
            contentStyle: { backgroundColor: "transparent" },
            presentation: "transparentModal",
          }}
        />
        <Stack.Screen
          name="ride-payment"
          options={{
            animation: "fade",
            contentStyle: { backgroundColor: "transparent" },
            presentation: "transparentModal",
          }}
        />
        <Stack.Screen
          name="date-picker"
          options={{
            animation: "fade",
            contentStyle: { backgroundColor: "transparent" },
            presentation: "transparentModal",
          }}
        />
        <Stack.Screen
          name="guests"
          options={{
            animation: "fade",
            contentStyle: { backgroundColor: "transparent" },
            presentation: "transparentModal",
          }}
        />
        <Stack.Screen name="searching" />
        <Stack.Screen name="search-results" />
        <Stack.Screen name="hotel-details" />
        <Stack.Screen name="hotel-photos" />
        <Stack.Screen name="checkout" />
        <Stack.Screen name="payment" />
        <Stack.Screen name="booking-confirmation" />
        <Stack.Screen name="booking-details" />
        <Stack.Screen name="cancel-booking" />
        <Stack.Screen name="booking-cancelled" />
        <Stack.Screen name="(shared)/settings" />
        <Stack.Screen name="(car-hire)/car-hire-details" />
        <Stack.Screen name="(car-hire)/car-hire-booking" />
        <Stack.Screen name="(car-hire)/car-hire-sending" />
        <Stack.Screen name="(car-hire)/car-hire-offer" />
        <Stack.Screen name="(car-hire)/car-hire-payment" />
        <Stack.Screen name="(car-hire)/car-hire-booked" />
        <Stack.Screen name="(car-hire)/car-hire-booking-detail" />
      </Stack>
    </AppProvider>
  );
}
