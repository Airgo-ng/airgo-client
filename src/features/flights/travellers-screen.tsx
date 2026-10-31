import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Chip, PrimaryButton, Stepper } from '@/features/flights/components';
import { flightsApi, type Cabin, type Passengers } from '@/features/flights/flights-api';
import { cabinLabel, travellerCount } from '@/features/flights/format';
import { useFlightStore } from '@/store/flight-store';
import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';
import { makeStyles, useColors } from '@/theme/use-colors';

const CABINS: Cabin[] = ['economy', 'premium_economy', 'business', 'first'];

export function FlightTravellersScreen() {
  const tc = useColors();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const saved = useFlightStore((s) => s.passengers);
  const savedCabin = useFlightStore((s) => s.cabin);
  const setPassengers = useFlightStore((s) => s.setPassengers);
  const [p, setP] = useState<Passengers>(saved);
  const [cabin, setCabin] = useState<Cabin>(savedCabin);
  const { data: config } = useQuery({ queryKey: ['flight-config'], queryFn: flightsApi.config, staleTime: 5 * 60_000 });
  const max = config?.maxPassengers ?? 9;
  const total = travellerCount(p);
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const rows: { key: keyof Passengers; title: string; hint: string; min: number; max: number }[] = [
    { key: 'adults', title: 'Adults', hint: 'Age 12+', min: 1, max: max - p.children - p.infants },
    { key: 'children', title: 'Children', hint: 'Age 2–11', min: 0, max: max - p.adults - p.infants },
    { key: 'infants', title: 'Infants', hint: 'Under 2, on an adult’s lap', min: 0, max: Math.min(p.adults, max - p.adults - p.children) },
  ];

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <Pressable accessibilityRole="button" accessibilityLabel="Close" style={styles.scrim} onPress={close} />
      <View style={[styles.sheet, { paddingBottom: Math.max(20, insets.bottom + 12) }]}>
        <View style={styles.handle} />
        <View style={styles.head}>
          <Text style={styles.title}>Travellers & cabin</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={close} style={styles.round}>
            <Icon source="close" size={22} color={tc.fg.neutral[900]} />
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={styles.body}>
          {rows.map((row) => (
            <View key={row.key} style={styles.row}>
              <View style={styles.flex}>
                <Text style={styles.rowTitle}>{row.title}</Text>
                <Text style={styles.hint}>{row.hint}</Text>
              </View>
              <Stepper label={row.title.toLowerCase()} value={p[row.key]} min={row.min} max={Math.max(row.min, row.max)}
                onChange={(value) => setP((current) => {
                  const next = { ...current, [row.key]: value };
                  if (next.infants > next.adults) next.infants = next.adults;
                  return next;
                })} />
            </View>
          ))}
          <Text style={styles.section}>Cabin class</Text>
          <View style={styles.chips}>{CABINS.map((c) => <Chip key={c} label={cabinLabel[c]} selected={c === cabin} onPress={() => setCabin(c)} />)}</View>
          <View style={styles.note}>
            <Icon source="information-outline" size={18} color={tc.fg.navy[700]} />
            <Text style={styles.noteText}>Each infant sits on an adult’s lap. Up to {max} travellers per booking.</Text>
          </View>
        </ScrollView>
        <PrimaryButton label={`Done · ${total} traveller${total === 1 ? '' : 's'}, ${cabinLabel[cabin]}`} onPress={() => { setPassengers(p, cabin); close(); }} />
      </View>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(1,1,90,0.55)' },
  scrim: { flex: 1 },
  sheet: { width: '100%', maxWidth: tokens.contentWidth, alignSelf: 'center', maxHeight: '90%', backgroundColor: tc.bg.neutral[0], borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingTop: 10, gap: 12 },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: tc.bg.neutral[200], alignSelf: 'center' },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { color: tc.fg.neutral[900], fontFamily: fontFamily.bold, fontSize: 20, lineHeight: 28 },
  round: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: tc.bg.neutral[50] },
  body: { gap: 4, paddingBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: tc.bg.neutral[100] },
  flex: { flex: 1 },
  rowTitle: { color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 16, lineHeight: 22 },
  hint: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 18 },
  section: { color: tc.fg.neutral[900], fontFamily: fontFamily.bold, fontSize: 16, lineHeight: 22, marginTop: 14, marginBottom: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  note: { flexDirection: 'row', gap: 10, padding: 12, borderRadius: 14, backgroundColor: tc.bg.neutral[50], marginTop: 14 },
  noteText: { flex: 1, color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 19 },
}));
