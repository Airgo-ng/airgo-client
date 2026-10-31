import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Pressable, ScrollView, Share, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { BottomBar, FlightHeader, Notice, Radio, SecondaryButton, useFlightStyles } from '@/features/flights/components';
import { flightsApi, type Slice } from '@/features/flights/flights-api';
import { clock, dayLabel, dayShift, duration, money, travellersLabel } from '@/features/flights/format';
import { useFlightStore } from '@/store/flight-store';
import { fontFamily } from '@/theme/typography';
import { makeStyles, useColors } from '@/theme/use-colors';

export function FlightOfferScreen() {
  const tc = useColors();
  const styles = useStyles();
  const fs = useFlightStyles();
  const chosen = useFlightStore((s) => s.offer);
  const fareKey = useFlightStore((s) => s.fareKey);
  const setFare = useFlightStore((s) => s.setFare);
  const chooseOffer = useFlightStore((s) => s.chooseOffer);
  // Prices can move while the customer reads; reload the fare before they continue.
  const fresh = useQuery({ queryKey: ['flight-offer', chosen?.id], queryFn: () => flightsApi.offer(chosen!.id), enabled: Boolean(chosen?.id), staleTime: 60_000 });
  const offer = fresh.data?.offer ?? chosen;
  const { data: config } = useQuery({ queryKey: ['flight-config'], queryFn: flightsApi.config, staleTime: 5 * 60_000 });
  const closed = config ? !config.bookable : false;
  useEffect(() => {
    if (fresh.data?.offer && chosen && fresh.data.offer.fares[0].total !== chosen.fares[0].total) chooseOffer(fresh.data.offer, fareKey);
  }, [fresh.data]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!offer) {
    return <View style={fs.screen}><FlightHeader title="Flight details" /><View style={fs.center}><Text style={fs.muted}>Choose a flight first.</Text>
      <SecondaryButton label="Back to results" onPress={() => router.back()} /></View></View>;
  }
  const fare = offer.fares.find((f) => f.key === fareKey) ?? offer.fares[0];
  const gone = fresh.error && (fresh.error as { status?: number }).status === 410;

  return (
    <View style={fs.screen}>
      <StatusBar style="dark" />
      <FlightHeader title="Flight details" subtitle={`${dayLabel(offer.slices[0].departAt.slice(0, 10))} · ${offer.airline.name}`}
        right={<Pressable accessibilityRole="button" accessibilityLabel="Share flight" onPress={() => void Share.share({ message: shareText(offer.slices, offer.airline.name, fare.total) })} style={styles.round}>
          <Icon source="share-variant-outline" size={20} color={tc.fg.navy[700]} /></Pressable>} />
      <ScrollView style={fs.scroll} contentContainerStyle={fs.content}>
        {gone ? <Notice icon="alert-circle-outline" tone="danger">This fare has just sold out. Go back and choose another flight.</Notice> : null}
        {offer.slices.map((slice, i) => <Itinerary key={i} slice={slice} title={offer.slices.length > 1 ? `${i === 0 ? 'Outbound' : offer.slices.length === 2 ? 'Return' : `Flight ${i + 1}`} · ${dayLabel(slice.departAt.slice(0, 10))}` : undefined} />)}

        <Text style={[fs.title, styles.top]}>Choose your fare</Text>
        {offer.fares.map((f) => {
          const on = f.key === fare.key;
          return (
            <Pressable key={f.key} accessibilityRole="radio" accessibilityState={{ selected: on }} onPress={() => setFare(f.key)} style={[styles.fare, on && styles.fareOn]}>
              <View style={fs.row}>
                <Radio on={on} />
                <View style={styles.flex}>
                  <Text style={fs.h3}>{f.name}</Text>
                  {f.key === 'standard' ? <View style={styles.popular}><Text style={styles.popularText}>Most popular</Text></View> : null}
                </View>
                <View style={styles.alignEnd}>
                  <Text style={styles.farePrice}>{money(f.total)}</Text>
                  {offer.passengers.adults + offer.passengers.children + offer.passengers.infants > 1 ? <Text style={fs.small}>{money(f.perTraveller)} each</Text> : null}
                </View>
              </View>
              {f.lines.map((line) => (
                <View key={line.text} style={styles.lineRow}>
                  <Icon source={line.ok ? 'check' : 'close'} size={16} color={line.ok ? tc.fg.success[600] : tc.fg.neutral[400]} />
                  <Text style={[styles.lineText, !line.ok && { color: tc.fg.neutral[600] }]}>{line.text}</Text>
                </View>
              ))}
            </Pressable>
          );
        })}
        {!offer.domestic ? <Notice icon="card-account-details-outline" tone="amber">International trip: you’ll need a passport valid for your whole stay, and a visa if your destination asks for one.</Notice> : null}
        <Notice icon="shield-check-outline">Pay in naira. If the airline cancels your flight, Airgo refunds you to your original payment method.</Notice>
      </ScrollView>
      <BottomBar amount={money(fare.total)} caption={`${fare.name} · ${travellersLabel(offer.passengers)}`} label={closed ? 'Booking opens soon' : 'Continue'} disabled={Boolean(gone) || closed}
        onPress={() => router.push('/flight-passengers')} />
    </View>
  );
}

function shareText(slices: Slice[], airline: string, total: number) {
  const s = slices[0];
  return `${airline} ${s.from} → ${s.to}, ${dayLabel(s.departAt.slice(0, 10))} ${clock(s.departAt)}, from ${money(total)} on Airgo.ng`;
}

export function Itinerary({ slice, title }: { slice: Slice; title?: string }) {
  const tc = useColors();
  const styles = useStyles();
  const fs = useFlightStyles();
  return (
    <View style={fs.card}>
      {title ? <Text style={fs.label}>{title}</Text> : null}
      {slice.segments.map((seg, i) => {
        const next = slice.segments[i + 1];
        const layover = next ? Math.round((Date.parse(next.departUtc) - Date.parse(seg.arriveUtc)) / 60_000) : 0;
        return (
          <View key={i}>
            <View style={styles.stop}>
              <Text style={styles.stopTime}>{clock(seg.departAt)}</Text>
              <View style={styles.rail}><View style={styles.dotFull} /><View style={styles.railLine} /></View>
              <View style={styles.stopCopy}>
                <Text style={fs.h3}>{seg.from}</Text>
                <Text style={styles.segInfo}>{duration(seg.durationMinutes)} · {seg.airline.name} {seg.flightNumber} · {seg.aircraft}</Text>
              </View>
            </View>
            <View style={styles.stop}>
              <Text style={styles.stopTime}>{clock(seg.arriveAt)}<Text style={styles.plus}>{dayShift(seg.departAt, seg.arriveAt)}</Text></Text>
              <View style={styles.rail}><View style={styles.dotEmpty} />{next ? <View style={styles.railDashed} /> : null}</View>
              <View style={styles.stopCopy}>
                <Text style={fs.h3}>{seg.to}</Text>
                {next ? <View style={styles.layover}><Icon source="clock-outline" size={14} color={tc.fg.amber[800]} />
                  <Text style={styles.layoverText}>{duration(layover)} connection in {seg.to}</Text></View> : null}
              </View>
            </View>
          </View>
        );
      })}
      <Text style={fs.small}>Total {duration(slice.durationMinutes)} · {slice.stops ? `${slice.stops} stop` : 'Direct'}</Text>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  round: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: tc.bg.neutral[50] },
  top: { marginTop: 6 },
  flex: { flex: 1, minWidth: 0, gap: 4, alignItems: 'flex-start' },
  alignEnd: { alignItems: 'flex-end' },
  fare: { backgroundColor: tc.bg.neutral[0], borderRadius: 16, padding: 16, gap: 8, borderWidth: 1, borderColor: tc.bg.neutral[200] },
  fareOn: { borderWidth: 2, borderColor: tc.bg.navy[700] },
  popular: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, backgroundColor: tc.bg.amber[50] },
  popularText: { color: tc.fg.amber[800], fontFamily: fontFamily.bold, fontSize: 11, lineHeight: 15 },
  farePrice: { color: tc.fg.navy[700], fontFamily: fontFamily.extrabold, fontSize: 18, lineHeight: 24 },
  lineRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  lineText: { flex: 1, color: tc.fg.neutral[900], fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 18 },
  stop: { flexDirection: 'row', gap: 12, minHeight: 52 },
  stopTime: { width: 52, color: tc.fg.neutral[900], fontFamily: fontFamily.extrabold, fontSize: 15, lineHeight: 20 },
  plus: { color: tc.fg.amber[800], fontSize: 11 },
  rail: { width: 14, alignItems: 'center', paddingTop: 4 },
  dotFull: { width: 12, height: 12, borderRadius: 6, backgroundColor: tc.bg.navy[700] },
  dotEmpty: { width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: tc.bg.navy[700], backgroundColor: tc.bg.neutral[0] },
  railLine: { flex: 1, width: 2, backgroundColor: tc.bg.navy[200], marginTop: 4 },
  railDashed: { flex: 1, width: 0, borderLeftWidth: 2, borderStyle: 'dashed', borderColor: tc.bg.amber[300], marginTop: 4 },
  stopCopy: { flex: 1, minWidth: 0, paddingBottom: 12, gap: 2 },
  segInfo: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 18 },
  layover: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, backgroundColor: tc.bg.amber[50], marginTop: 4 },
  layoverText: { color: tc.fg.amber[800], fontFamily: fontFamily.semibold, fontSize: 12, lineHeight: 16 },
}));

