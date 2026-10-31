import { create } from "zustand";

import { useAuthStore } from "@/store/auth-store";

export type HomeService = "flights" | "stays" | "rides" | "send" | "car-hire";

type ServiceState = {
  activeService: HomeService;
  setActiveService: (service: HomeService) => void;
};

// Customers land on Rides when the app opens and every time they sign in.
export const DEFAULT_SERVICE: HomeService = "rides";

export const useServiceStore = create<ServiceState>((set) => ({
  activeService: DEFAULT_SERVICE,
  setActiveService: (service) => set({ activeService: service }),
}));

// A fresh sign-in (not the saved session loading at start-up) starts on Rides,
// even if the last person was browsing another service before signing out.
useAuthStore.subscribe((state, prev) => {
  if (state.token && !prev.token && prev.hasHydrated) {
    useServiceStore.setState({ activeService: DEFAULT_SERVICE });
  }
});
