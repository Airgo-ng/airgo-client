import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RidePrimaryButton } from '@/features/rides/components/ride-primary-button';
import { useRideStore } from '@/store/ride-store';
import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

export function RideCompleteScreen() {
  const driver = useRideStore((state) => state.selectedDriver);
  const fare = useRideStore((state) => state.agreedFare);
  const rating = useRideStore((state) => state.rating);
  const setRating = useRideStore((state) => state.setRating);
  const driverFirstName = driver.name.split(' ')[0];

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <StatusBar style="dark" />
      <View style={styles.content}>
        <View style={styles.iconCircle}>
          <Icon source="check-circle-outline" size={28} color={tokens.color.success[600]} />
        </View>
        <Text style={styles.heading}>You have arrived</Text>
        <Text style={styles.paid}><Text style={styles.strike}>{money(fare)}</Text> has been paid to {driverFirstName}</Text>
        <View style={styles.ratingCard}>
          <Text style={styles.ratingQuestion}>How was your trip with {driverFirstName}?</Text>
          <View style={styles.stars}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Pressable key={star} accessibilityRole="button" accessibilityLabel={`${star} stars`}
                onPress={() => setRating(star)} hitSlop={5}>
                <Icon source={star <= rating ? 'star' : 'star-outline'} size={28}
                  color={star <= rating ? tokens.color.amber[400] : tokens.color.neutral[200]} />
              </Pressable>
            ))}
          </View>
        </View>
        <View style={styles.fareCard}>
          <View style={styles.fareRow}>
            <Text style={styles.fareLabel}>Trip fare</Text>
            <Text style={styles.fareValue}>{money(fare)}</Text>
          </View>
          <View style={styles.fareRow}>
            <Text style={styles.fareLabel}>Paid from escrow</Text>
            <Text style={styles.released}>Released</Text>
          </View>
        </View>
      </View>
      <View style={styles.footer}>
        <RidePrimaryButton label="Done" onPress={() => router.replace('/activity')} />
      </View>
    </SafeAreaView>
  );
}

function money(value: number) {
  return `₦${value.toLocaleString('en-NG')}`;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.neutral[50] },
  content: { flex: 1, alignItems: 'center', paddingHorizontal: 16, paddingTop: 158 },
  iconCircle: { width: 64, height: 64, alignItems: 'center', justifyContent: 'center', borderRadius: 32, backgroundColor: tokens.color.success[50] },
  heading: { marginTop: 18, color: tokens.color.neutral[900], textAlign: 'center', fontFamily: fontFamily.semibold, fontSize: 28, lineHeight: 36, letterSpacing: -0.5 },
  paid: { marginTop: 13, color: tokens.color.neutral[600], textAlign: 'center', fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 22 },
  strike: { textDecorationLine: 'line-through' },
  ratingCard: { width: '100%', minHeight: 106, alignItems: 'center', justifyContent: 'center', gap: 13, marginTop: 29, borderRadius: tokens.radius.medium, backgroundColor: tokens.color.neutral[0] },
  ratingQuestion: { color: tokens.color.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  stars: { flexDirection: 'row', gap: 11 },
  fareCard: { width: '100%', minHeight: 68, justifyContent: 'center', gap: 8, marginTop: 12, paddingHorizontal: 12, borderRadius: tokens.radius.medium, backgroundColor: tokens.color.neutral[0] },
  fareRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  fareLabel: { color: tokens.color.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  fareValue: { color: tokens.color.neutral[900], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  released: { color: tokens.color.success[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  footer: { minHeight: 90, justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 11, borderTopWidth: 1, borderTopColor: tokens.color.neutral[200], backgroundColor: tokens.color.neutral[0] },
});
