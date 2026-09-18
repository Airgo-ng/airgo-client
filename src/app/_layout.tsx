import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/inter';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';

import { AppProvider } from '@/providers/app-provider';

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
        <Stack.Screen name="activity" />
        <Stack.Screen name="account" />
        <Stack.Screen name="destination-search" />
        <Stack.Screen name="(auth)" />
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
        <Stack.Screen name="settings" />
      </Stack>
    </AppProvider>
  );
}
