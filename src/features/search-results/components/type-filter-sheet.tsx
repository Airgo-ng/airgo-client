import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { Button, Icon, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { StayType } from '@/features/search-results/components/filter-pills';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

const typeOptions: { label: StayType; count: number }[] = [
  { label: 'Hotels', count: 14 },
  { label: 'Apartments', count: 7 },
  { label: 'Shortlets', count: 3 },
];

type TypeFilterSheetProps = {
  selected: StayType | null;
  onApply: (type: StayType | null) => void;
  onClose: () => void;
};

export function TypeFilterSheet({ onApply, onClose, selected }: TypeFilterSheetProps) {
  const tc = useColors();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const [pendingType, setPendingType] = useState<StayType | null>(selected ?? 'Apartments');

  const resultCount = typeOptions.find((option) => option.label === pendingType)?.count ?? 24;

  return (
    <Modal animationType="fade" transparent visible statusBarTranslucent onRequestClose={onClose}>
      <StatusBar style="light" />
      <View style={styles.overlay}>
        <Pressable accessibilityLabel="Close stay type filter" onPress={onClose} style={StyleSheet.absoluteFill} />
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <Text style={styles.title}>Stays type</Text>
            <Pressable
              accessibilityLabel="Close"
              accessibilityRole="button"
              hitSlop={12}
              onPress={onClose}
              style={styles.closeButton}>
              <Icon source="close" size={27} color={tc.fg.neutral[600]} />
            </Pressable>
          </View>
          <View style={styles.options}>
            {typeOptions.map((option) => {
              const checked = pendingType === option.label;
              return (
                <Pressable
                  key={option.label}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked }}
                  onPress={() => setPendingType(checked ? null : option.label)}
                  style={styles.option}>
                  <View style={[styles.checkbox, checked && styles.checkedBox]}>
                    {checked ? <Icon source="check" size={18} color={tc.fg.neutral[0]} /> : null}
                  </View>
                  <Icon source="city-variant-outline" size={20} color={tc.fg.neutral[600]} />
                  <Text style={styles.optionLabel}>{option.label}</Text>
                  <Text style={styles.optionCount}>{option.count}</Text>
                </Pressable>
              );
            })}
          </View>
          <View style={styles.actions}>
            <Button
              mode="outlined"
              textColor={tc.fg.neutral[900]}
              style={styles.clearButton}
              contentStyle={styles.actionContent}
              labelStyle={styles.actionLabel}
              onPress={() => onApply(null)}>
              Clear
            </Button>
            <Button
              mode="contained"
              buttonColor={tc.bg.amber[400]}
              textColor={tokens.color.neutral[900]}
              style={styles.showButton}
              contentStyle={styles.actionContent}
              labelStyle={styles.actionLabel}
              onPress={() => onApply(pendingType)}>
              Show {resultCount} stays
            </Button>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const useStyles = makeStyles((tc) => ({
  overlay: { flex: 1, justifyContent: 'flex-end', alignItems: 'center', backgroundColor: 'rgba(5, 5, 12, 0.96)' },
  sheet: {
    width: '100%',
    maxWidth: 390,
    minHeight: 297,
    paddingHorizontal: 16,
    borderTopLeftRadius: tokens.radius.large,
    borderTopRightRadius: tokens.radius.large,
    backgroundColor: tc.bg.neutral[0],
  },
  handle: {
    width: 36,
    height: 4,
    alignSelf: 'center',
    marginTop: 10,
    borderRadius: tokens.radius.pill,
    backgroundColor: tc.bg.neutral[200],
  },
  header: { height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  closeButton: { width: 27, height: 44, alignItems: 'flex-end', justifyContent: 'center' },
  title: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.semibold,
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.04,
  },
  options: { marginBottom: 16 },
  option: {
    width: '100%',
    height: 47,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: tc.bg.neutral[200],
  },
  checkbox: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: tc.bg.neutral[200],
    borderRadius: 4,
  },
  checkedBox: { borderColor: tc.bg.navy[700], backgroundColor: tc.bg.navy[700] },
  optionLabel: {
    flex: 1,
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 15,
    lineHeight: 21,
  },
  optionCount: {
    color: tc.fg.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 18,
  },
  actions: { flexDirection: 'row', gap: 10 },
  clearButton: { width: 116, borderColor: tc.bg.neutral[200], borderRadius: tokens.radius.small },
  showButton: { flex: 1, borderRadius: tokens.radius.small },
  actionContent: { height: 52 },
  actionLabel: { fontFamily: fontFamily.medium, fontSize: 17, lineHeight: 23 },
}));
