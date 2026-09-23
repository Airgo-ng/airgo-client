import { useServiceStore } from '@/store/service-store';
import { HomeScreen } from '@/features/home/home-screen';
import { RideHomeScreen } from '@/features/rides/ride-home-screen';

export default function Index() {
  const activeService = useServiceStore((state) => state.activeService);
  return activeService === 'rides' ? <RideHomeScreen /> : <HomeScreen />;
}
