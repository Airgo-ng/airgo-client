import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type ThemePreference = 'system' | 'light' | 'dark';
type PreferencesState = {
  theme: ThemePreference;
  setTheme: (theme: ThemePreference) => void;
  /** The welcome slides have been shown (they appear once, the first time the app opens). */
  seenWelcome: boolean;
  setSeenWelcome: (seen: boolean) => void;
};

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      theme: 'system',
      setTheme: (theme) => set({ theme }),
      seenWelcome: false,
      setSeenWelcome: (seenWelcome) => set({ seenWelcome }),
    }),
    {
      name: 'airgo-preferences',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ theme, seenWelcome }) => ({ theme, seenWelcome }),
    },
  ),
);
