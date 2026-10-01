import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RidePrimaryButton } from '@/features/rides/components/ride-primary-button';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

export function NoDriversScreen() {
  const tc = useColors();
  const styles = useStyles();
  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style={tc.dark ? "light" : "dark"} />
      <View style={styles.content}>
        <View style={styles.iconCircle}>
          <Icon source="magnify-minus-outline" size={34} color={tc.fg.neutral[400]} />
        </View>
        <Text style={styles.heading}>No drivers bid this time</Text>
        <Text style={styles.body}>Drivers nearby may be busy right now. Try again, or check back in a few minutes.</Text>
        <View style={styles.button}>
          <RidePrimaryButton label="Try again" onPress={() => router.replace('/finding-drivers')} />
        </View>
        <Pressable accessibilityRole="button" onPress={() => router.replace('/')}
          style={({ pressed }) => [styles.homeButton, pressed && styles.pressed]}>
          <Text style={styles.homeText}>Back to home</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, backgroundColor: tc.bg.neutral[0] },
  content: { alignItems: 'center', paddingHorizontal: 16, paddingTop: 87 },
  iconCircle: {
    width: 64, height: 64, alignItems: 'center', justifyContent: 'center', marginBottom: 20,
    borderRadius: 32, backgroundColor: tc.bg.neutral[100],
  },
  heading: {
    color: tc.fg.neutral[900], textAlign: 'center', fontFamily: fontFamily.semibold,
    fontSize: 28, lineHeight: 36, letterSpacing: -0.5,
  },
  body: {
    maxWidth: 330, marginTop: 13, color: tc.fg.neutral[600], textAlign: 'center',
    fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 22,
  },
  button: { width: '100%', marginTop: 29 },
  homeButton: { paddingHorizontal: 24, paddingVertical: 24 },
  homeText: { color: tc.fg.navy[700], fontFamily: fontFamily.medium, fontSize: 17, lineHeight: 24 },
  pressed: { opacity: 0.72 },
}));
