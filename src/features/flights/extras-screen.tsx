import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ActivityIndicator, Linking, Pressable, ScrollView, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { BottomBar, FlightHeader, Radio, Section, SecondaryButton, StepBar, Toggle, useFlightStyles } from '@/features/flights/components';
import { flightsApi, type BagChoice } from '@/features/flights/flights-api';
import { money, travellerLabels } from '@/features/flights/format';
import { useFlightStore } from '@/store/flight-store';
import { fontFamily } from '@/theme/typography';
import { makeStyles, useColors } from '@/theme/use-colors';

export function FlightExtrasScreen() {
  const tc = useColors();
  const styles = useStyles();
  const fs = useFlightStyles();
  const offer = useFlightStore((s) => s.offer);
  const fareKey = useFlightStore((s) => s.fareKey);
  const travellers = useFlightStore((s) => s.travellers);
  const seats = useFlightStore((s) => s.seats);
  const savedBags = useFlightStore((s) => s.bags);
  const savedProtection = useFlightStore((s) => s.protection);
  const savedRide = useFlightStore((s) => s.rideReminder);
  const setExtras = useFlightStore((s) => s.setExtras);
  const [bags, setBags] = useState<BagChoice[]>(savedBags);
  const [protection, setProtection] = useState(savedProtection);
  const [ride, setRide] = useState(savedRide);
  const extras = useQuery({ queryKey: ['flight-extras', offer?.id, fareKey], queryFn: () => flightsApi.extras(offer!.id, fareKey), enabled: Boolean(offer) });

  if (!offer) return <View style={fs.screen}><FlightHeader title="Bags & extras" /><View style={fs.center}><SecondaryButton label="Search flights" onPress={() => router.replace('/')} /></View></View>;
  const fare = offer.fares.find((f) => f.key === fareKey) ?? offer.fares[0];
  const seated = travellerLabels(offer.passengers).filter((l) => !l.startsWith('Infant'));
  const names = seated.map((label, i) => travellers[i]?.givenName || label);
  const bagOptions = extras.data?.bags ?? [];
  const protectionInfo = extras.data?.protection;
  const seatTotal = seats.reduce((sum, s) => sum + (s.price ?? 0), 0);
  const bagTotal = bags.reduce((sum, b) => sum + (b.price ?? 0), 0);
  const protectionTotal = protection && protectionInfo ? protectionInfo.perTraveller * seated.length : 0;
  const total = fare.total + seatTotal + bagTotal + protectionTotal;

  function setBag(sliceIndex: number, passengerIndex: number, option?: { id: string; kg: number; price: number }) {
    setBags((list) => {
      const rest = list.filter((b) => !(b.sliceIndex === sliceIndex && b.passengerIndex === passengerIndex));
      return option ? [...rest, { sliceIndex, passengerIndex, optionId: option.id, kg: option.kg, price: option.price }] : rest;
    });
  }
  function next() {
    setExtras({ bags, protection: protection && Boolean(protectionInfo), rideReminder: ride });
    router.push('/flight-payment');
  }

  return (
    <View style={fs.screen}>
      <StatusBar style="dark" />
      <FlightHeader title="Bags & extras" subtitle="Step 2 of 3 · all optional"><StepBar step={2} /></FlightHeader>
      {extras.isLoading ? <View style={fs.center}><ActivityIndicator color={tc.fg.navy[700]} /></View> : (
        <ScrollView style={fs.scroll} contentContainerStyle={fs.content}>
          <Section title="Checked bags">
            <View style={fs.row}>
              <View style={styles.iconBox}><Icon source="briefcase-outline" size={22} color={tc.fg.navy[700]} /></View>
              <Text style={[fs.muted, styles.flex]}>Already included: {fare.conditions.cabinBag}{fare.conditions.checkedBags ? ` + ${fare.conditions.checkedBags > 1 ? `${fare.conditions.checkedBags} × ` : ''}${fare.conditions.checkedBagKg}kg checked` : ''}. Extra bags are cheaper now than at the airport.</Text>
            </View>
            {bagOptions.map((slice) => (
              <View key={slice.sliceIndex} style={styles.slice}>
                {bagOptions.length > 1 ? <Text style={fs.label}>{slice.from} → {slice.to}</Text> : null}
                {seated.map((_, p) => {
                  const chosen = bags.find((b) => b.sliceIndex === slice.sliceIndex && b.passengerIndex === p);
                  return (
                    <View key={p} style={styles.person}>
                      {seated.length > 1 ? <Text style={fs.h3}>{names[p]}</Text> : null}
                      <Option label="No extra bag" price="Free" on={!chosen} onPress={() => setBag(slice.sliceIndex, p)} />
                      {slice.options.map((o) => <Option key={o.id} label={o.label} price={money(o.price)} on={chosen?.optionId === o.id} onPress={() => setBag(slice.sliceIndex, p, o)} />)}
                    </View>
                  );
                })}
              </View>
            ))}
          </Section>

          {protectionInfo ? (
            <Section title="Trip protection" right={<Toggle label="Add trip protection" value={protection} onChange={setProtection} />}>
              <Text style={fs.muted}>Get your fare back if you can’t fly for a covered reason. {money(protectionInfo.perTraveller)} per traveller.</Text>
              {protectionInfo.termsUrl ? <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(protectionInfo.termsUrl)}><Text style={fs.link}>Read the cover terms</Text></Pressable> : null}
            </Section>
          ) : null}

          <Section title="Ride to the airport" right={<Toggle label="Remind me to book an Airgo ride" value={ride} onChange={setRide} />}>
            <View style={fs.row}>
              <View style={styles.iconBox}><Icon source="car" size={22} color={tc.fg.navy[700]} /></View>
              <Text style={[fs.muted, styles.flex]}>We’ll remind you about 3 hours before your flight to book an Airgo ride to {offer.slices[0].from}.</Text>
            </View>
          </Section>
        </ScrollView>
      )}
      <BottomBar amount={money(total)} caption={seatTotal + bagTotal + protectionTotal ? `Includes ${money(seatTotal + bagTotal + protectionTotal)} in extras` : 'Fare and Airgo fee'} label="Review" onPress={next} />
    </View>
  );
}

function Option({ label, price, on, onPress }: { label: string; price: string; on: boolean; onPress: () => void }) {
  const styles = useStyles();
  return (
    <Pressable accessibilityRole="radio" accessibilityState={{ selected: on }} onPress={onPress} style={[styles.option, on && styles.optionOn]}>
      <Radio on={on} />
      <Text style={styles.optionLabel}>{label}</Text>
      <Text style={styles.optionPrice}>{price}</Text>
    </Pressable>
  );
}

const useStyles = makeStyles((tc) => ({
  flex: { flex: 1, minWidth: 0 },
  iconBox: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: tc.bg.navy[50] },
  slice: { gap: 10 },
  person: { gap: 8 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: tc.bg.neutral[200] },
  optionOn: { borderWidth: 1.5, borderColor: tc.bg.navy[700], backgroundColor: tc.bg.navy[50] },
  optionLabel: { flex: 1, color: tc.fg.neutral[900], fontFamily: fontFamily.semibold, fontSize: 14, lineHeight: 20 },
  optionPrice: { color: tc.fg.navy[700], fontFamily: fontFamily.bold, fontSize: 14, lineHeight: 20 },
}));
