import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { BottomBar, FlightHeader } from '@/features/flights/components';
import { flightsApi } from '@/features/flights/flights-api';
import { addDays, addMonths, dayLabel, monthTitle, shortMoney, todayLagos } from '@/features/flights/format';
import { useFlightStore } from '@/store/flight-store';
import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';
import { makeStyles, useColors } from '@/theme/use-colors';

const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function FlightDatePickerScreen() {
  const tc = useColors();
  const styles = useStyles();
  const today = todayLagos();
  const tripType = useFlightStore((s) => s.tripType);
  const legs = useFlightStore((s) => s.legs);
  const dateLeg = useFlightStore((s) => s.dateLeg);
  const setDates = useFlightStore((s) => s.setDates);
  const roundTrip = tripType === 'round_trip';
  const legIndex = roundTrip ? 0 : dateLeg;
  const [start, setStart] = useState(roundTrip ? legs[0].date : legs[dateLeg]?.date ?? '');
  const [end, setEnd] = useState(roundTrip ? legs[1]?.date ?? '' : '');
  // Round trip: which date the next tap sets.
  const [picking, setPicking] = useState<'depart' | 'return'>(roundTrip && dateLeg === 1 && legs[0].date ? 'return' : 'depart');
  const minDate = !roundTrip && legIndex > 0 ? (legs[legIndex - 1]?.date || today) : today;
  const [month, setMonth] = useState((picking === 'return' ? end || start : start || minDate).slice(0, 7) || today.slice(0, 7));
  const lastMonth = addDays(today, 330).slice(0, 7);

  const leg = legs[legIndex];
  const pricesFor = picking === 'return' ? { from: leg?.to?.code, to: leg?.from?.code } : { from: leg?.from?.code, to: leg?.to?.code };
  const prices = useQuery({
    queryKey: ['flight-calendar', pricesFor.from, pricesFor.to, month],
    queryFn: () => flightsApi.calendar(pricesFor.from!, pricesFor.to!, month),
    enabled: Boolean(pricesFor.from && pricesFor.to),
    staleTime: 10 * 60_000,
  });

  function tap(date: string) {
    if (!roundTrip) { setStart(date); return; }
    if (picking === 'depart') {
      setStart(date);
      if (end && end < date) setEnd('');
      setPicking('return');
    } else if (date < start) {
      setStart(date); setEnd(''); setPicking('return');
    } else {
      setEnd(date);
    }
  }
  function done() {
    if (roundTrip) setDates([{ leg: 0, date: start }, { leg: 1, date: end }]);
    else setDates([{ leg: legIndex, date: start }]);
    if (router.canGoBack()) router.back(); else router.replace('/');
  }

  const [y, m] = month.split('-').map(Number);
  const firstDow = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells: (string | null)[] = [...Array(firstDow).fill(null), ...Array.from({ length: days }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`)];
  while (cells.length % 7) cells.push(null);
  const routeText = leg?.from && leg?.to ? `${(picking === 'return' ? leg.to : leg.from).city} → ${(picking === 'return' ? leg.from : leg.to).city}` : 'Choose airports to see prices';
  const ready = roundTrip ? Boolean(start && end) : Boolean(start);

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <FlightHeader title="Select dates" subtitle={routeText} closeIcon>
        <View style={styles.tabs}>
          <Pressable accessibilityRole="button" onPress={() => setPicking('depart')} style={[styles.tab, picking === 'depart' && styles.tabOn]}>
            <Text style={[styles.tabLabel, picking === 'depart' && styles.tabLabelOn]}>{roundTrip ? 'DEPART' : `FLIGHT ${legIndex + 1}`}</Text>
            <Text style={styles.tabValue}>{start ? dayLabel(start) : 'Add date'}</Text>
          </Pressable>
          {roundTrip ? (
            <Pressable accessibilityRole="button" disabled={!start} onPress={() => setPicking('return')} style={[styles.tab, picking === 'return' && styles.tabOn]}>
              <Text style={[styles.tabLabel, picking === 'return' && styles.tabLabelOn]}>RETURN</Text>
              <Text style={styles.tabValue}>{end ? dayLabel(end) : 'Add date'}</Text>
            </Pressable>
          ) : null}
        </View>
        <View style={styles.legend}>
          <Legend color={tc.fg.success[600]} label="Lower fares" />
          <Legend color={tc.fg.neutral[400]} label="Typical" />
          <Legend color={tc.fg.amber[600]} label="Higher" />
        </View>
      </FlightHeader>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={styles.monthRow}>
          <Pressable accessibilityRole="button" accessibilityLabel="Previous month" disabled={month <= minDate.slice(0, 7)} onPress={() => setMonth(addMonths(month, -1))}
            style={[styles.monthButton, month <= minDate.slice(0, 7) && styles.off]}>
            <Icon source="chevron-left" size={20} color={tc.fg.navy[700]} />
          </Pressable>
          <Text style={styles.monthTitle}>{monthTitle(month)}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Next month" disabled={month >= lastMonth} onPress={() => setMonth(addMonths(month, 1))}
            style={[styles.monthButton, month >= lastMonth && styles.off]}>
            <Icon source="chevron-right" size={20} color={tc.fg.navy[700]} />
          </Pressable>
        </View>
        <View style={styles.week}>{WEEK.map((d) => <Text key={d} style={styles.weekDay}>{d}</Text>)}</View>
        <View style={styles.grid}>
          {cells.map((date, i) => {
            if (!date) return <View key={i} style={styles.cell} />;
            const disabled = date < minDate || date > addDays(today, 330) || (picking === 'return' && date < start);
            const selected = date === start || date === end;
            const between = Boolean(start && end && date > start && date < end);
            const info = prices.data?.days?.[date];
            const priceColor = selected ? tc.fg.amber[300] : info?.level === 'low' ? tc.fg.success[600] : info?.level === 'high' ? tc.fg.amber[800] : tc.fg.neutral[600];
            return (
              <Pressable key={date} accessibilityRole="button" accessibilityState={{ selected, disabled }} disabled={disabled}
                accessibilityLabel={`${dayLabel(date)}${info ? `, from ${shortMoney(info.price)}` : ''}`} onPress={() => tap(date)}
                style={[styles.cell, styles.day, between && styles.between, selected && styles.selected]}>
                <Text style={[styles.dayNumber, selected && styles.selectedText, disabled && styles.disabledText]}>{Number(date.slice(8))}</Text>
                {!disabled && info ? <Text style={[styles.dayPrice, { color: priceColor }]}>{shortMoney(info.price)}</Text> : null}
              </Pressable>
            );
          })}
        </View>
        <Text style={styles.note}>{pricesFor.from && pricesFor.to ? 'One-way prices for 1 adult, including taxes and fees. Final prices show after you search.' : ''}</Text>
      </ScrollView>
      <BottomBar label={roundTrip && start && !end ? 'Choose a return date' : 'Done'} onPress={done} disabled={!ready} />
    </View>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  const styles = useStyles();
  return <View style={styles.legendItem}><View style={[styles.dot, { backgroundColor: color }]} /><Text style={styles.legendText}>{label}</Text></View>;
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, backgroundColor: tc.bg.neutral[0] },
  tabs: { width: '100%', maxWidth: tokens.contentWidth, alignSelf: 'center', flexDirection: 'row', gap: 8 },
  tab: { flex: 1, padding: 10, borderRadius: 12, borderWidth: 1, borderColor: tc.bg.neutral[200] },
  tabOn: { borderWidth: 2, borderColor: tc.bg.navy[700], backgroundColor: tc.bg.navy[50] },
  tabLabel: { color: tc.fg.neutral[600], fontFamily: fontFamily.semibold, fontSize: 11, lineHeight: 14, letterSpacing: 0.6 },
  tabLabelOn: { color: tc.fg.navy[400] },
  tabValue: { color: tc.fg.neutral[900], fontFamily: fontFamily.bold, fontSize: 15, lineHeight: 20 },
  legend: { width: '100%', maxWidth: tokens.contentWidth, alignSelf: 'center', flexDirection: 'row', gap: 14 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 12, lineHeight: 16 },
  scroll: { flex: 1 },
  content: { width: '100%', maxWidth: tokens.contentWidth, alignSelf: 'center', padding: 12, paddingBottom: 24 },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 4, paddingBottom: 12 },
  monthButton: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: tc.bg.neutral[200], alignItems: 'center', justifyContent: 'center' },
  off: { opacity: 0.35 },
  monthTitle: { color: tc.fg.neutral[900], fontFamily: fontFamily.bold, fontSize: 16, lineHeight: 22 },
  week: { flexDirection: 'row', paddingBottom: 6 },
  weekDay: { width: `${100 / 7}%`, textAlign: 'center', color: tc.fg.neutral[600], fontFamily: fontFamily.semibold, fontSize: 12, lineHeight: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, height: 56, padding: 2 },
  day: { alignItems: 'center', justifyContent: 'center', borderRadius: 12, gap: 2 },
  between: { backgroundColor: tc.bg.navy[50] },
  selected: { backgroundColor: tc.bg.navy[700] },
  dayNumber: { color: tc.fg.neutral[900], fontFamily: fontFamily.bold, fontSize: 15, lineHeight: 20 },
  selectedText: { color: tokens.color.neutral[0] },
  disabledText: { color: tc.fg.neutral[300] },
  dayPrice: { fontFamily: fontFamily.bold, fontSize: 10, lineHeight: 12 },
  note: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 12, lineHeight: 16, padding: 8 },
}));
