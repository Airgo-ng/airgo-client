import { Pressable, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

export type PaymentMethod = 'Bank transfer' | 'Debit or credit card' | 'USSD' | 'OPay';

type PaymentMethodRowProps = {
  icon: string;
  label: PaymentMethod;
  /** Small line under the label, e.g. which banks a method works with. */
  detail?: string;
  selected: boolean;
  onSelect: () => void;
};

export function PaymentMethodRow({ detail, icon, label, onSelect, selected }: PaymentMethodRowProps) {
  const tc = useColors();
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={onSelect}
      style={({ pressed }) => [styles.row, selected && styles.selectedRow, pressed && styles.pressed]}>
      <Icon source={icon} size={24} color={selected ? tc.fg.navy[700] : tc.fg.neutral[600]} />
      <View style={styles.copy}>
        <Text maxFontSizeMultiplier={1.3} style={styles.label}>{label}</Text>
        {detail ? <Text maxFontSizeMultiplier={1.3} style={styles.detail}>{detail}</Text> : null}
      </View>
      <View style={[styles.radio, selected && styles.selectedRadio]}>
        {selected ? <View style={styles.radioDot} /> : null}
      </View>
    </Pressable>
  );
}

const useStyles = makeStyles((tc) => ({
  row: {
    width: '100%',
    minHeight: 45,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: tc.bg.neutral[200],
    borderRadius: tokens.radius.small,
    backgroundColor: tc.bg.neutral[0],
  },
  selectedRow: { borderWidth: 1.5, borderColor: tc.bg.navy[700], backgroundColor: tc.bg.navy[50] },
  pressed: { opacity: 0.82 },
  copy: { flex: 1 },
  detail: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 12, lineHeight: 16 },
  label: {
    color: tc.fg.neutral[900],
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
    borderColor: tc.bg.neutral[200],
    borderRadius: 10,
  },
  selectedRadio: { borderColor: tc.bg.navy[700], backgroundColor: tc.bg.navy[700] },
  radioDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: tc.bg.neutral[0] },
}));
