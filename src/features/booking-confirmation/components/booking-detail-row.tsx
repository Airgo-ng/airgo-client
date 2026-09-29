import { View } from 'react-native';
import { Text } from 'react-native-paper';

import { tokens } from '@/theme/tokens';

import { makeStyles } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

type BookingDetailRowProps = { label: string; value: string };

export function BookingDetailRow({ label, value }: BookingDetailRowProps) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text numberOfLines={1} style={styles.value}>{value}</Text>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  row: { minHeight: 28, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16 },
  label: {
    color: tc.fg.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  value: {
    flex: 1,
    textAlign: 'right',
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
  },
}));
