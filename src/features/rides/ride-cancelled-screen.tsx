import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RidePrimaryButton } from '@/features/rides/components/ride-primary-button';
import { useRideStore } from '@/store/ride-store';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

export function RideCancelledScreen() {
  const tc = useColors();
  const styles = useStyles();
  const setDropoff = useRideStore((state) => state.setDropoff);
  function bookAgain() {
    setDropoff('');
    router.replace('/');
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style={tc.dark ? "light" : "dark"} />
      <View style={styles.content}>
        <View style={styles.iconCircle}>
          <Icon source="check-circle-outline" size={28} color={tc.fg.success[600]} />
        </View>
        <Text style={styles.heading}>Ride cancelled</Text>
        <Text style={styles.body}>You have not been charged. Your fare was never taken from your account.</Text>
        <View style={styles.button}>
          <RidePrimaryButton label="Book another ride" onPress={bookAgain} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, backgroundColor: tc.bg.neutral[50] },
  content: { alignItems: 'center', paddingHorizontal: 16, paddingTop: 96 },
  iconCircle: { width: 64, height: 64, alignItems: 'center', justifyContent: 'center', borderRadius: 32, backgroundColor: tc.bg.success[50] },
  heading: { marginTop: 18, color: tc.fg.neutral[900], textAlign: 'center', fontFamily: fontFamily.semibold, fontSize: 28, lineHeight: 36, letterSpacing: -0.5 },
  body: { maxWidth: 330, marginTop: 13, color: tc.fg.neutral[600], textAlign: 'center', fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 22 },
  button: { width: '100%', marginTop: 29 },
}));
