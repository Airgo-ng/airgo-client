import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RidePrimaryButton } from '@/features/rides/components/ride-primary-button';
import { type RidePaymentMethod, useRideStore } from '@/store/ride-store';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

// You pay the driver yourself when the trip ends; the driver sees which you chose.
const methods: { label: RidePaymentMethod; detail: string; icon: string }[] = [
  { label: 'Cash', detail: 'Pay your driver in cash when the trip ends', icon: 'cash' },
  { label: 'Bank transfer', detail: "Transfer to your driver's account when the trip ends", icon: 'bank-outline' },
];

export function RidePaymentScreen() {
  const tc = useColors();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const selected = useRideStore((state) => state.paymentMethod);
  const setPaymentMethod = useRideStore((state) => state.setPaymentMethod);

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <Pressable accessibilityRole="button" accessibilityLabel="Close payment methods"
        style={styles.backdrop} onPress={() => router.back()} />
      <View style={[styles.sheet, { paddingBottom: Math.max(16, insets.bottom) }]}>
        <View style={styles.handle} />
        <View style={styles.header}>
          <Text style={styles.heading}>Payment method</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Close" hitSlop={12} onPress={() => router.back()}>
            <Icon source="close" size={25} color={tc.fg.neutral[900]} />
          </Pressable>
        </View>
        <View style={styles.methods}>
          {methods.map((method, index) => (
            <Pressable key={method.label} accessibilityRole="radio"
              accessibilityState={{ checked: selected === method.label }} onPress={() => setPaymentMethod(method.label)}
              style={({ pressed }) => [styles.method, index < methods.length - 1 && styles.methodDivider,
                pressed && styles.pressed]}>
              <Icon source={method.icon} size={23}
                color={selected === method.label ? tc.fg.navy[700] : tc.fg.neutral[600]} />
              <View style={styles.methodCopy}>
                <Text style={styles.methodLabel}>{method.label}</Text>
                <Text style={styles.methodDetail}>{method.detail}</Text>
              </View>
              <View style={[styles.radio, selected === method.label && styles.selectedRadio]}>
                {selected === method.label ? <View style={styles.radioDot} /> : null}
              </View>
            </Pressable>
          ))}
        </View>
        <RidePrimaryButton label={`Use ${selected.toLowerCase()}`} onPress={() => router.back()} />
      </View>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(5, 5, 12, 0.96)' },
  backdrop: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  sheet: {
    width: '100%', maxWidth: 390, minHeight: 377, alignSelf: 'center', paddingHorizontal: 16, paddingTop: 12,
    borderTopLeftRadius: tokens.radius.large, borderTopRightRadius: tokens.radius.large,
    backgroundColor: tc.bg.neutral[0],
  },
  handle: {
    width: 36, height: 4, alignSelf: 'center', marginBottom: 11,
    borderRadius: tokens.radius.pill, backgroundColor: tc.bg.neutral[200],
  },
  header: { height: 43, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  heading: { color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 20, lineHeight: 28 },
  methods: { marginBottom: 16 },
  method: { minHeight: 67, flexDirection: 'row', alignItems: 'center', gap: 12 },
  methodDivider: { borderBottomWidth: 1, borderBottomColor: tc.bg.neutral[200] },
  pressed: { opacity: 0.72 },
  methodCopy: { flex: 1 },
  methodLabel: { color: tc.fg.neutral[900], fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 22 },
  methodDetail: { color: tc.fg.neutral[600], fontFamily: fontFamily.medium, fontSize: 11, lineHeight: 17 },
  radio: {
    width: 22, height: 22, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: tc.bg.neutral[200], borderRadius: 11,
  },
  selectedRadio: { borderColor: tc.bg.navy[700], backgroundColor: tc.bg.navy[700] },
  radioDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: tc.bg.neutral[0] },
}));
