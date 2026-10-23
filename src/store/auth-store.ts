import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { create } from "zustand";
import {
  createJSONStorage,
  persist,
  type StateStorage,
} from "zustand/middleware";

import type { AuthResponse, AuthUser } from "@/types/auth";

const STORAGE_KEY = "airgo-auth-session";

/**
 * Same storage strategy already used for the booking token in
 * providers/app-provider.tsx: SecureStore on native, sessionStorage on web.
 */
const secureStorage: StateStorage = {
  getItem: async (name) => {
    if (Platform.OS === "web") {
      try {
        return window.sessionStorage.getItem(name);
      } catch {
        return null;
      }
    }
    try {
      return await SecureStore.getItemAsync(name);
    } catch {
      return null;
    }
  },
  setItem: async (name, value) => {
    if (Platform.OS === "web") {
      try {
        window.sessionStorage.setItem(name, value);
      } catch {
        // ignore — private browsing etc.
      }
      return;
    }
    try {
      await SecureStore.setItemAsync(name, value);
    } catch {
      // ignore
    }
  },
  removeItem: async (name) => {
    if (Platform.OS === "web") {
      try {
        window.sessionStorage.removeItem(name);
      } catch {
        // ignore
      }
      return;
    }
    try {
      await SecureStore.deleteItemAsync(name);
    } catch {
      // ignore
    }
  },
};

type AuthState = {
  token: string | null;
  user: AuthUser | null;
  hasHydrated: boolean;
  setSession: (response: AuthResponse) => void;
  clearSession: () => void;
  setHasHydrated: (value: boolean) => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      hasHydrated: false,
      setSession: (response) =>
        set({
          token: response.token,
          user: {
            id: response.id ?? response.userId,
            name: response.name,
            email: response.email,
            phone: response.phone ?? response.phoneNumber,
            role: response.role,
            isApproved: response.isApproved,
            partnerType: response.partnerType,
            businessName: response.businessName,
            photo: response.profileImageUrl,
          },
        }),
      clearSession: () => set({ token: null, user: null }),
      setHasHydrated: (value) => set({ hasHydrated: value }),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => secureStorage),
      partialize: (state) => ({ token: state.token, user: state.user }),
      onRehydrateStorage: () => (state) => state?.setHasHydrated(true),
    },
  ),
);

export const isAuthenticated = () => Boolean(useAuthStore.getState().token);
