import { router } from 'expo-router';

import { CUSTOMER_SLIDES } from '@/features/welcome/slides';
import { WelcomeScreen } from '@/features/welcome/welcome-screen';
import { usePreferencesStore } from '@/store/preferences-store';
import { fontFamily } from '@/theme/typography';

export default function Welcome() {
  const setSeenWelcome = usePreferencesStore((state) => state.setSeenWelcome);
  return (
    <WelcomeScreen
      slides={CUSTOMER_SLIDES}
      fontFamily={{ bold: fontFamily.bold, regular: fontFamily.regular, semibold: fontFamily.semibold }}
      onDone={() => {
        setSeenWelcome(true);
        router.replace('/(auth)/login');
      }}
    />
  );
}
