import { ThemeProvider as NavigationThemeProvider } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { type PropsWithChildren, useState } from 'react';
import { useColorScheme } from 'react-native';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppErrorBoundary } from '@/components/app-error-boundary';
import { usePreferencesStore } from '@/store/preferences-store';
import { createNavigationTheme, darkTheme, lightTheme } from '@/theme/themes';

export function AppProvider({ children }: PropsWithChildren) {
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
              {children}
            </NavigationThemeProvider>
          </PaperProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </AppErrorBoundary>
  );
}
