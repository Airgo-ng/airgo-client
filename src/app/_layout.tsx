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

import { AppUpdatePrompt } from "@/features/app-update/app-update-prompt";
import { usePushNotifications } from "@/features/notifications/push-notifications";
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
  usePushNotifications();

  if (!fontsLoaded && !fontError) return null;

  return (
    <AppProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{ headerShown: false, animation: "slide_from_right" }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="(shared)/activity" />
        <Stack.Screen name="(shared)/active-ride" />
        <Stack.Screen name="(shared)/chat" />
        <Stack.Screen
          name="(shared)/call"
          options={{ animation: "fade", gestureEnabled: false }}
        />
        <Stack.Screen name="(shared)/account" />
        <Stack.Screen name="(shared)/destination-search" />
        <Stack.Screen name="(send)/send" />
        <Stack.Screen name="(send)/send-destination-search" />
        <Stack.Screen name="(send)/package-details" />
        <Stack.Screen name="(send)/rider-search" />
        <Stack.Screen name="(send)/delivery-receipt" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(rides)/ride-destination-search" />
        <Stack.Screen name="(rides)/choose-car" />
        <Stack.Screen
          name="(rides)/finding-drivers"
          options={{ animation: "fade" }}
        />
        <Stack.Screen
          name="(rides)/driver-bids"
          options={{ animation: "fade" }}
        />
        <Stack.Screen
          name="(rides)/no-drivers"
          options={{ animation: "fade" }}
        />
        <Stack.Screen
          name="(rides)/confirm-ride"
          options={{
            animation: "fade",
            contentStyle: { backgroundColor: "transparent" },
            presentation: "transparentModal",
          }}
        />
        <Stack.Screen
          name="(rides)/send-price"
          options={{
            animation: "fade",
            contentStyle: { backgroundColor: "transparent" },
            presentation: "transparentModal",
          }}
        />
        <Stack.Screen
          name="(rides)/waiting-driver"
          options={{
            animation: "fade",
            contentStyle: { backgroundColor: "transparent" },
            presentation: "transparentModal",
          }}
        />
        <Stack.Screen
          name="(rides)/counter-offer"
          options={{
            animation: "fade",
            contentStyle: { backgroundColor: "transparent" },
            presentation: "transparentModal",
          }}
        />
        <Stack.Screen
          name="(rides)/offer-declined"
          options={{
            animation: "fade",
            contentStyle: { backgroundColor: "transparent" },
            presentation: "transparentModal",
          }}
        />
        <Stack.Screen
          name="(rides)/driver-on-way"
          options={{ animation: "fade" }}
        />
        <Stack.Screen name="(rides)/on-trip" options={{ animation: "fade" }} />
        <Stack.Screen
          name="(rides)/ride-safety"
          options={{ animation: "slide_from_right" }}
        />
        <Stack.Screen
          name="(rides)/ride-cancelled"
          options={{ animation: "fade" }}
        />
        <Stack.Screen
          name="(rides)/ride-complete"
          options={{ animation: "fade" }}
        />
        <Stack.Screen
          name="(rides)/trip-details"
          options={{ animation: "slide_from_right" }}
        />
        <Stack.Screen
          name="(flights)/flight-travellers"
          options={{
            animation: "fade",
            contentStyle: { backgroundColor: "transparent" },
            presentation: "transparentModal",
          }}
        />
        <Stack.Screen
          name="(flights)/flight-filters"
          options={{ animation: "slide_from_bottom" }}
        />
        <Stack.Screen
          name="(flights)/flight-confirmed"
          options={{ animation: "fade", gestureEnabled: false }}
        />
        <Stack.Screen
          name="(rides)/cancel-ride"
          options={{
            animation: "fade",
            contentStyle: { backgroundColor: "transparent" },
            presentation: "transparentModal",
          }}
        />
        <Stack.Screen
          name="(rides)/share-trip"
          options={{
            animation: "fade",
            contentStyle: { backgroundColor: "transparent" },
            presentation: "transparentModal",
          }}
        />
        <Stack.Screen
          name="(rides)/ride-payment"
          options={{
            animation: "fade",
            contentStyle: { backgroundColor: "transparent" },
            presentation: "transparentModal",
          }}
        />
        <Stack.Screen
          name="(shared)/date-picker"
          options={{
            animation: "fade",
            contentStyle: { backgroundColor: "transparent" },
            presentation: "transparentModal",
          }}
        />
        <Stack.Screen
          name="(shared)/guests"
          options={{
            animation: "fade",
            contentStyle: { backgroundColor: "transparent" },
            presentation: "transparentModal",
          }}
        />
        <Stack.Screen name="(rides)/searching" />
        <Stack.Screen name="(stays)/search-results" />
        <Stack.Screen name="(stays)/hotel-details" />
        <Stack.Screen name="(stays)/hotel-photos" />
        <Stack.Screen name="(shared)/checkout" />
        <Stack.Screen name="(shared)/payment" />
        <Stack.Screen name="(shared)/booking-confirmation" />
        <Stack.Screen name="(shared)/booking-details" />
        <Stack.Screen name="(shared)/cancel-booking" />
        <Stack.Screen name="(shared)/booking-cancelled" />
        <Stack.Screen name="(shared)/settings" />
        <Stack.Screen name="(shared)/personal-info" />
        <Stack.Screen name="(shared)/payment-methods" />
        <Stack.Screen name="(car-hire)/car-hire-details" />
        <Stack.Screen name="(car-hire)/car-hire-booking" />
        <Stack.Screen name="(car-hire)/car-hire-sending" />
        <Stack.Screen name="(car-hire)/car-hire-offer" />
        <Stack.Screen name="(car-hire)/car-hire-payment" />
        <Stack.Screen name="(car-hire)/car-hire-booked" />
        <Stack.Screen name="(car-hire)/car-hire-booking-detail" />
      </Stack>
      <AppUpdatePrompt />
    </AppProvider>
  );
}
