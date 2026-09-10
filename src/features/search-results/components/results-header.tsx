import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FilterPills, ResultSort, StayType } from '@/features/search-results/components/filter-pills';
import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

type ResultsHeaderProps = {
  destination: string;
  details: string;
  sort: ResultSort;
  stayType: StayType | null;
  refundable: boolean;
  onBack: () => void;
  onChangeSort: (sort: ResultSort) => void;
  onClearType: () => void;
  onEdit: () => void;
  onOpenType: () => void;
  onToggleRefundable: () => void;
};

export function ResultsHeader({
  destination,
  details,
  onBack,
  onChangeSort,
  onClearType,
  onEdit,
  onOpenType,
  onToggleRefundable,
  refundable,
  sort,
  stayType,
}: ResultsHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
      <View style={styles.summaryRow}>
        <Pressable accessibilityLabel="Go back" accessibilityRole="button" hitSlop={12} onPress={onBack} style={styles.backButton}>
          <Icon source="arrow-left" size={24} color={tokens.color.neutral[600]} />
        </Pressable>
        <View style={styles.copy}>
          <Text numberOfLines={1} style={styles.destination}>{destination}</Text>
          <Text numberOfLines={1} style={styles.details}>{details}</Text>
        </View>
        <Pressable accessibilityRole="button" onPress={onEdit} style={styles.editButton}>
          <Icon source="map-marker-outline" size={22} color={tokens.color.navy[700]} />
          <Text style={styles.editLabel}>Edit</Text>
        </Pressable>
      </View>
      <FilterPills
        sort={sort}
        stayType={stayType}
        refundable={refundable}
        onChangeSort={onChangeSort}
        onClearType={onClearType}
        onOpenType={onOpenType}
        onToggleRefundable={onToggleRefundable}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    width: '100%',
    maxWidth: 390,
    alignSelf: 'center',
    gap: 8,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: tokens.color.neutral[200],
    backgroundColor: tokens.color.neutral[0],
  },
  summaryRow: { height: 44, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16 },
  backButton: { width: 24, height: 44, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  copy: { flex: 1, gap: 1 },
  destination: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.medium,
    fontSize: 16,
    lineHeight: 22,
  },
  details: {
    color: tokens.color.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 18,
  },
  editButton: { height: 44, flexDirection: 'row', alignItems: 'center', gap: 8, marginLeft: 8 },
  editLabel: {
    color: tokens.color.navy[700],
    fontFamily: fontFamily.medium,
    fontSize: 14,
    lineHeight: 20,
  },
});
