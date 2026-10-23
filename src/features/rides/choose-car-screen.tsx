import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, ScrollView, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { RideMap } from '@/features/rides/components/ride-map';
import { RidePrimaryButton } from '@/features/rides/components/ride-primary-button';
import { type RideType, useRideStore } from '@/store/ride-store';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

const rideOptions: { label: RideType; detail: string }[] = [
  { label: 'Standard', detail: '4 seats · most available' },
  { label: 'Comfort', detail: 'Newer cars, AC' },
];

export function ChooseCarScreen() {
  const tc = useColors();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const pickup = useRideStore((state) => state.pickup);
  const dropoff = useRideStore((state) => state.dropoff);
  const pickupLocation = useRideStore((state) => state.pickupLocation);
  const rideType = useRideStore((state) => state.rideType);
  const paymentMethod = useRideStore((state) => state.paymentMethod);
  const setRideType = useRideStore((state) => state.setRideType);

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.screen}>
      <StatusBar style={tc.dark ? "light" : "dark"} />
      <View style={styles.routeHeader}>
        <Pressable accessibilityRole="button" accessibilityLabel="Go back" hitSlop={12}
          onPress={() => router.back()} style={styles.back}>
          <Icon source="arrow-left" size={24} color={tc.fg.neutral[900]} />
        </Pressable>
        <View style={styles.locationRow}>
          <Icon source="record-circle-outline" size={20} color={tc.fg.neutral[600]} />
          <Text numberOfLines={1} style={styles.location}>{pickup}</Text>
        </View>
        <View style={styles.locationRow}>
          <Icon source="map-marker-outline" size={20} color={tc.fg.neutral[600]} />
          <Text numberOfLines={1} style={styles.location}>{dropoff}</Text>
        </View>
      </View>
      <RideMap height={322} nearby="label" />
      <ScrollView style={styles.optionsScroll} contentContainerStyle={styles.options}
        bounces={false} showsVerticalScrollIndicator={false}>
        <Text style={styles.heading}>Choose a car</Text>
        <View style={styles.rideOptions}>
          {rideOptions.map((option) => (
            <Pressable key={option.label} accessibilityRole="radio"
              accessibilityState={{ checked: rideType === option.label }} onPress={() => setRideType(option.label)}
              style={({ pressed }) => [styles.rideOption, rideType === option.label && styles.selectedOption,
                pressed && styles.pressed]}>
              <Icon source="car" size={20}
                color={rideType === option.label ? tc.fg.navy[700] : tc.fg.neutral[600]} />
              <View style={styles.optionCopy}>
                <Text style={styles.optionTitle}>{option.label}</Text>
                <Text style={styles.optionDetail}>{option.detail}</Text>
              </View>
              <Radio selected={rideType === option.label} />
            </Pressable>
          ))}
        </View>
        <View style={styles.paymentRow}>
          <Icon source="credit-card-outline" size={22} color={tc.fg.neutral[600]} />
          <View style={styles.paymentCopy}>
            <Text style={styles.paymentTitle}>Payment</Text>
            <Text style={styles.paymentDetail}>{paymentDescription(paymentMethod)}</Text>
          </View>
          <Pressable accessibilityRole="button" hitSlop={10} onPress={() => router.push('/ride-payment')}>
            <Text style={styles.change}>Change</Text>
          </Pressable>
        </View>
        <View style={styles.escrowBanner}>
          <Icon source="shield-check-outline" size={22} color={tc.fg.navy[700]} />
          <Text style={styles.escrowText}>Drivers send prices · pay when your trip ends</Text>
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: Math.max(11, insets.bottom + 8) }]}>
        <RidePrimaryButton label="Find drivers" onPress={() => {
          // Drivers need a real pickup point: without one, ask for it first (it comes back here).
          if (!pickupLocation) {
            router.push('/ride-destination-search?field=pickup');
            return;
          }
          // Start a fresh request each time the customer asks for drivers.
          useRideStore.getState().resetTrip();
          router.push(dropoff ? '/finding-drivers' : '/ride-destination-search');
        }} />
      </View>
    </SafeAreaView>
  );
}

function Radio({ selected }: { selected: boolean }) {
  const styles = useStyles();
  return <View style={[styles.radio, selected && styles.selectedRadio]}>
    {selected ? <View style={styles.radioDot} /> : null}
  </View>;
}

function paymentDescription(method: string) {
  if (method === 'Bank transfer') return 'Transfer to the driver after the trip';
  return 'Pay the driver in cash after the trip';
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, backgroundColor: tc.bg.neutral[0] },
  routeHeader: {
    height: 89, paddingHorizontal: 16, paddingTop: 5, paddingBottom: 8,
    borderBottomWidth: 1, borderBottomColor: tc.bg.neutral[200],
  },
  back: { width: 32, height: 32, justifyContent: 'center', marginBottom: 2 },
  locationRow: { minHeight: 23, flexDirection: 'row', alignItems: 'center', gap: 6 },
  location: { flex: 1, color: tc.fg.neutral[900], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  time: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  optionsScroll: { flex: 1 },
  options: { paddingHorizontal: 16, paddingTop: 15, paddingBottom: 0 },
  heading: { color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 20, lineHeight: 28, marginBottom: 12 },
  rideOptions: { gap: 8 },
  rideOption: {
    minHeight: 63, flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 15,
    borderWidth: 1, borderColor: tc.bg.neutral[200], borderRadius: tokens.radius.small,
  },
  selectedOption: { borderWidth: 1.5, borderColor: tc.bg.navy[700], backgroundColor: tc.bg.navy[50] },
  pressed: { opacity: 0.82 },
  optionCopy: { flex: 1 },
  optionTitle: { color: tc.fg.neutral[900], fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 22 },
  optionDetail: { color: tc.fg.neutral[400], fontFamily: fontFamily.medium, fontSize: 11, lineHeight: 17 },
  radio: {
    width: 20, height: 20, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: tc.bg.neutral[200], borderRadius: 10,
  },
  selectedRadio: { borderColor: tc.bg.navy[700], backgroundColor: tc.bg.navy[700] },
  radioDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: tc.bg.neutral[0] },
  paymentRow: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 13, marginTop: 12 },
  paymentCopy: { flex: 1 },
  paymentTitle: { color: tc.fg.neutral[900], fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 22 },
  paymentDetail: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 11, lineHeight: 17 },
  change: { color: tc.fg.navy[700], fontFamily: fontFamily.medium, fontSize: 14, lineHeight: 20 },
  escrowBanner: {
    minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 12,
    borderRadius: tokens.radius.small, backgroundColor: tc.bg.navy[50],
  },
  escrowText: { flex: 1, color: tc.fg.neutral[600], fontFamily: fontFamily.medium, fontSize: 11, lineHeight: 16 },
  footer: {
    minHeight: 90, justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 11,
    borderTopWidth: 1, borderTopColor: tc.bg.neutral[200], backgroundColor: tc.bg.neutral[0],
  },
}));
