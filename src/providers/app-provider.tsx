import { ThemeProvider as NavigationThemeProvider } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { type PropsWithChildren, useEffect, useState } from 'react';
import { Platform, useColorScheme } from 'react-native';
import { PaperProvider } from 'react-native-paper';
import * as SecureStore from 'expo-secure-store';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppErrorBoundary } from '@/components/app-error-boundary';
import { useAuthStore } from '@/store/auth-store';
import { setAccessTokenProvider } from '@/lib/api-client';
import { useBookingStore } from '@/store/booking-store';
import { usePreferencesStore } from '@/store/preferences-store';
import { createNavigationTheme, darkTheme, lightTheme } from '@/theme/themes';
import { NotificationProvider } from '@/features/notifications/notification-provider';

export function AppProvider({ children }: PropsWithChildren) {
  useEffect(() => {
    setAccessTokenProvider(async () => {
      const authToken = useAuthStore.getState().token; //this helps in the case Once a user logs in, the real auth token should take priority
      if (authToken) return authToken;
      const current = useBookingStore.getState().bookingToken; //prolly a fallback for the case where a user is not logged in but has a booking token
      if (current) return current;
      if (Platform.OS === "web") {
        try {
          return window.sessionStorage.getItem("airgo-booking-token");
        } catch {
          return null;
        }
      }
      try {
        return await SecureStore.getItemAsync("airgo-booking-token");
      } catch {
        return null;
      }
    });
    return () => setAccessTokenProvider(undefined);
  }, []);
  const systemScheme = useColorScheme();
  const preference = usePreferencesStore((state) => state.theme);
  const isDark = preference === 'system' ? systemScheme === 'dark' : preference === 'dark';
  const theme = isDark ? darkTheme : lightTheme;
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: 2, staleTime: 30_000, refetchOnWindowFocus: false },
          mutations: { retry: 0 },
        },
      }),
  );

  return (
    <AppErrorBoundary>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <PaperProvider theme={theme}>
            <NavigationThemeProvider value={createNavigationTheme(theme)}>
              <NotificationProvider>{children}</NotificationProvider>
            </NavigationThemeProvider>
          </PaperProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </AppErrorBoundary>
  );
}
