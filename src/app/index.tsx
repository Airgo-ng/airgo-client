import { useServiceStore } from "@/store/service-store";
import { HomeScreen } from "@/features/home/home-screen";
import { RideHomeScreen } from "@/features/rides/ride-home-screen";
import { CarHireHomeScreen } from "@/features/car-hire/car-hire-home-screen";

export default function Index() {
  const activeService = useServiceStore((state) => state.activeService);
  if (activeService === "rides") return <RideHomeScreen />;
  if (activeService === "car-hire") return <CarHireHomeScreen />;
  return <HomeScreen />;
}
