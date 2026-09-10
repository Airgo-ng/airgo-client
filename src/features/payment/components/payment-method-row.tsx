import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

export type PaymentMethod = 'Bank transfer' | 'Debit or credit card' | 'USSD' | 'OPay';

type PaymentMethodRowProps = {
  icon: string;
  label: PaymentMethod;
  selected: boolean;
  onSelect: () => void;
};

export function PaymentMethodRow({ icon, label, onSelect, selected }: PaymentMethodRowProps) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={onSelect}
      style={({ pressed }) => [styles.row, selected && styles.selectedRow, pressed && styles.pressed]}>
      <Icon source={icon} size={24} color={selected ? tokens.color.navy[700] : tokens.color.neutral[600]} />
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.radio, selected && styles.selectedRadio]}>
        {selected ? <View style={styles.radioDot} /> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    width: '100%',
    height: 45,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: tokens.color.neutral[200],
    borderRadius: tokens.radius.small,
    backgroundColor: tokens.color.neutral[0],
  },
  selectedRow: { borderWidth: 1.5, borderColor: tokens.color.navy[700], backgroundColor: tokens.color.navy[50] },
  pressed: { opacity: 0.82 },
  label: {
    flex: 1,
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 16,
    lineHeight: 22,
  },
  radio: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: tokens.color.neutral[200],
    borderRadius: 10,
  },
  selectedRadio: { borderColor: tokens.color.navy[700], backgroundColor: tokens.color.navy[700] },
  radioDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: tokens.color.neutral[0] },
});
