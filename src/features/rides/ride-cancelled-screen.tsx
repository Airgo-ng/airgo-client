import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RidePrimaryButton } from '@/features/rides/components/ride-primary-button';
import { useRideStore } from '@/store/ride-store';
import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

export function RideCancelledScreen() {
  const setDropoff = useRideStore((state) => state.setDropoff);
  function bookAgain() {
    setDropoff('');
    router.replace('/');
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <View style={styles.content}>
        <View style={styles.iconCircle}>
          <Icon source="check-circle-outline" size={28} color={tokens.color.success[600]} />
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

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.neutral[50] },
  content: { alignItems: 'center', paddingHorizontal: 16, paddingTop: 96 },
  iconCircle: { width: 64, height: 64, alignItems: 'center', justifyContent: 'center', borderRadius: 32, backgroundColor: tokens.color.success[50] },
  heading: { marginTop: 18, color: tokens.color.neutral[900], textAlign: 'center', fontFamily: fontFamily.semibold, fontSize: 28, lineHeight: 36, letterSpacing: -0.5 },
  body: { maxWidth: 330, marginTop: 13, color: tokens.color.neutral[600], textAlign: 'center', fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 22 },
  button: { width: '100%', marginTop: 29 },
});
