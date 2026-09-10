import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

type DateSummaryCardProps = {
  label: string;
  value: string;
  selected?: boolean;
  onPress: () => void;
};

export function DateSummaryCard({ label, onPress, selected = false, value }: DateSummaryCardProps) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[styles.card, selected && styles.selectedCard]}>
      <View style={styles.textGroup}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    height: 63,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: tokens.color.neutral[200],
    borderRadius: tokens.radius.small,
    paddingHorizontal: 12,
    backgroundColor: tokens.color.neutral[0],
  },
  selectedCard: {
    borderWidth: 1.5,
    borderColor: tokens.color.navy[700],
    backgroundColor: tokens.color.navy[50],
  },
  textGroup: { gap: 1 },
  label: {
    color: tokens.color.neutral[400],
    fontFamily: fontFamily.medium,
    fontSize: 11,
    lineHeight: 16,
  },
  value: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 16,
    lineHeight: 22,
  },
});
