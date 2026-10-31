import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AirlineBadge, Chip, PrimaryButton, SecondaryButton, Toggle, useFlightStyles } from '@/features/flights/components';
import { applyFilters, TIME_BUCKETS } from '@/features/flights/filters';
import type { Offer, SearchResult } from '@/features/flights/flights-api';
import { money, shortMoney } from '@/features/flights/format';
import { NO_FILTERS, toSearch, useFlightStore, type FlightFilters } from '@/store/flight-store';
import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';
import { makeStyles, useColors } from '@/theme/use-colors';

/** The filter controls; a full screen on phones, a sidebar next to the results on wide screens. */
export function FiltersPanel({ value: f, onChange: setF, offers }: { value: FlightFilters; onChange: (f: FlightFilters) => void; offers: Offer[] }) {
  const tc = useColors();
  const styles = useStyles();
  const fs = useFlightStyles();
  const airlines = useMemo(() => {
    const map = new Map<string, { code: string; name: string; color: string; lowest: number }>();
    for (const o of offers) {
      const existing = map.get(o.airline.code);
      if (!existing || o.fares[0].total < existing.lowest) map.set(o.airline.code, { ...o.airline, lowest: o.fares[0].total });
    }
    return [...map.values()].sort((a, b) => a.lowest - b.lowest);
  }, [offers]);
  const prices = offers.map((o) => o.fares[0].total).sort((a, b) => a - b);
  const caps = prices.length ? [...new Set([0.25, 0.5, 0.75].map((q) => prices[Math.floor((prices.length - 1) * q)]))] : [];

  return (
    <View style={styles.body}>
      <Text style={fs.h3}>Stops</Text>
      <View style={styles.chips}>
        {([['any', 'Any'], ['direct', 'Direct only'], ['one', 'Up to 1 stop']] as const).map(([key, label]) => (
          <Chip key={key} label={label} selected={f.stops === key} onPress={() => setF({ ...f, stops: key })} />
        ))}
      </View>
      <View style={fs.divider} />
      <View style={fs.row}><Text style={[fs.h3, styles.flex]}>Price (total)</Text><Text style={fs.link}>{f.maxPrice ? `Up to ${money(f.maxPrice)}` : 'Any price'}</Text></View>
      <View style={styles.chips}>
        <Chip label="Any" selected={!f.maxPrice} onPress={() => setF({ ...f, maxPrice: null })} />
        {caps.map((cap) => <Chip key={cap} label={`Up to ${shortMoney(cap)}`} selected={f.maxPrice === cap} onPress={() => setF({ ...f, maxPrice: cap })} />)}
      </View>
      <View style={fs.divider} />
      <View style={fs.row}>
        <Text style={[fs.h3, styles.flex]}>Airlines</Text>
        <Pressable accessibilityRole="button" onPress={() => setF({ ...f, airlines: [] })}><Text style={fs.link}>Select all</Text></Pressable>
      </View>
      {airlines.map((a) => {
        const on = !f.airlines.includes(a.code);
        return (
          <Pressable key={a.code} accessibilityRole="checkbox" accessibilityState={{ checked: on }}
            onPress={() => setF({ ...f, airlines: on ? [...f.airlines, a.code] : f.airlines.filter((c) => c !== a.code) })} style={styles.airline}>
            <View style={[styles.box, on && styles.boxOn]}>{on ? <Icon source="check" size={16} color={tokens.color.neutral[0]} /> : null}</View>
            <AirlineBadge code={a.code} color={a.color} size={30} />
            <Text style={[fs.body, styles.flex]}>{a.name}</Text>
            <Text style={fs.small}>{money(a.lowest)}</Text>
          </Pressable>
        );
      })}
      <View style={fs.divider} />
      <Text style={fs.h3}>Departure time</Text>
      <View style={styles.times}>
        {TIME_BUCKETS.map((t) => {
          const on = f.times.includes(t.key);
          return (
            <Pressable key={t.key} accessibilityRole="checkbox" accessibilityState={{ checked: on }}
              onPress={() => setF({ ...f, times: on ? f.times.filter((x) => x !== t.key) : [...f.times, t.key] })} style={[styles.time, on && styles.timeOn]}>
              <Icon source={t.icon} size={20} color={on ? tc.fg.navy[700] : tc.fg.neutral[600]} />
              <Text style={[styles.timeLabel, on && { color: tc.fg.navy[700] }]}>{t.label}</Text>
              <Text style={fs.small}>{t.range}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={fs.divider} />
      <View style={fs.row}>
        <View style={styles.flex}>
          <Text style={fs.h3}>Checked bag included</Text>
          <Text style={fs.small}>Hide fares that only include a cabin bag</Text>
        </View>
        <Toggle label="Checked bag included" value={f.bagIncluded} onChange={(bagIncluded) => setF({ ...f, bagIncluded })} />
      </View>
    </View>
  );
}

export function FlightFiltersScreen() {
  const tc = useColors();
  const styles = useStyles();
  const fs = useFlightStyles();
  const insets = useSafeAreaInsets();
  const state = useFlightStore();
  const [f, setF] = useState<FlightFilters>(state.filters);
  const queryClient = useQueryClient();
  const result = queryClient.getQueryData<SearchResult>(['flight-search', toSearch(state)]);
  const offers = useMemo(() => result?.offers ?? [], [result]);
  const count = applyFilters(offers, f).length;
  const close = () => (router.canGoBack() ? router.back() : router.replace('/flight-results'));

  return (
    <View style={fs.white}>
      <StatusBar style="dark" />
      <View style={[styles.head, { paddingTop: insets.top + 12 }]}>
        <Text style={fs.title}>Filters</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Close filters" onPress={close} style={styles.round}>
          <Icon source="close" size={22} color={tc.fg.neutral[900]} />
        </Pressable>
      </View>
      <ScrollView style={fs.scroll} contentContainerStyle={fs.content}>
        <FiltersPanel value={f} onChange={setF} offers={offers} />
      </ScrollView>
      <View style={[styles.bottom, { paddingBottom: Math.max(14, insets.bottom + 8) }]}>
        <SecondaryButton label="Reset" onPress={() => setF(NO_FILTERS)} style={styles.reset} />
        <PrimaryButton label={`Show ${count} flight${count === 1 ? '' : 's'}`} disabled={!count} onPress={() => { state.setFilters(f); close(); }} style={styles.flex} />
      </View>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: tc.bg.neutral[100] },
  round: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: tc.bg.neutral[50] },
  body: { gap: 14 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  flex: { flex: 1, minWidth: 0 },
  airline: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 1.5, borderColor: tc.bg.neutral[300], alignItems: 'center', justifyContent: 'center' },
  boxOn: { backgroundColor: tc.bg.navy[700], borderColor: tc.bg.navy[700] },
  times: { flexDirection: 'row', gap: 8 },
  time: { flex: 1, alignItems: 'center', gap: 4, paddingVertical: 12, borderRadius: 12, borderWidth: 1, borderColor: tc.bg.neutral[200] },
  timeOn: { borderWidth: 1.5, borderColor: tc.bg.navy[700], backgroundColor: tc.bg.navy[50] },
  timeLabel: { color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 12, lineHeight: 16 },
  bottom: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, paddingTop: 14, borderTopWidth: 1, borderTopColor: tc.bg.neutral[100], backgroundColor: tc.bg.neutral[0] },
  reset: { width: 110 },
}));
