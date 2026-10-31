import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { BottomBar, Chip, FlightHeader, Notice, SecondaryButton, StepBar, useFlightStyles } from '@/features/flights/components';
import type { TravellerInput } from '@/features/flights/flights-api';
import { COUNTRIES, ID_TYPES, money, travellerLabels } from '@/features/flights/format';
import { useAuthStore } from '@/store/auth-store';
import { useFlightStore } from '@/store/flight-store';
import { fontFamily } from '@/theme/typography';
import { makeStyles, useColors } from '@/theme/use-colors';

/** "12/03/1994" ⇄ "1994-03-12" */
function toIso(display: string) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(display);
  if (!m) return '';
  const iso = `${m[3]}-${m[2]}-${m[1]}`;
  const d = new Date(`${iso}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === iso ? iso : '';
}
function toDisplay(iso?: string) {
  return iso && /^\d{4}-\d{2}-\d{2}$/.test(iso) ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : '';
}
/** Adds the slashes while typing a date. */
function maskDate(text: string) {
  const digits = text.replace(/\D/g, '').slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4, 8)].filter(Boolean).join('/');
}
const NAME_RE = /^[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ' -]{0,39}$/;

type Draft = TravellerInput & { dobText: string; expiryText: string };

export function FlightPassengersScreen() {
  const tc = useColors();
  const styles = useStyles();
  const fs = useFlightStyles();
  const offer = useFlightStore((s) => s.offer);
  const fareKey = useFlightStore((s) => s.fareKey);
  const saved = useFlightStore((s) => s.travellers);
  const savedContact = useFlightStore((s) => s.contact);
  const setTravellers = useFlightStore((s) => s.setTravellers);
  const user = useAuthStore((s) => s.user);
  const labels = offer ? travellerLabels(offer.passengers) : [];
  const types: TravellerInput['type'][] = labels.map((l) => (l.startsWith('Adult') ? 'adult' : l.startsWith('Child') ? 'child' : 'infant'));
  const [drafts, setDrafts] = useState<Draft[]>(() => types.map((type, i) => {
    const prev = saved[i]?.type === type ? saved[i] : undefined;
    const names = i === 0 && !prev && user?.name ? user.name.trim().split(/\s+/) : [];
    return {
      type, title: prev?.title ?? '', givenName: prev?.givenName ?? (names.length > 1 ? names.slice(0, -1).join(' ') : names[0] ?? ''),
      familyName: prev?.familyName ?? (names.length > 1 ? names[names.length - 1] : ''), dateOfBirth: prev?.dateOfBirth ?? '', gender: prev?.gender ?? '',
      idType: prev?.idType ?? (type === 'adult' ? 'nin' : ''), idNumber: prev?.idNumber ?? '', nationality: prev?.nationality ?? 'NG',
      passportNumber: prev?.passportNumber ?? '', passportCountry: prev?.passportCountry ?? 'NG', passportExpiry: prev?.passportExpiry ?? '',
      dobText: toDisplay(prev?.dateOfBirth), expiryText: toDisplay(prev?.passportExpiry),
    };
  }));
  const [email, setEmail] = useState(savedContact.email || user?.email || '');
  const [phone, setPhone] = useState(savedContact.phone || user?.phone || '');
  const [error, setError] = useState('');
  const [countryFor, setCountryFor] = useState<{ index: number; field: 'nationality' | 'passportCountry' } | null>(null);

  if (!offer) {
    return <View style={fs.screen}><FlightHeader title="Traveller details" /><View style={fs.center}><SecondaryButton label="Search flights" onPress={() => router.replace('/')} /></View></View>;
  }
  const fare = offer.fares.find((f) => f.key === fareKey) ?? offer.fares[0];
  const update = (index: number, patch: Partial<Draft>) => setDrafts((list) => list.map((d, i) => (i === index ? { ...d, ...patch } : d)));

  function next() {
    const lastDate = offer!.slices[offer!.slices.length - 1].departAt.slice(0, 10);
    const done: TravellerInput[] = [];
    for (const [i, d] of drafts.entries()) {
      const who = labels[i];
      const dob = toIso(d.dobText);
      if (!NAME_RE.test(d.givenName.trim())) return setError(`${who}: enter the first name exactly as on the ID.`);
      if (!NAME_RE.test(d.familyName.trim())) return setError(`${who}: enter the surname exactly as on the ID.`);
      if (!dob) return setError(`${who}: enter the date of birth as DD/MM/YYYY.`);
      if (!d.gender) return setError(`${who}: choose a gender as on the ID.`);
      const traveller: TravellerInput = { type: d.type, title: d.title, givenName: d.givenName.trim(), familyName: d.familyName.trim(), dateOfBirth: dob, gender: d.gender };
      if (offer!.domestic) {
        if (d.type === 'adult') { traveller.idType = d.idType; traveller.idNumber = d.idNumber?.trim(); }
      } else {
        const expiry = toIso(d.expiryText);
        if (!/^[A-Za-z0-9]{6,12}$/.test((d.passportNumber ?? '').replace(/\s/g, ''))) return setError(`${who}: enter the passport number.`);
        if (!expiry || expiry <= lastDate) return setError(`${who}: the passport must still be valid after your last flight.`);
        Object.assign(traveller, { nationality: d.nationality, passportNumber: d.passportNumber?.replace(/\s/g, '').toUpperCase(), passportCountry: d.passportCountry, passportExpiry: expiry });
      }
      done.push(traveller);
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return setError('Enter the email for your e-ticket.');
    if (!/^\+?\d{10,15}$/.test(phone.replace(/[^\d+]/g, ''))) return setError('Enter a phone number for flight updates.');
    setError('');
    setTravellers(done, { email: email.trim(), phone: phone.trim() });
    router.push('/flight-seats');
  }

  return (
    <View style={fs.screen}>
      <StatusBar style="dark" />
      <FlightHeader title="Traveller details" subtitle={`Step 1 of 3 · ${offer.slices[0].from} → ${offer.slices[0].to}`}><StepBar step={1} /></FlightHeader>
      <KeyboardAvoidingView style={fs.scroll} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView style={fs.scroll} contentContainerStyle={fs.content} keyboardShouldPersistTaps="handled">
          <Notice icon="card-account-details-outline" tone="amber">
            {offer.domestic
              ? "Enter names exactly as on the ID you'll show at the airport. Changing a name after booking can cost a fee."
              : 'Enter names exactly as on each passport. Airlines can refuse boarding if the names don’t match.'}
          </Notice>
          {drafts.map((d, i) => (
            <View key={i} style={fs.card}>
              <Text style={fs.h3}>{labels[i]}{i === 0 ? ' · Lead traveller' : ''}</Text>
              <View style={styles.chips}>
                {(d.type === 'adult' ? ['Mr', 'Mrs', 'Ms', 'Dr'] : ['Master', 'Miss']).map((t) => <Chip key={t} label={t} selected={d.title === t} onPress={() => update(i, { title: t })} />)}
              </View>
              <Input label="First and middle names" value={d.givenName} onChange={(givenName) => update(i, { givenName })} autoCapitalize="words" />
              <Input label="Surname" value={d.familyName} onChange={(familyName) => update(i, { familyName })} autoCapitalize="words" />
              <View style={styles.pair}>
                <View style={styles.flex}><Input label="Date of birth" placeholder="DD/MM/YYYY" value={d.dobText} onChange={(t) => update(i, { dobText: maskDate(t) })} keyboard="number-pad" /></View>
                <View style={styles.flex}>
                  <Text style={styles.inputLabel}>Gender</Text>
                  <View style={styles.chips}>
                    <Chip label="Female" selected={d.gender === 'f'} onPress={() => update(i, { gender: 'f' })} />
                    <Chip label="Male" selected={d.gender === 'm'} onPress={() => update(i, { gender: 'm' })} />
                  </View>
                </View>
              </View>
              {offer.domestic && d.type === 'adult' ? (
                <>
                  <Text style={styles.inputLabel}>ID for check-in</Text>
                  <View style={styles.chips}>{ID_TYPES.map((t) => <Chip key={t.key} label={t.label} selected={d.idType === t.key} onPress={() => update(i, { idType: t.key })} />)}</View>
                  <Input label="ID number (optional)" value={d.idNumber ?? ''} onChange={(idNumber) => update(i, { idNumber })} autoCapitalize="characters" />
                </>
              ) : null}
              {!offer.domestic ? (
                <>
                  <View style={styles.pair}>
                    <View style={styles.flex}><Picker label="Nationality" value={d.nationality ?? ''} onPress={() => setCountryFor({ index: i, field: 'nationality' })} /></View>
                    <View style={styles.flex}><Picker label="Passport issued by" value={d.passportCountry ?? ''} onPress={() => setCountryFor({ index: i, field: 'passportCountry' })} /></View>
                  </View>
                  <View style={styles.pair}>
                    <View style={styles.flex}><Input label="Passport number" value={d.passportNumber ?? ''} onChange={(passportNumber) => update(i, { passportNumber })} autoCapitalize="characters" /></View>
                    <View style={styles.flex}><Input label="Passport expiry" placeholder="DD/MM/YYYY" value={d.expiryText} onChange={(t) => update(i, { expiryText: maskDate(t) })} keyboard="number-pad" /></View>
                  </View>
                </>
              ) : null}
            </View>
          ))}
          <View style={fs.card}>
            <Text style={fs.h3}>Where we send your ticket</Text>
            <Input label="Email" value={email} onChange={setEmail} keyboard="email-address" />
            <Input label="Phone (for flight updates)" value={phone} onChange={setPhone} keyboard="phone-pad" />
          </View>
          {error ? <Text accessibilityRole="alert" style={fs.error}>{error}</Text> : null}
        </ScrollView>
      </KeyboardAvoidingView>
      <BottomBar amount={money(fare.total)} caption={`${fare.name} · taxes and fees included`} label="Continue" onPress={next} />
      <Modal visible={Boolean(countryFor)} transparent animationType="fade" onRequestClose={() => setCountryFor(null)}>
        <Pressable style={styles.modalScrim} onPress={() => setCountryFor(null)}>
          <View style={styles.modal}>
            <Text style={fs.h3}>Choose a country</Text>
            <ScrollView style={styles.countryList}>
              {COUNTRIES.map(([code, name]) => (
                <Pressable key={code} accessibilityRole="button" style={styles.country}
                  onPress={() => { if (countryFor) update(countryFor.index, { [countryFor.field]: code }); setCountryFor(null); }}>
                  <Text style={fs.body}>{name}</Text><Text style={fs.small}>{code}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </View>
  );

  function Picker({ label, value, onPress }: { label: string; value: string; onPress: () => void }) {
    const name = COUNTRIES.find(([code]) => code === value)?.[1] ?? 'Choose';
    return (
      <View>
        <Text style={styles.inputLabel}>{label}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={`${label}: ${name}`} onPress={onPress} style={styles.input}>
          <Text numberOfLines={1} style={[fs.body, styles.pickerText]}>{name}</Text>
          <Icon source="chevron-right" size={18} color={tc.fg.neutral[600]} />
        </Pressable>
      </View>
    );
  }
}

function Input({ label, value, onChange, placeholder, keyboard, autoCapitalize }: {
  label: string; value: string; onChange: (text: string) => void; placeholder?: string;
  keyboard?: 'number-pad' | 'email-address' | 'phone-pad'; autoCapitalize?: 'words' | 'characters' | 'none';
}) {
  const tc = useColors();
  const styles = useStyles();
  return (
    <View>
      <Text style={styles.inputLabel}>{label}</Text>
      <TextInput accessibilityLabel={label} value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor={tc.fg.neutral[400]}
        keyboardType={keyboard ?? 'default'} autoCapitalize={autoCapitalize ?? (keyboard === 'email-address' ? 'none' : 'sentences')} autoCorrect={false}
        style={[styles.input, styles.inputText]} />
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pair: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  flex: { flex: 1, minWidth: 140 },
  pickerText: { flex: 1, minWidth: 0 },
  inputLabel: { color: tc.fg.neutral[600], fontFamily: fontFamily.semibold, fontSize: 13, lineHeight: 18, marginBottom: 6 },
  input: { minHeight: 48, borderWidth: 1, borderColor: tc.bg.neutral[200], borderRadius: 12, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: tc.bg.neutral[0] },
  inputText: { color: tc.fg.neutral[900], fontFamily: fontFamily.regular, fontSize: 15 },
  modalScrim: { flex: 1, backgroundColor: 'rgba(1,1,90,0.45)', justifyContent: 'center', padding: 24 },
  modal: { backgroundColor: tc.bg.neutral[0], borderRadius: 20, padding: 18, gap: 10, maxHeight: '80%', width: '100%', maxWidth: 420, alignSelf: 'center' },
  countryList: { flexGrow: 0 },
  country: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: tc.bg.neutral[100] },
}));
