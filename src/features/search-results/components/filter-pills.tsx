import { Pressable, ScrollView, View } from 'react-native';
import { Text } from 'react-native-paper';

import { tokens } from '@/theme/tokens';

import { makeStyles } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

export type ResultSort = 'Recommended' | 'Price';
export type StayType = 'Hotels' | 'Apartments' | 'Shortlets';

type FilterPillsProps = {
  sort: ResultSort;
  stayType: StayType | null;
  refundable: boolean;
  onChangeSort: (sort: ResultSort) => void;
  onClearType: () => void;
  onOpenType: () => void;
  onToggleRefundable: () => void;
};

export function FilterPills({
  onChangeSort,
  onClearType,
  onOpenType,
  onToggleRefundable,
  refundable,
  sort,
  stayType,
}: FilterPillsProps) {
  const styles = useStyles();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.content}>
      <FilterPill label="Recommended" active={sort === 'Recommended'} onPress={() => onChangeSort('Recommended')} />
      <View style={[styles.pill, stayType && styles.activePill]}>
        <Pressable accessibilityRole="button" onPress={onOpenType} style={styles.typeLabelButton}>
          <Text style={[styles.label, stayType && styles.activeLabel]}>{stayType ?? 'Type'}</Text>
        </Pressable>
        {stayType ? (
          <Pressable
            accessibilityLabel="Clear stay type"
            accessibilityRole="button"
            hitSlop={8}
            onPress={onClearType}
            style={styles.closeButton}>
            <View style={styles.closeGlyph}>
              <View style={[styles.closeStroke, styles.closeStrokeForward]} />
              <View style={[styles.closeStroke, styles.closeStrokeBackward]} />
            </View>
          </Pressable>
        ) : null}
      </View>
      <FilterPill label="Price" active={sort === 'Price'} onPress={() => onChangeSort('Price')} />
      <FilterPill label="Refundable" active={refundable} onPress={onToggleRefundable} />
    </ScrollView>
  );
}

type FilterPillProps = { label: string; active: boolean; onPress: () => void };

function FilterPill({ active, label, onPress }: FilterPillProps) {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={({ pressed }) => [styles.pill, active && styles.activePill, pressed && styles.pressed]}>
      <Text style={[styles.label, active && styles.activeLabel]}>{label}</Text>
    </Pressable>
  );
}

const useStyles = makeStyles((tc) => ({
  content: { gap: 8, paddingHorizontal: 16 },
  pill: {
    height: 34,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: tc.bg.neutral[200],
    borderRadius: tokens.radius.pill,
    backgroundColor: tc.bg.neutral[0],
  },
  typeLabelButton: { justifyContent: 'center' },
  closeButton: { width: 20, height: 20, position: 'relative' },
  closeGlyph: { position: 'absolute', top: 5, left: 5, width: 10, height: 10 },
  closeStroke: {
    position: 'absolute',
    top: 4.25,
    left: 0,
    width: 10,
    height: 1.5,
    backgroundColor: tc.bg.navy[700],
  },
  closeStrokeForward: { transform: [{ rotate: '45deg' }] },
  closeStrokeBackward: { transform: [{ rotate: '-45deg' }] },
  activePill: { borderWidth: 1.5, borderColor: tc.bg.navy[700], backgroundColor: tc.bg.navy[50] },
  pressed: { opacity: 0.75 },
  label: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 18,
  },
  activeLabel: { color: tc.fg.navy[700], fontFamily: fontFamily.medium },
}));
