import { Pressable, View } from 'react-native';
import { Text } from 'react-native-paper';

import { tokens } from '@/theme/tokens';

import { makeStyles } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

type DateSummaryCardProps = {
  label: string;
  value: string;
  selected?: boolean;
  onPress: () => void;
};

export function DateSummaryCard({ label, onPress, selected = false, value }: DateSummaryCardProps) {
  const styles = useStyles();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[styles.card, selected && styles.selectedCard]}>
      <View style={styles.textGroup}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value}</Text>
      </View>
    </Pressable>
  );
}

const useStyles = makeStyles((tc) => ({
  card: {
    flex: 1,
    height: 63,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: tc.bg.neutral[200],
    borderRadius: tokens.radius.small,
    paddingHorizontal: 12,
    backgroundColor: tc.bg.neutral[0],
  },
  selectedCard: {
    borderWidth: 1.5,
    borderColor: tc.bg.navy[700],
    backgroundColor: tc.bg.navy[50],
  },
  textGroup: { gap: 1 },
  label: {
    color: tc.fg.neutral[400],
    fontFamily: fontFamily.medium,
    fontSize: 11,
    lineHeight: 16,
  },
  value: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 16,
    lineHeight: 22,
  },
}));
