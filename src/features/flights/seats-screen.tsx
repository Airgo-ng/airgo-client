import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, View } from 'react-native';
import { Text } from 'react-native-paper';

import { BottomBar, FlightHeader, SecondaryButton, StepBar, useFlightStyles } from '@/features/flights/components';
import { flightsApi, type SeatChoice, type SeatMap } from '@/features/flights/flights-api';
import { money, travellerLabels } from '@/features/flights/format';
import { useFlightStore } from '@/store/flight-store';
import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';
import { makeStyles, useColors } from '@/theme/use-colors';

const CELL = 34;

export function FlightSeatsScreen() {
  const tc = useColors();
  const styles = useStyles();
  const fs = useFlightStyles();
  const offer = useFlightStore((s) => s.offer);
  const fareKey = useFlightStore((s) => s.fareKey);
  const saved = useFlightStore((s) => s.seats);
  const travellers = useFlightStore((s) => s.travellers);
  const setSeats = useFlightStore((s) => s.setSeats);
  const [seats, setLocal] = useState<SeatChoice[]>(saved);
  const [mapIndex, setMapIndex] = useState(0);
  const [person, setPerson] = useState(0);
  const extras = useQuery({ queryKey: ['flight-extras', offer?.id, fareKey], queryFn: () => flightsApi.extras(offer!.id, fareKey), enabled: Boolean(offer) });

  if (!offer) return <View style={fs.screen}><FlightHeader title="Seats" /><View style={fs.center}><SecondaryButton label="Search flights" onPress={() => router.replace('/')} /></View></View>;
  const seated = travellerLabels(offer.passengers).filter((l) => !l.startsWith('Infant'));
  const names = seated.map((label, i) => travellers[i] ? `${travellers[i].givenName} ${travellers[i].familyName}` : label);
  const maps = extras.data?.seatMaps ?? [];
  const map: SeatMap | undefined = maps[mapIndex];
  const mine = (m: SeatMap) => seats.filter((s) => s.sliceIndex === m.sliceIndex && s.segmentIndex === m.segmentIndex);
  const total = seats.reduce((sum, s) => sum + (s.price ?? 0), 0);
  const current = map ? mine(map).find((s) => s.passengerIndex === person) : undefined;
  const fare = offer.fares.find((f) => f.key === fareKey) ?? offer.fares[0];

  function pick(seatId: string, price: number) {
    if (!map) return;
    const others = seats.filter((s) => !(s.sliceIndex === map.sliceIndex && s.segmentIndex === map.segmentIndex && (s.passengerIndex === person || s.seatId === seatId)));
    setLocal([...others, { sliceIndex: map.sliceIndex, segmentIndex: map.segmentIndex, passengerIndex: person, seatId, price }]);
    if (person < seated.length - 1) setPerson(person + 1);
  }
  function next(skip?: boolean) {
    setSeats(skip ? [] : seats);
    router.push('/flight-extras');
  }

  const cell = map && map.columns.length > 7 ? 24 : CELL;
  const seatInfo = current && map ? map.rows.flatMap((r) => r.seats).find((s) => s?.id === current.seatId) : undefined;

  return (
    <View style={fs.screen}>
      <StatusBar style="dark" />
      <FlightHeader title="Choose your seat" subtitle={`Step 2 of 3 · ${map?.aircraft ?? offer.slices[0].segments[0].aircraft}`}>
        <StepBar step={2} />
        {maps.length > 1 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
            {maps.map((m, i) => (
              <Pressable key={i} accessibilityRole="tab" accessibilityState={{ selected: i === mapIndex }} onPress={() => { setMapIndex(i); setPerson(0); }} style={[styles.tab, i === mapIndex && styles.tabOn]}>
                <Text style={[styles.tabText, i === mapIndex && styles.tabTextOn]}>{m.from} → {m.to}</Text>
              </Pressable>
            ))}
          </ScrollView>
        ) : null}
      </FlightHeader>
      {extras.isLoading ? <View style={fs.center}><ActivityIndicator color={tc.fg.navy[700]} /></View> : extras.error || !map ? (
        <View style={fs.center}><Text style={fs.muted}>Seat maps aren’t available for this flight. You’ll get a seat at check-in.</Text>
          <SecondaryButton label="Continue without a seat" onPress={() => next(true)} /></View>
      ) : (
        <ScrollView style={fs.scroll} contentContainerStyle={fs.content}>
          {seated.length > 1 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.people}>
              {seated.map((_, i) => {
                const s = mine(map).find((x) => x.passengerIndex === i);
                return (
                  <Pressable key={i} accessibilityRole="tab" accessibilityState={{ selected: i === person }} onPress={() => setPerson(i)} style={[styles.personTab, i === person && styles.personOn]}>
                    <Text numberOfLines={1} style={[styles.personName, i === person && { color: tc.fg.navy[700] }]}>{names[i]}</Text>
                    <Text style={fs.small}>{s ? `Seat ${s.seatId}` : 'No seat yet'}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          ) : null}
          <View style={styles.legend}>
            <Legend color={tc.bg.neutral[0]} border={tc.bg.navy[200]} label={fare.conditions.freeSeat || offer.domestic && fareKey !== 'lite' ? 'Free' : 'Standard'} />
            <Legend color={tc.bg.amber[100]} border={tc.bg.amber[600]} label="Extra legroom" />
            <Legend color={tc.bg.navy[700]} border={tc.bg.navy[700]} label="Chosen" />
            <Legend color={tc.bg.neutral[200]} border={tc.bg.neutral[200]} label="Taken" />
          </View>
          <View style={styles.plane}>
            <View style={styles.columns}>
              <View style={styles.rowNo} />
              {map.columns.map((c, i) => <Text key={i} style={[styles.colHead, { width: cell }, !c && styles.aisle]}>{c ?? ''}</Text>)}
            </View>
            {map.rows.map((row) => (
              <View key={row.row} style={styles.columns}>
                <Text style={[styles.rowNo, styles.rowText, row.exit && { color: tc.fg.danger }]}>{row.exit ? 'EXIT' : row.row}</Text>
                {row.seats.map((seat, i) => {
                  if (!seat) return <Text key={i} style={[styles.aisle, styles.rowText]}>{row.row}</Text>;
                  const chosen = mine(map).find((s) => s.seatId === seat.id);
                  const bg = chosen ? tc.bg.navy[700] : seat.taken ? tc.bg.neutral[200] : seat.extraLegroom ? tc.bg.amber[100] : tc.bg.neutral[0];
                  const border = chosen ? tc.bg.navy[700] : seat.taken ? tc.bg.neutral[200] : seat.extraLegroom ? tc.bg.amber[600] : tc.bg.navy[200];
                  return (
                    <Pressable key={seat.id} accessibilityRole="button" disabled={seat.taken}
                      accessibilityLabel={`Seat ${seat.id}, ${seat.taken ? 'taken' : `${seat.position}${seat.extraLegroom ? ', extra legroom' : ''}, ${seat.price ? money(seat.price) : 'free'}`}`}
                      onPress={() => pick(seat.id, seat.price)} style={[styles.seat, { width: cell, height: cell, backgroundColor: bg, borderColor: border }]}>
                      <Text style={styles.seatText}>{chosen ? String(chosen.passengerIndex + 1) : ''}</Text>
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </View>
        </ScrollView>
      )}
      <BottomBar amount={total ? `+${money(total)}` : seatInfo ? 'Free seat' : undefined}
        caption={seatInfo ? `${names[person]} · ${current?.seatId} ${seatInfo.position}${seatInfo.extraLegroom ? ' · extra legroom' : ''}` : 'Seats are optional'}
        label="Continue" onPress={() => next()}>
        <Pressable accessibilityRole="button" onPress={() => next(true)}><Text style={[fs.link, styles.skip]}>Skip — get a seat at check-in</Text></Pressable>
      </BottomBar>
    </View>
  );
}

function Legend({ color, border, label }: { color: string; border: string; label: string }) {
  const styles = useStyles();
  return <View style={styles.legendItem}><View style={[styles.legendBox, { backgroundColor: color, borderColor: border }]} /><Text style={styles.legendText}>{label}</Text></View>;
}

const useStyles = makeStyles((tc) => ({
  tabs: { gap: 8 },
  tab: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: tc.bg.neutral[200] },
  tabOn: { backgroundColor: tc.bg.navy[700], borderColor: tc.bg.navy[700] },
  tabText: { color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 13 },
  tabTextOn: { color: tokens.color.neutral[0] },
  people: { gap: 8 },
  personTab: { minWidth: 120, maxWidth: 180, padding: 10, borderRadius: 12, borderWidth: 1, borderColor: tc.bg.neutral[200], backgroundColor: tc.bg.neutral[0] },
  personOn: { borderWidth: 2, borderColor: tc.bg.navy[700] },
  personName: { color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 13 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendBox: { width: 14, height: 14, borderRadius: 4, borderWidth: 1.5 },
  legendText: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 12 },
  plane: { alignSelf: 'center', backgroundColor: tc.bg.neutral[0], borderTopLeftRadius: 90, borderTopRightRadius: 90, borderBottomLeftRadius: 24, borderBottomRightRadius: 24, paddingTop: 44, paddingBottom: 20, paddingHorizontal: 14, gap: 5 },
  columns: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  rowNo: { width: 26 },
  rowText: { color: tc.fg.neutral[600], fontFamily: fontFamily.bold, fontSize: 9, textAlign: 'center' },
  colHead: { width: CELL, textAlign: 'center', color: tc.fg.neutral[600], fontFamily: fontFamily.bold, fontSize: 12 },
  aisle: { width: 18, textAlign: 'center' },
  seat: { width: CELL, height: CELL, borderRadius: 8, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  seatText: { color: tokens.color.neutral[0], fontFamily: fontFamily.extrabold, fontSize: 12 },
  skip: { textAlign: 'center' },
}));
