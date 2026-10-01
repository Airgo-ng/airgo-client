import { ReactNode } from 'react';
import { View } from 'react-native';
import { Text } from 'react-native-paper';

import { tokens } from '@/theme/tokens';

import { makeStyles } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

type InfoRowProps = { label: string; value: string; trailing?: ReactNode; valueColor?: string };

export function InfoRow({ label, value, trailing, valueColor }: InfoRowProps) {
  const styles = useStyles();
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

const useStyles = makeStyles((tc) => ({
  row: { minHeight: 28, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  label: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  valueGroup: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 5 },
  value: { flexShrink: 1, textAlign: 'right', color: tc.fg.neutral[900], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
}));
