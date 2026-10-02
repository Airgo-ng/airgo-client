import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type ThemePreference = 'system' | 'light' | 'dark';
type PreferencesState = {
  theme: ThemePreference;
  pushNotificationsEnabled: boolean;
  setTheme: (theme: ThemePreference) => void;
  setPushNotificationsEnabled: (enabled: boolean) => void;
};

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      theme: 'system',
      pushNotificationsEnabled: true,
      setTheme: (theme) => set({ theme }),
      setPushNotificationsEnabled: (pushNotificationsEnabled) => set({ pushNotificationsEnabled }),
    }),
    {
      name: 'airgo-preferences',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ pushNotificationsEnabled, theme }) => ({ pushNotificationsEnabled, theme }),
    },
  ),
);
