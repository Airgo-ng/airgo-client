import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

type InfoRowProps = { label: string; value: string; trailing?: ReactNode; valueColor?: string };

export function InfoRow({ label, value, trailing, valueColor }: InfoRowProps) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.valueGroup}>
        <Text numberOfLines={1} style={[styles.value, valueColor ? { color: valueColor } : null]}>{value}</Text>
        {trailing}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 28, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  label: { color: tokens.color.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  valueGroup: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 5 },
  value: { flexShrink: 1, textAlign: 'right', color: tokens.color.neutral[900], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
});
