import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, type ListRenderItemInfo, Pressable, StyleSheet, View } from 'react-native';
import { Button, IconButton, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CalendarMonth } from '@/features/date-picker/components/calendar-month';
import { DateSummaryCard } from '@/features/date-picker/components/date-summary-card';
import {
  CalendarDate,
  dateKey,
  getDateLabel,
  getNightCount,
  parseCalendarDate,
  serializeCalendarDate,
} from '@/features/date-picker/date-utils';
import { useStaySearchStore } from '@/store/stay-search-store';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

type CalendarMonthItem = { year: number; month: number };

function monthKey({ year, month }: CalendarMonthItem) {
  return `${year}-${month}`;
}

export function DatePickerScreen() {
  const tc = useColors();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const savedCheckIn = useStaySearchStore((state) => state.checkIn);
  const savedCheckOut = useStaySearchStore((state) => state.checkOut);
  const setDates = useStaySearchStore((state) => state.setDates);
  const [start, setStart] = useState(() => parseCalendarDate(savedCheckIn));
  const [end, setEnd] = useState<CalendarDate | null>(() => parseCalendarDate(savedCheckOut));
  const [activeField, setActiveField] = useState<'checkIn' | 'checkOut'>('checkIn');
  const [firstCalendarMonth] = useState(() => {
    const initialDate = parseCalendarDate(savedCheckIn);
    return { year: initialDate.year, month: initialDate.month };
  });
  const calendarMonths = useMemo(() => Array.from({ length: 24 }, (_, index) => {
    const absoluteMonth = firstCalendarMonth.month + index;
    return {
      year: firstCalendarMonth.year + Math.floor(absoluteMonth / 12),
      month: absoluteMonth % 12,
    };
  }), [firstCalendarMonth]);
  const nights = getNightCount(start, end);

  const selectDate = useCallback((date: CalendarDate) => {
    if (activeField === 'checkIn') {
      setStart(date);
      setEnd(null);
      setActiveField('checkOut');
      return;
    }

    if (dateKey(date) <= dateKey(start)) {
      setStart(date);
      setEnd(null);
      return;
    }

    setEnd(date);
  }, [activeField, start]);

  const renderMonth = useCallback(({ item, index }: ListRenderItemInfo<CalendarMonthItem>) => (
    <CalendarMonth
      year={item.year}
      month={item.month}
      start={start}
      end={end}
      onSelect={selectDate}
      showWeekdays={index === 0}
    />
  ), [end, selectDate, start]);

  function confirmDates() {
    if (!end) return;
    setDates(serializeCalendarDate(start), serializeCalendarDate(end));
    router.back();
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <Pressable accessibilityLabel="Close date picker" onPress={() => router.back()} style={StyleSheet.absoluteFill} />
      <View style={styles.sheet}>
        <View style={styles.handle} />
        <View style={styles.header}>
          <Text style={styles.title}>Select dates</Text>
          <IconButton accessibilityLabel="Close" icon="close" iconColor={tc.fg.neutral[900]} size={27} onPress={() => router.back()} />
        </View>
        <View style={styles.summaryRow}>
          <DateSummaryCard
            label="CHECK-IN"
            onPress={() => setActiveField('checkIn')}
            selected={activeField === 'checkIn'}
            value={getDateLabel(start)}
          />
          <DateSummaryCard
            label="CHECK-OUT"
            onPress={() => setActiveField('checkOut')}
            selected={activeField === 'checkOut'}
            value={end ? getDateLabel(end) : 'Select date'}
          />
        </View>
        <View style={styles.divider} />
        <FlatList
          style={styles.calendarScroll}
          contentContainerStyle={styles.calendar}
          data={calendarMonths}
          renderItem={renderMonth}
          keyExtractor={monthKey}
          extraData={`${dateKey(start)}-${end ? dateKey(end) : 0}-${activeField}`}
          initialNumToRender={2}
          maxToRenderPerBatch={2}
          windowSize={3}
          showsVerticalScrollIndicator={false}
          bounces={false}
        />
        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <Text style={styles.nights}>{nights} {nights === 1 ? 'night' : 'nights'} selected</Text>
          <Button
            disabled={!end}
            mode="contained"
            buttonColor={tc.bg.amber[400]}
            textColor={tokens.color.neutral[900]}
            style={styles.confirmButton}
            contentStyle={styles.confirmButtonContent}
            labelStyle={styles.confirmButtonLabel}
            onPress={confirmDates}>
            Confirm dates
          </Button>
        </View>
      </View>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, justifyContent: 'flex-end', alignItems: 'center', backgroundColor: 'rgba(5, 5, 12, 0.96)' },
  sheet: {
    width: '100%',
    maxWidth: 390,
    height: '86%',
    minHeight: 680,
    backgroundColor: tc.bg.neutral[0],
    borderTopLeftRadius: tokens.radius.large,
    borderTopRightRadius: tokens.radius.large,
    overflow: 'hidden',
  },
  handle: {
    width: 36,
    height: 4,
    alignSelf: 'center',
    marginTop: 10,
    borderRadius: tokens.radius.pill,
    backgroundColor: tc.bg.neutral[200],
  },
  header: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 16,
    paddingRight: 10,
  },
  title: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.semibold,
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.04,
  },
  summaryRow: { height: 77, flexDirection: 'row', gap: 10, paddingHorizontal: 16 },
  divider: { height: 1, backgroundColor: tc.bg.neutral[200] },
  calendarScroll: { flex: 1 },
  calendar: { gap: 18, paddingTop: 4, paddingHorizontal: 16 },
  footer: {
    borderTopWidth: 1,
    borderTopColor: tc.bg.neutral[200],
    paddingTop: 12,
    paddingHorizontal: 16,
    gap: 10,
    backgroundColor: tc.bg.neutral[0],
  },
  nights: {
    textAlign: 'center',
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 16,
    lineHeight: 22,
  },
  confirmButton: { borderRadius: tokens.radius.small },
  confirmButtonContent: { height: 52 },
  confirmButtonLabel: { fontFamily: fontFamily.medium, fontSize: 16, lineHeight: 22 },
}));
