import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, useWindowDimensions, View, type StyleProp, type ViewStyle } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActiveTripBanner } from '@/features/active/active-trip-banner';
import { Chip, PrimaryButton, TestModeNote } from '@/features/flights/components';
import { flightsApi, type Airport } from '@/features/flights/flights-api';
import { addDays, dayLabel, todayLagos, travellersLabel } from '@/features/flights/format';
import { AppHeader } from '@/features/home/components/app-header';
import { BottomNavigation } from '@/features/home/components/bottom-navigation';
import { ServiceSwitcher } from '@/features/home/components/service-switcher';
import { toSearch, useFlightStore, type TripType } from '@/store/flight-store';
import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';
import { makeStyles, useColors } from '@/theme/use-colors';

const TRIP_TYPES: { key: TripType; label: string }[] = [
  { key: 'one_way', label: 'One way' },
  { key: 'round_trip', label: 'Round trip' },
  { key: 'multi_city', label: 'Multi-city' },
];

const ap = (code: string, city: string, name: string, country = 'NG', countryName = 'Nigeria'): Airport => ({ code, city, name, country, countryName });
const LAGOS = ap('LOS', 'Lagos', 'Murtala Muhammed International Airport');
const POPULAR: { to: Airport; tag: 'Domestic' | 'International'; time: string }[] = [
  { to: ap('ABV', 'Abuja', 'Nnamdi Azikiwe International Airport'), tag: 'Domestic', time: '1h 10m' },
  { to: ap('PHC', 'Port Harcourt', 'Port Harcourt International Airport'), tag: 'Domestic', time: '1h 05m' },
  { to: ap('ACC', 'Accra', 'Kotoka International Airport', 'GH', 'Ghana'), tag: 'International', time: '1h 15m' },
  { to: ap('LHR', 'London', 'Heathrow Airport', 'GB', 'United Kingdom'), tag: 'International', time: '6h 30m' },
  { to: ap('KAN', 'Kano', 'Mallam Aminu Kano International Airport'), tag: 'Domestic', time: '1h 35m' },
  { to: ap('QUO', 'Uyo', 'Victor Attah International Airport'), tag: 'Domestic', time: '1h 15m' },
  { to: ap('DXB', 'Dubai', 'Dubai International Airport', 'AE', 'United Arab Emirates'), tag: 'International', time: '7h 50m' },
  { to: ap('JNB', 'Johannesburg', 'O. R. Tambo International Airport', 'ZA', 'South Africa'), tag: 'International', time: '6h 00m' },
];

/** Shown under the search on wide screens (computers and tablets). */
const PROMISES = [
  { icon: 'tag-outline', title: 'The price you see is the price you pay', text: 'Taxes and Airgo\u2019s fee are in every fare. Bag fees show before you choose.' },
  { icon: 'bank-outline', title: 'Pay the way you already pay', text: 'Bank transfer, card or USSD, secured by Paystack.' },
  { icon: 'car', title: 'Door to gate with Airgo', text: 'Get a reminder to book an Airgo ride to the airport, and find a stay where you land.' },
];

export function FlightsHomeScreen() {
  const tc = useColors();
  const styles = useStyles();
  const store = useFlightStore();
  const { tripType, legs, passengers, cabin, recent } = store;
  const [error, setError] = useState('');
  const { data: config } = useQuery({ queryKey: ['flight-config'], queryFn: flightsApi.config, staleTime: 5 * 60_000 });
  const today = todayLagos();
  // Computers and large tablets: the search runs across the page and the routes spread into a grid.
  const wide = useWindowDimensions().width >= 1024;

  // Dates saved from an earlier visit that have passed are cleared.
  useEffect(() => {
    const stale = legs.map((leg, i) => ({ leg: i, date: leg.date })).filter((l) => l.date && l.date < today);
    if (stale.length) store.setDates(stale.map((l) => ({ leg: l.leg, date: '' })));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const shown = tripType === 'multi_city' ? legs : legs.slice(0, 1);

  function pickAirport(leg: number, field: 'from' | 'to') {
    store.setTarget({ leg, field });
    router.push('/flight-airport');
  }
  function pickDate(leg: number) {
    store.setDateLeg(leg);
    router.push('/flight-dates');
  }
  function search() {
    const ready = toSearch(useFlightStore.getState());
    if (!ready) {
      const missing = shown.find((leg) => !leg.from) ? 'where you are flying from' : shown.find((leg) => !leg.to) ? 'where you are going'
        : 'your travel dates';
      setError(`Choose ${missing}.`);
      return;
    }
    if (ready.slices.some((s) => s.from === s.to)) { setError('Leaving from and going to must be different.'); return; }
    setError('');
    store.remember();
    router.push('/flight-results');
  }
  function popular(to: Airport) {
    const date = legs[0].date && legs[0].date >= today ? legs[0].date : addDays(today, 14);
    store.setRoute(legs[0].from?.code === to.code ? LAGOS : legs[0].from ?? LAGOS, to, date);
    if (tripType === 'round_trip' && !legs[1]?.date) store.setDates([{ leg: 1, date: addDays(date, 3) }]);
    setError('');
  }

  return (
    <SafeAreaView edges={['left', 'right']} style={styles.screen}>
      <StatusBar style="light" />
      <AppHeader subtitle="Flights across Nigeria and the world, priced in naira" />
      <ServiceSwitcher />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={[styles.content, wide && styles.wideContent]}>
          <ActiveTripBanner />
          {config && !config.enabled ? (
            <View style={styles.paused}><Icon source="alert-circle-outline" size={20} color={tc.fg.amber[800]} />
              <Text style={styles.pausedText}>Flight booking is paused for a short while. You can still look at fares.</Text></View>
          ) : null}
          {wide ? (
            <View style={[styles.card, styles.wideCard]}>
              <View style={styles.wideTop}>
                <View style={[styles.tabs, styles.wideTabs]} accessibilityRole="tablist">
                  {TRIP_TYPES.map((type) => {
                    const on = type.key === tripType;
                    return (
                      <Pressable key={type.key} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => store.setTripType(type.key)}
                        style={[styles.tab, styles.wideTab, on && styles.tabOn]}>
                        <Text style={[styles.tabText, on && styles.tabTextOn]}>{type.label}</Text>
                      </Pressable>
                    );
                  })}
                </View>
                <View style={styles.trust}>
                  <Icon source="shield-check-outline" size={14} color={tc.fg.success[600]} />
                  <Text style={styles.trustText}>Prices include taxes and Airgo’s fee. No hidden charges.</Text>
                </View>
              </View>
              {shown.map((leg, index) => (
                <View key={index} style={styles.wideRow}>
                  {tripType === 'multi_city' ? <Text style={styles.wideLegNo}>{index + 1}</Text> : null}
                  <View style={styles.wideAirports}>
                    <Field style={styles.flex} icon="airplane-takeoff" label="From" value={leg.from ? `${leg.from.city} (${leg.from.code})` : 'Leaving from'} empty={!leg.from} onPress={() => pickAirport(index, 'from')} />
                    <Pressable accessibilityRole="button" accessibilityLabel="Swap from and to" onPress={() => store.swap(index)} style={styles.wideSwap}>
                      <Icon source="swap-horizontal" size={20} color={tc.fg.navy[700]} />
                    </Pressable>
                    <Field style={styles.flex} icon="airplane-landing" label="To" value={leg.to ? `${leg.to.city} (${leg.to.code})` : 'Going to'} empty={!leg.to} onPress={() => pickAirport(index, 'to')} />
                  </View>
                  <Field style={styles.wideDate} icon="calendar-blank-outline" label="Depart" value={leg.date ? dayLabel(leg.date) : 'Add date'} empty={!leg.date} onPress={() => pickDate(index)} />
                  {tripType === 'round_trip' ? (
                    <Field style={styles.wideDate} icon="calendar-blank-outline" label="Return" value={legs[1]?.date ? dayLabel(legs[1].date) : 'Add date'} empty={!legs[1]?.date} onPress={() => pickDate(1)} />
                  ) : null}
                  {tripType === 'multi_city' ? (
                    legs.length > 2 ? (
                      <Pressable accessibilityRole="button" accessibilityLabel={`Remove flight ${index + 1}`} onPress={() => store.removeLeg(index)} style={styles.wideRemove}>
                        <Icon source="close" size={20} color={tc.fg.neutral[600]} />
                      </Pressable>
                    ) : <View style={styles.wideRemove} />
                  ) : (
                    <>
                      <Field style={styles.wideTravellers} icon="account-outline" label="Travellers & cabin" value={travellersLabel(passengers, cabin)} onPress={() => router.push('/flight-travellers')} />
                      <PrimaryButton label="Search" icon="magnify" onPress={search} style={styles.wideSearch} />
                    </>
                  )}
                </View>
              ))}
              {tripType === 'multi_city' ? (
                <View style={styles.wideRow}>
                  {legs.length < 4 ? (
                    <Pressable accessibilityRole="button" onPress={store.addLeg} style={[styles.addLeg, styles.flex]}>
                      <Icon source="plus" size={18} color={tc.fg.navy[700]} /><Text style={styles.link}>Add another flight</Text>
                    </Pressable>
                  ) : <View style={styles.flex} />}
                  <Field style={styles.wideTravellers} icon="account-outline" label="Travellers & cabin" value={travellersLabel(passengers, cabin)} onPress={() => router.push('/flight-travellers')} />
                  <PrimaryButton label="Search" icon="magnify" onPress={search} style={styles.wideSearch} />
                </View>
              ) : null}
              {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
            </View>
          ) : (
          <View style={styles.card}>
            <View style={styles.tabs} accessibilityRole="tablist">
              {TRIP_TYPES.map((type) => {
                const on = type.key === tripType;
                return (
                  <Pressable key={type.key} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => store.setTripType(type.key)}
                    style={[styles.tab, on && styles.tabOn]}>
                    <Text style={[styles.tabText, on && styles.tabTextOn]}>{type.label}</Text>
                  </Pressable>
                );
              })}
            </View>

            {shown.map((leg, index) => (
              <View key={index} style={styles.leg}>
                {tripType === 'multi_city' ? (
                  <View style={styles.legHead}>
                    <Text style={styles.legTitle}>Flight {index + 1}</Text>
                    {legs.length > 2 ? <Pressable accessibilityRole="button" hitSlop={8} onPress={() => store.removeLeg(index)}><Text style={styles.link}>Remove</Text></Pressable> : null}
                  </View>
                ) : null}
                <View>
                  <Field icon="airplane-takeoff" label="From" value={leg.from ? `${leg.from.city} (${leg.from.code})` : 'Leaving from'} empty={!leg.from} onPress={() => pickAirport(index, 'from')} />
                  <View style={styles.gap} />
                  <Field icon="airplane-landing" label="To" value={leg.to ? `${leg.to.city} (${leg.to.code})` : 'Going to'} empty={!leg.to} onPress={() => pickAirport(index, 'to')} />
                  <Pressable accessibilityRole="button" accessibilityLabel="Swap from and to" onPress={() => store.swap(index)} style={styles.swap}>
                    <Icon source="swap-vertical" size={22} color={tc.fg.navy[700]} />
                  </Pressable>
                </View>
                <View style={styles.dates}>
                  <View style={styles.flex}><Field icon="calendar-blank-outline" label="Depart" value={leg.date ? dayLabel(leg.date) : 'Add date'} empty={!leg.date} onPress={() => pickDate(index)} /></View>
                  {tripType === 'round_trip' ? (
                    <View style={styles.flex}><Field icon="calendar-blank-outline" label="Return" value={legs[1]?.date ? dayLabel(legs[1].date) : 'Add date'} empty={!legs[1]?.date} onPress={() => pickDate(1)} /></View>
                  ) : null}
                </View>
              </View>
            ))}
            {tripType === 'multi_city' && legs.length < 4 ? (
              <Pressable accessibilityRole="button" onPress={store.addLeg} style={styles.addLeg}>
                <Icon source="plus" size={18} color={tc.fg.navy[700]} /><Text style={styles.link}>Add another flight</Text>
              </Pressable>
            ) : null}
            <Field icon="account-outline" label="Travellers & cabin" value={travellersLabel(passengers, cabin)} onPress={() => router.push('/flight-travellers')} chevron />
            {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
            <PrimaryButton label="Search flights" icon="magnify" onPress={search} />
            <View style={styles.trust}>
              <Icon source="shield-check-outline" size={14} color={tc.fg.success[600]} />
              <Text style={styles.trustText}>Prices include taxes and Airgo’s fee. No hidden charges.</Text>
            </View>
          </View>
          )}

          {config?.testMode ? <TestModeNote bookable={config.bookable} /> : null}

          {recent.length ? (
            <View style={styles.block}>
              <Text style={styles.blockLabel}>Recent searches</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
                {recent.map((r, i) => (
                  <Chip key={i} icon="clock-outline" onPress={() => { store.applyRecent(i); setError(''); }}
                    label={`${r.legs[0].from?.code ?? '?'} → ${r.legs[0].to?.code ?? '?'}${r.legs[0].date ? ` · ${dayLabel(r.legs[0].date).slice(4)}` : ''}`} />
                ))}
              </ScrollView>
            </View>
          ) : null}

          <View style={styles.block}>
            <Text style={styles.blockTitle}>Popular from {legs[0].from?.city ?? 'Lagos'}</Text>
            <View style={styles.grid}>
              {POPULAR.filter((p) => p.to.code !== legs[0].from?.code).slice(0, wide ? 8 : 4).map((p) => (
                <Pressable key={p.to.code} accessibilityRole="button" onPress={() => popular(p.to)} style={({ pressed }) => [styles.route, wide && styles.wideRoute, pressed && styles.pressed]}>
                  <View style={styles.routeTop}>
                    <View style={[styles.routeTag, p.tag === 'International' && styles.routeTagIntl]}>
                      <Text style={[styles.routeTagText, p.tag === 'International' && styles.routeTagTextIntl]}>{p.tag}</Text>
                    </View>
                    <Text style={styles.small}>{p.time}</Text>
                  </View>
                  <Text style={styles.routeCity}>{p.to.city}</Text>
                  <Text style={styles.small}>{p.to.code} · {p.to.countryName}</Text>
                </Pressable>
              ))}
            </View>
          </View>
          {wide ? (
            <View style={styles.promises}>
              {PROMISES.map((p, i) => (
                <View key={p.title} style={[styles.promise, i === 2 && styles.promiseNavy]}>
                  <View style={[styles.promiseIcon, i === 2 && styles.promiseIconNavy]}><Icon source={p.icon} size={22} color={i === 2 ? tokens.color.amber[400] : tc.fg.navy[700]} /></View>
                  <Text style={[styles.promiseTitle, i === 2 && { color: tokens.color.neutral[0] }]}>{p.title}</Text>
                  <Text style={[styles.small, i === 2 && { color: tokens.color.navy[100] }]}>{p.text}</Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>
      </ScrollView>
      <BottomNavigation />
    </SafeAreaView>
  );
}

function Field({ icon, label, value, onPress, empty, chevron, style }: { icon: string; label: string; value: string; onPress: () => void; empty?: boolean; chevron?: boolean; style?: StyleProp<ViewStyle> }) {
  const tc = useColors();
  const styles = useStyles();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${label}: ${value}`} onPress={onPress} style={({ pressed }) => [styles.field, style, pressed && styles.pressed]}>
      <Icon source={icon} size={20} color={tc.fg.navy[700]} />
      <View style={styles.fieldCopy}>
        <Text style={styles.fieldLabel}>{label}</Text>
        <Text numberOfLines={1} style={[styles.fieldValue, empty && styles.fieldEmpty]}>{value}</Text>
      </View>
      {chevron ? <Icon source="chevron-right" size={20} color={tc.fg.neutral[600]} /> : null}
    </Pressable>
  );
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, backgroundColor: tc.bg.neutral[50] },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 24 },
  content: { width: '100%', maxWidth: tokens.contentWidth, alignSelf: 'center', paddingHorizontal: 16, paddingTop: 8, gap: 16 },
  paused: { flexDirection: 'row', gap: 10, padding: 12, borderRadius: 14, backgroundColor: tc.bg.amber[50] },
  pausedText: { flex: 1, color: tc.fg.amber[800], fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 19 },
  card: { backgroundColor: tc.bg.neutral[0], borderRadius: tokens.radius.large, padding: 16, gap: 10, shadowColor: tokens.color.navy[900], shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.08, shadowRadius: 20, elevation: 3 },
  tabs: { flexDirection: 'row', backgroundColor: tc.bg.neutral[100], borderRadius: 12, padding: 4 },
  tab: { flex: 1, minHeight: 40, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  tabOn: { backgroundColor: tc.bg.neutral[0], shadowColor: tokens.color.navy[900], shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.12, shadowRadius: 3, elevation: 1 },
  tabText: { color: tc.fg.neutral[600], fontFamily: fontFamily.medium, fontSize: 13, lineHeight: 18 },
  tabTextOn: { color: tc.fg.navy[700], fontFamily: fontFamily.semibold },
  leg: { gap: 8 },
  legHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 4 },
  legTitle: { color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 14, lineHeight: 20 },
  gap: { height: 8 },
  field: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 10, borderWidth: 1, borderColor: tc.bg.neutral[200], borderRadius: 12, backgroundColor: tc.bg.neutral[0] },
  fieldCopy: { flex: 1, minWidth: 0, gap: 2 },
  fieldLabel: { color: tc.fg.neutral[600], fontFamily: fontFamily.semibold, fontSize: 11, lineHeight: 14, letterSpacing: 0.6, textTransform: 'uppercase' },
  fieldValue: { color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 16, lineHeight: 22 },
  fieldEmpty: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular },
  swap: { position: 'absolute', right: 14, top: 40, width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: tc.bg.neutral[200], backgroundColor: tc.bg.neutral[0], alignItems: 'center', justifyContent: 'center' },
  dates: { flexDirection: 'row', gap: 8 },
  flex: { flex: 1, minWidth: 0 },
  addLeg: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6 },
  link: { color: tc.fg.navy[700], fontFamily: fontFamily.semibold, fontSize: 14, lineHeight: 20 },
  error: { color: tc.fg.danger, fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  trust: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  trustText: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 12, lineHeight: 16 },
  block: { gap: 10 },
  blockLabel: { color: tc.fg.neutral[600], fontFamily: fontFamily.semibold, fontSize: 13, lineHeight: 18 },
  blockTitle: { color: tc.fg.neutral[900], fontFamily: fontFamily.bold, fontSize: 18, lineHeight: 24 },
  chips: { gap: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  route: { flexBasis: '47%', flexGrow: 1, backgroundColor: tc.bg.neutral[0], borderRadius: 16, padding: 14, gap: 6, shadowColor: tokens.color.navy[900], shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06, shadowRadius: 12, elevation: 2 },
  routeTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  routeTag: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, backgroundColor: tc.bg.navy[50] },
  routeTagIntl: { backgroundColor: tc.bg.amber[50] },
  routeTagText: { color: tc.fg.navy[700], fontFamily: fontFamily.bold, fontSize: 11, lineHeight: 14 },
  routeTagTextIntl: { color: tc.fg.amber[800] },
  routeCity: { color: tc.fg.neutral[900], fontFamily: fontFamily.bold, fontSize: 16, lineHeight: 22, marginTop: 4 },
  small: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 12, lineHeight: 16 },
  pressed: { opacity: 0.75 },
  wideContent: { maxWidth: 1264, paddingHorizontal: 32, paddingTop: 28, gap: 24 },
  wideCard: { padding: 20, gap: 14 },
  wideTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16 },
  wideTabs: { width: 420 },
  wideTab: { minHeight: 38 },
  wideRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  wideLegNo: { width: 26, height: 26, borderRadius: 13, textAlign: 'center', lineHeight: 26, overflow: 'hidden', backgroundColor: tc.bg.navy[50], color: tc.fg.navy[700], fontFamily: fontFamily.bold, fontSize: 13 },
  wideAirports: { flex: 2.2, minWidth: 0, flexDirection: 'row', alignItems: 'center' },
  wideSwap: { width: 40, height: 40, borderRadius: 20, marginHorizontal: -12, zIndex: 1, borderWidth: 1, borderColor: tc.bg.neutral[200], backgroundColor: tc.bg.neutral[0], alignItems: 'center', justifyContent: 'center' },
  wideDate: { flex: 1, minWidth: 0 },
  wideTravellers: { flex: 1.2, minWidth: 0 },
  wideSearch: { width: 150, minHeight: 60 },
  wideRemove: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  wideRoute: { flexBasis: '22%' },
  promises: { flexDirection: 'row', gap: 16 },
  promise: { flex: 1, padding: 20, gap: 8, borderRadius: 18, backgroundColor: tc.bg.neutral[0], borderWidth: 1, borderColor: tc.bg.neutral[100] },
  promiseNavy: { backgroundColor: tokens.color.navy[700], borderColor: tokens.color.navy[700] },
  promiseIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: tc.bg.navy[50] },
  promiseIconNavy: { backgroundColor: 'rgba(255,255,255,0.12)' },
  promiseTitle: { color: tc.fg.neutral[900], fontFamily: fontFamily.bold, fontSize: 16, lineHeight: 22 },
}));
