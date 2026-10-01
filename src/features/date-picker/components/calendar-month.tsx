import { memo, useMemo } from 'react';
import { Pressable, View } from 'react-native';
import { Text } from 'react-native-paper';

import { CalendarDate, dateKey, getMonthName } from '@/features/date-picker/date-utils';
import { tokens } from '@/theme/tokens';

import { makeStyles } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

const weekDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'] as const;

type CalendarMonthProps = {
  year: number;
  month: number;
  start: CalendarDate;
  end: CalendarDate | null;
  onSelect: (date: CalendarDate) => void;
  showWeekdays?: boolean;
};

export const CalendarMonth = memo(function CalendarMonth({
  end,
  month,
  onSelect,
  showWeekdays = false,
  start,
  year,
}: CalendarMonthProps) {
  const styles = useStyles();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const totalCells = Math.ceil((firstDay + daysInMonth) / 7) * 7;
  const cells = useMemo(() => Array.from({ length: totalCells }, (_, index) => {
    const day = index - firstDay + 1;
    return day > 0 && day <= daysInMonth ? day : null;
  }), [daysInMonth, firstDay, totalCells]);
  const startKey = dateKey(start);
  const endKey = end ? dateKey(end) : startKey;

  return (
    <View>
      {showWeekdays ? (
        <View style={styles.weekRow}>
          {weekDays.map((day, index) => <Text key={`${day}-${index}`} style={styles.weekDay}>{day}</Text>)}
        </View>
      ) : null}
      <Text style={styles.monthTitle}>{getMonthName(month)} {year}</Text>
      <View style={styles.grid}>
        {cells.map((day, index) => {
          if (!day) return <View key={`empty-${index}`} style={styles.dayCell} />;

          const date = { year, month, day };
          const key = dateKey(date);
          const isStart = key === startKey;
          const isEnd = Boolean(end) && key === endKey;
          const inRange = Boolean(end) && key > startKey && key < endKey;

          return (
            <Pressable
              accessibilityLabel={`${getMonthName(month)} ${day}, ${year}`}
              accessibilityRole="button"
              key={key}
              onPress={() => onSelect(date)}
              style={styles.dayCell}>
              {inRange ? <View style={styles.rangeBackground} /> : null}
              <View style={[styles.dayCircle, (isStart || isEnd) && styles.selectedCircle]}>
                <Text style={[styles.dayText, (inRange || isStart || isEnd) && styles.rangeText, (isStart || isEnd) && styles.selectedText]}>
                  {day}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
});

const useStyles = makeStyles((tc) => ({
  weekRow: { height: 40, flexDirection: 'row', alignItems: 'center' },
  weekDay: {
    width: '14.2857%',
    textAlign: 'center',
    color: tc.fg.neutral[400],
    fontFamily: fontFamily.medium,
    fontSize: 11,
    lineHeight: 16,
  },
  monthTitle: {
    height: 40,
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 16,
    lineHeight: 22,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: {
    width: '14.2857%',
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rangeBackground: {
    position: 'absolute',
    width: '100%',
    height: 46,
    backgroundColor: tc.bg.navy[50],
  },
  dayCircle: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 21 },
  selectedCircle: {
    zIndex: 1,
    overflow: 'hidden',
    borderRadius: 21,
    backgroundColor: tc.bg.navy[700],
  },
  dayText: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 16,
    lineHeight: 22,
  },
  rangeText: { color: tc.fg.navy[700] },
  selectedText: { color: tc.fg.neutral[0] },
}));
