import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, TextInput, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Chip } from '@/features/flights/components';
import { flightsApi, type Airport } from '@/features/flights/flights-api';
import { useFlightStore } from '@/store/flight-store';
import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';
import { makeStyles, useColors } from '@/theme/use-colors';

const POPULAR = ['Lagos', 'Abuja', 'Port Harcourt', 'Kano', 'Enugu', 'Owerri', 'Uyo', 'Accra', 'London', 'Dubai'];

export function AirportSearchScreen() {
  const tc = useColors();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const target = useFlightStore((state) => state.target);
  const legs = useFlightStore((state) => state.legs);
  const setAirport = useFlightStore((state) => state.setAirport);
  const [text, setText] = useState('');
  const [query, setQuery] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => setQuery(text.trim()), 200);
    return () => clearTimeout(timer);
  }, [text]);
  const { data, isFetching, error } = useQuery({ queryKey: ['flight-airports', query], queryFn: () => flightsApi.airports(query), staleTime: 60 * 60_000 });
  const field = target?.field ?? 'to';
  const leg = target?.leg ?? 0;
  const other = field === 'from' ? legs[leg]?.to : legs[leg]?.from;

  function choose(airport: Airport) {
    setAirport(leg, field, airport);
    if (router.canGoBack()) router.back(); else router.replace('/');
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 12 }]}>
      <StatusBar style="dark" />
      <View style={styles.top}>
        <View style={styles.row}>
          <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={styles.round}>
            <Icon source="arrow-left" size={22} color={tc.fg.neutral[900]} />
          </Pressable>
          <Text style={styles.title}>{field === 'from' ? 'Flying from' : 'Flying to'}</Text>
        </View>
        <View style={styles.inputWrap}>
          <Icon source="magnify" size={20} color={tc.fg.navy[700]} />
          <TextInput autoFocus value={text} onChangeText={setText} placeholder="City or airport" placeholderTextColor={tc.fg.neutral[600]}
            accessibilityLabel="City or airport" autoCorrect={false} autoCapitalize="words" returnKeyType="search" style={styles.input} />
          {text ? <Pressable accessibilityRole="button" accessibilityLabel="Clear" hitSlop={8} onPress={() => setText('')} style={styles.clear}>
            <Icon source="close" size={16} color={tc.fg.neutral[600]} />
          </Pressable> : null}
        </View>
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.list} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>{query ? 'Matching airports' : 'Popular airports'}</Text>
        {isFetching && !data ? <ActivityIndicator color={tc.fg.navy[700]} /> : null}
        {error ? <Text style={styles.error}>Could not load airports. Check your connection.</Text> : null}
        {data?.airports.length === 0 ? <Text style={styles.muted}>No airport matches “{query}”. Try the city name or the 3-letter code.</Text> : null}
        {data?.airports.map((airport) => {
          const same = other?.code === airport.code;
          return (
            <Pressable key={airport.code} accessibilityRole="button" disabled={same} onPress={() => choose(airport)}
              style={({ pressed }) => [styles.item, pressed && styles.pressed, same && styles.disabled]}>
              <View style={styles.itemIcon}><Icon source="airplane" size={20} color={tc.fg.navy[700]} /></View>
              <View style={styles.itemCopy}>
                <Text style={styles.city}>{airport.city}, {airport.countryName}</Text>
                <Text numberOfLines={1} style={styles.muted}>{same ? `Already your ${field === 'from' ? 'destination' : 'departure'}` : airport.name}</Text>
              </View>
              <View style={styles.code}><Text style={styles.codeText}>{airport.code}</Text></View>
            </Pressable>
          );
        })}
        {!query ? (
          <>
            <Text style={[styles.label, styles.spaced]}>Quick picks</Text>
            <View style={styles.chips}>{POPULAR.map((city) => <Chip key={city} label={city} onPress={() => setText(city)} />)}</View>
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, backgroundColor: tc.bg.neutral[0] },
  top: { width: '100%', maxWidth: tokens.contentWidth, alignSelf: 'center', paddingHorizontal: 16, gap: 14, paddingBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  round: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: tc.bg.neutral[50] },
  title: { color: tc.fg.neutral[900], fontFamily: fontFamily.bold, fontSize: 18, lineHeight: 24 },
  inputWrap: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, borderWidth: 2, borderColor: tc.bg.navy[700], borderRadius: 14 },
  input: { flex: 1, color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 16, paddingVertical: 10 },
  clear: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: tc.bg.neutral[100] },
  scroll: { flex: 1 },
  list: { width: '100%', maxWidth: tokens.contentWidth, alignSelf: 'center', padding: 16, gap: 4 },
  label: { color: tc.fg.neutral[600], fontFamily: fontFamily.bold, fontSize: 12, lineHeight: 16, letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: 6 },
  spaced: { marginTop: 18 },
  item: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 8, borderRadius: 12 },
  itemIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: tc.bg.navy[50] },
  itemCopy: { flex: 1, minWidth: 0 },
  city: { color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 15, lineHeight: 20 },
  muted: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 18 },
  error: { color: tc.fg.danger, fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  code: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, backgroundColor: tc.bg.navy[50] },
  codeText: { color: tc.fg.navy[700], fontFamily: fontFamily.extrabold, fontSize: 13, lineHeight: 18 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pressed: { backgroundColor: tc.bg.neutral[50] },
  disabled: { opacity: 0.45 },
}));
