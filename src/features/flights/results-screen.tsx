import { useMutation, useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { Chip, FlightHeader, Notice, OfferCard, PrimaryButton, SecondaryButton, TestModeNote, useFlightStyles } from '@/features/flights/components';
import { activeFilterCount, applyFilters, sortOffers } from '@/features/flights/filters';
import { FiltersPanel } from '@/features/flights/filters-screen';
import { flightsApi, type SearchResult } from '@/features/flights/flights-api';
import { dayLabel, money, shortMoney, travellersLabel } from '@/features/flights/format';
import { toSearch, useFlightStore, NO_FILTERS } from '@/store/flight-store';
import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';
import { makeStyles, useColors } from '@/theme/use-colors';

const SORTS = [
  { key: 'best', label: 'Best' },
  { key: 'cheapest', label: 'Cheapest' },
  { key: 'fastest', label: 'Fastest' },
] as const;

export function FlightResultsScreen() {
  const tc = useColors();
  const styles = useStyles();
  const fs = useFlightStyles();
  const state = useFlightStore();
  const search = useMemo(() => toSearch(state), [state.tripType, state.legs, state.passengers, state.cabin]); // eslint-disable-line react-hooks/exhaustive-deps
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['flight-search', search],
    queryFn: () => flightsApi.search(search!),
    enabled: Boolean(search),
    staleTime: 3 * 60_000,
  });
  const { data: config } = useQuery({ queryKey: ['flight-config'], queryFn: flightsApi.config, staleTime: 5 * 60_000 });
  const [tracked, setTracked] = useState('');
  const track = useMutation({
    mutationFn: () => flightsApi.trackPrices(search!),
    onSuccess: (res) => setTracked(res.already ? 'You are already tracking this trip.' : `Tracking. We'll tell you if it drops below ${money(res.alert.lastPrice)}.`),
    onError: (e) => setTracked(e instanceof Error ? e.message : 'Could not start tracking.'),
  });

  const offers = useMemo(() => sortOffers(applyFilters(data?.offers ?? [], state.filters), state.sort), [data, state.filters, state.sort]);
  const filtersOn = activeFilterCount(state.filters);
  // Tablets and computers show the filters beside the results.
  const wide = useWindowDimensions().width >= 960;
  const first = state.legs[0];
  const title = first.from && first.to ? `${first.from.city} ${state.tripType === 'round_trip' ? '⇄' : '→'} ${first.to.city}` : 'Flights';
  const dates = search ? search.slices.map((s) => dayLabel(s.date)).join(state.tripType === 'round_trip' ? ' – ' : ' · ') : '';

  function shiftDate(date: string) {
    state.setDates([{ leg: 0, date }]);
  }
  function choose(index: number) {
    state.chooseOffer(offers[index]);
    router.push('/flight-offer');
  }

  return (
    <View style={fs.screen}>
      <StatusBar style="dark" />
      <FlightHeader title={title} subtitle={`${dates} · ${travellersLabel(state.passengers, state.cabin)}`}
        right={<Pressable accessibilityRole="button" accessibilityLabel="Change search" onPress={() => router.back()} style={styles.round}>
          <Icon source="pencil-outline" size={20} color={tc.fg.navy[700]} /></Pressable>}>
        {data?.dates.length ? (
          <View style={styles.strip}>
            {data.dates.map((d) => {
              const on = d.date === search?.slices[0].date;
              return (
                <Pressable key={d.date} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => shiftDate(d.date)} style={[styles.stripItem, on && styles.stripOn]}>
                  <Text style={[styles.stripDay, on && { color: tc.fg.navy[700] }]}>{dayLabel(d.date).slice(0, 6)}</Text>
                  <Text style={[styles.stripPrice, { color: on ? tc.fg.navy[700] : d.lowest && data.lowest && d.lowest < data.lowest ? tc.fg.success[600] : tc.fg.neutral[900] }]}>
                    {d.lowest ? shortMoney(d.lowest) : '—'}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}
      </FlightHeader>

      {!search ? (
        <View style={fs.center}><Text style={fs.muted}>Your search is missing an airport or a date.</Text><SecondaryButton label="Change search" onPress={() => router.back()} /></View>
      ) : isLoading ? (
        <View style={fs.center}><ActivityIndicator size="large" color={tc.fg.navy[700]} /><Text style={fs.muted}>Finding the best fares…</Text></View>
      ) : error ? (
        <View style={fs.center}>
          <Icon source="alert-circle-outline" size={40} color={tc.fg.danger} />
          <Text style={[fs.body, styles.centerText]}>{error instanceof Error ? error.message : 'Search failed.'}</Text>
          <SecondaryButton label="Try again" icon="refresh" onPress={() => void refetch()} />
        </View>
      ) : data && data.count === 0 ? (
        <NoFlights data={data} />
      ) : (
        <ScrollView style={fs.scroll} contentContainerStyle={wide ? styles.wideContent : fs.content}>
          {wide ? (
            <View style={styles.sidebar}>
              <View style={fs.row}><Text style={[fs.title, styles.flex]}>Filters</Text>
                {filtersOn ? <Pressable accessibilityRole="button" onPress={() => state.setFilters(NO_FILTERS)}><Text style={fs.link}>Reset</Text></Pressable> : null}</View>
              <FiltersPanel value={state.filters} onChange={state.setFilters} offers={data?.offers ?? []} />
            </View>
          ) : null}
          <View style={wide ? styles.wideList : styles.list}>
          {data?.testMode ? <TestModeNote bookable={config?.bookable ?? true} /> : null}
          {data?.insight ? (
            <View style={styles.insight}>
              <Icon source={data.insight.level === 'high' ? 'trending-up' : 'trending-down'} size={22} color={tc.fg.navy[700]} />
              <View style={styles.flex}>
                <Text style={styles.insightTitle}>{data.insight.level === 'low' ? 'Prices are low right now' : data.insight.level === 'high' ? 'Prices are higher than usual' : 'Prices are typical'}</Text>
                <Text style={styles.insightText}>{data.insight.level === 'low' ? `About ${money(data.insight.difference)} below nearby dates.` : data.insight.level === 'high' ? `About ${money(data.insight.difference)} above nearby dates. Try another day.` : 'Close to what nearby dates cost.'}</Text>
              </View>
              <Pressable accessibilityRole="button" disabled={track.isPending || Boolean(tracked)} onPress={() => track.mutate()} style={styles.track}>
                <Icon source="bell-outline" size={16} color={tokens.color.neutral[0]} />
                <Text style={styles.trackText}>{tracked ? 'On' : 'Track'}</Text>
              </Pressable>
            </View>
          ) : null}
          {tracked ? <Text style={fs.small}>{tracked}</Text> : null}
          <View style={styles.sortRow}>
            {SORTS.map((s) => <Chip key={s.key} label={s.label} selected={state.sort === s.key} onPress={() => state.setSort(s.key)} />)}
            <View style={styles.flex} />
            {wide ? null : <Chip label={filtersOn ? `Filters (${filtersOn})` : 'Filters'} icon="tune-variant" selected={filtersOn > 0} onPress={() => router.push('/flight-filters')} />}
          </View>
          <Text style={fs.small}>{offers.length} of {data?.count} flights · prices are totals for {travellersLabel(state.passengers)}, taxes and fees included</Text>
          {offers.length === 0 ? (
            <View style={styles.empty}>
              <Text style={fs.body}>No flights match your filters.</Text>
              <SecondaryButton label="Clear filters" onPress={() => state.setFilters(NO_FILTERS)} />
            </View>
          ) : offers.map((offer, i) => <OfferCard key={offer.id} offer={offer} onPress={() => choose(i)} />)}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

/** Screen 16: nothing flies on this route and date — suggest other dates and nearby airports. */
function NoFlights({ data }: { data: SearchResult }) {
  const tc = useColors();
  const styles = useStyles();
  const fs = useFlightStyles();
  const setDates = useFlightStore((s) => s.setDates);
  const setRoute = useFlightStore((s) => s.setRoute);
  const legs = useFlightStore((s) => s.legs);
  const first = data.search.slices[0];
  async function switchAirports(from: string, to: string) {
    const [a, b] = await Promise.all([flightsApi.airports(from), flightsApi.airports(to)]);
    const fromAirport = a.airports.find((x) => x.code === from);
    const toAirport = b.airports.find((x) => x.code === to);
    if (fromAirport && toAirport) setRoute(fromAirport, toAirport, first.date);
  }
  return (
    <ScrollView style={fs.scroll} contentContainerStyle={fs.content}>
      <View style={styles.noneTop}>
        <View style={styles.noneIcon}><Icon source="airplane" size={48} color={tc.fg.navy[700]} /></View>
        <Text style={[fs.title, styles.centerText]}>No flights on this date</Text>
        <Text style={[fs.muted, styles.centerText]}>Airlines aren’t selling {legs[0].from?.city ?? first.from} → {legs[0].to?.city ?? first.to} for {dayLabel(first.date)}. Here are other ways to get there.</Text>
      </View>
      {data.nearby.filter((n) => n.kind === 'date').length ? <Text style={fs.label}>Nearby dates</Text> : null}
      <View style={styles.grid}>
        {data.nearby.filter((n) => n.kind === 'date').map((n) => (
          <Pressable key={n.date} accessibilityRole="button" onPress={() => setDates([{ leg: 0, date: n.date }])} style={styles.suggestion}>
            <Text style={fs.h3}>{dayLabel(n.date)}</Text>
            <Text style={fs.small}>{n.stops ? `${n.stops} stop` : 'Direct'} · from {money(n.lowest)}</Text>
          </Pressable>
        ))}
      </View>
      {data.nearby.filter((n) => n.kind === 'airport').length ? <Text style={fs.label}>Fly from or to a nearby airport</Text> : null}
      {data.nearby.filter((n) => n.kind === 'airport').map((n) => (
        <Pressable key={`${n.from}${n.to}`} accessibilityRole="button" onPress={() => void switchAirports(n.from, n.to)} style={[styles.airportRow, fs.row]}>
          <View style={styles.codeBox}><Text style={styles.codeText}>{n.from === first.from ? n.to : n.from}</Text></View>
          <View style={styles.flex}>
            <Text style={fs.h3}>{n.from} → {n.to}, {dayLabel(n.date)}</Text>
            <Text style={fs.small}>{n.stops ? `${n.stops} stop` : 'Direct'} · from {money(n.lowest)}{n.from !== first.from ? ' · add an Airgo ride to the airport' : ''}</Text>
          </View>
          <Icon source="chevron-right" size={20} color={tc.fg.neutral[600]} />
        </Pressable>
      ))}
      {!data.nearby.length ? <Notice icon="information-outline">Try different dates or a larger airport nearby.</Notice> : null}
      <PrimaryButton label="Change search" onPress={() => router.back()} />
    </ScrollView>
  );
}

const useStyles = makeStyles((tc) => ({
  list: { gap: 12 },
  wideContent: { width: '100%', maxWidth: 1200, alignSelf: 'center', flexDirection: 'row', alignItems: 'flex-start', gap: 24, padding: 24, paddingBottom: 40 },
  sidebar: { width: 320, backgroundColor: tc.bg.neutral[0], borderRadius: 18, padding: 20, gap: 14, borderWidth: 1, borderColor: tc.bg.neutral[100] },
  wideList: { flex: 1, minWidth: 0, gap: 12 },
  round: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: tc.bg.neutral[50] },
  strip: { width: '100%', maxWidth: tokens.contentWidth, alignSelf: 'center', flexDirection: 'row' },
  stripItem: { flex: 1, alignItems: 'center', paddingVertical: 6, borderBottomWidth: 3, borderBottomColor: 'transparent', gap: 2 },
  stripOn: { borderBottomColor: tc.bg.navy[700] },
  stripDay: { color: tc.fg.neutral[600], fontFamily: fontFamily.semibold, fontSize: 12, lineHeight: 16 },
  stripPrice: { fontFamily: fontFamily.extrabold, fontSize: 13, lineHeight: 18 },
  centerText: { textAlign: 'center' },
  insight: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16, backgroundColor: tc.bg.navy[50] },
  flex: { flex: 1, minWidth: 0 },
  insightTitle: { color: tc.fg.navy[900], fontFamily: fontFamily.bold, fontSize: 14, lineHeight: 20 },
  insightText: { color: tc.fg.navy[400], fontFamily: fontFamily.regular, fontSize: 12, lineHeight: 17 },
  track: { minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, borderRadius: 999, backgroundColor: tokens.color.navy[700] },
  trackText: { color: tokens.color.neutral[0], fontFamily: fontFamily.bold, fontSize: 13, lineHeight: 18 },
  sortRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  empty: { alignItems: 'center', gap: 12, padding: 24 },
  noneTop: { alignItems: 'center', gap: 10, paddingVertical: 16 },
  noneIcon: { width: 112, height: 112, borderRadius: 56, borderWidth: 2, borderStyle: 'dashed', borderColor: tc.bg.navy[200], backgroundColor: tc.bg.navy[50], alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  suggestion: { flexGrow: 1, flexBasis: '45%', padding: 14, borderRadius: 14, borderWidth: 1, borderColor: tc.bg.neutral[200], backgroundColor: tc.bg.neutral[0], gap: 4 },
  airportRow: { padding: 14, borderRadius: 14, borderWidth: 1, borderColor: tc.bg.neutral[200], backgroundColor: tc.bg.neutral[0] },
  codeBox: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: tc.bg.navy[50] },
  codeText: { color: tc.fg.navy[700], fontFamily: fontFamily.extrabold, fontSize: 12 },
}));
