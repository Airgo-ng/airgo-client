import { create } from 'zustand';

export type HomeService = 'flights' | 'stays' | 'rides' | 'send' | 'car-hire';

type ServiceState = {
  activeService: HomeService;
  setActiveService: (service: HomeService) => void;
};

export const useServiceStore = create<ServiceState>((set) => ({
  activeService: 'stays',
  setActiveService: (service) => set({ activeService: service }),
}));
