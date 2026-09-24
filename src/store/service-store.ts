import { create } from "zustand";

export type HomeService = "flights" | "stays" | "rides" | "send" | "car-hire";

type ServiceState = {
  activeService: HomeService;
  setActiveService: (service: HomeService) => void;
};

export const useServiceStore = create<ServiceState>((set) => ({
  activeService: "car-hire",
  setActiveService: (service) => set({ activeService: service }),
}));
