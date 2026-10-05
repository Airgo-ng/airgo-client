import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { Button, Icon, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { staysApi } from '@/features/stays/stays-api';
import { useAuthStore } from '@/store/auth-store';
import { useBookingStore } from '@/store/booking-store';
import { useStaySearchStore } from '@/store/stay-search-store';
import { fontFamily } from '@/theme/typography';

export function PhoneConfirmationScreen() {
  const tc = useColors();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { phone: phoneParam, roomId } = useLocalSearchParams<{ phone?: string; roomId?: string }>();
  const storedPhone = useBookingStore((state) => state.phone);
  const storedRoomId = useBookingStore((state) => state.roomId);
  const selectedRoomId = roomId || storedRoomId;
  const fullName = useBookingStore((state) => state.fullName);
  const email = useBookingStore((state) => state.email);
  const setBooking = useBookingStore((state) => state.setBooking);
  const search = useStaySearchStore();
  const { data: room } = useQuery({ queryKey: ['room', selectedRoomId],
    queryFn: () => staysApi.room(selectedRoomId), enabled: !!selectedRoomId });
  const initialPhone = typeof phoneParam === 'string' ? phoneParam : storedPhone;
  const [phone, setPhone] = useState(() => formatNationalNumber(initialPhone));
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const digits = phone.replace(/\D/g, '');
  const canSubmit = digits.length === 10 && (!sent || /^\d{4,10}$/.test(code)) && !!room && !busy;

  async function continueBooking() {
    const number = `+234${digits}`;
    setBusy(true); setError('');
    try {
      if (!sent) {
        await staysApi.sendCode(number);
        setSent(true);
      } else if (room) {
        const verified = await staysApi.verifyCode(number, code);
        const created = await staysApi.createBooking({ roomId: room._id, roomName: room.name,
          hotelName: room.hotelName, partnerId: room.partnerId, checkIn: search.checkIn,
          checkOut: search.checkOut, rooms: search.rooms, adults: search.adults, children: search.children,
          fullName, email, phone: number, phoneVerificationToken: verified.verificationToken });
        // Signed-in bookings are opened with the customer's login; only guest bookings get a booking token.
        if (!created.bookingToken && !useAuthStore.getState().token) throw new Error('We could not open this booking. Please sign in and try again.');
        await setBooking(created.bookingId, created.bookingToken ?? '');
        router.replace('/payment');
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not continue booking.');
    } finally { setBusy(false); }
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar style={tc.dark ? "light" : "dark"} />
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" bounces={false}>
      <View style={[styles.page, { paddingTop: insets.top + 70, paddingBottom: Math.max(16, insets.bottom + 12) }]}>
        <Pressable
          accessibilityLabel="Go back"
          accessibilityRole="button"
          hitSlop={12}
          onPress={() => router.back()}
          style={[styles.backButton, { top: insets.top + 8 }]}>
          <Icon source="arrow-left" size={24} color={tc.fg.neutral[900]} />
        </Pressable>

        <Text style={styles.title}>Confirm your number</Text>
        <Text style={styles.description}>We need this to send your booking confirmation and to release your escrow payment.</Text>

        <View style={styles.phoneGroup}>
          <Text style={styles.label}>PHONE NUMBER</Text>
          <View style={styles.phoneField}>
            <Text style={styles.flag}>🇳🇬</Text>
            <Text style={styles.countryCode}>+234</Text>
            <View style={styles.separator} />
            <TextInput
              accessibilityLabel="Phone number"
              value={phone}
              onChangeText={(value) => { setPhone(formatNationalNumber(value)); setSent(false); setCode(''); }}
              autoComplete="tel-national"
              keyboardType="phone-pad"
              maxLength={12}
              selectionColor={tc.fg.navy[700]}
              style={styles.input}
            />
          </View>
        </View>
        {sent ? <View style={styles.phoneGroup}>
          <Text style={styles.label}>VERIFICATION CODE</Text>
          <TextInput accessibilityLabel="Verification code" value={code} onChangeText={setCode}
            keyboardType="number-pad" maxLength={10} style={styles.input} />
          <Text>Enter the code sent to {`+234${digits}`}.</Text>
        </View> : null}
        {error ? <Text style={styles.safetyText}>{error}</Text> : null}

        <View style={styles.safetyNotice}>
          <Icon source="shield-check-outline" size={22} color={tc.fg.neutral[400]} />
          <Text style={styles.safetyText}>Airgo will never call you to ask for payment or card details.</Text>
        </View>

        <Button
          disabled={!canSubmit}
          mode="contained"
          buttonColor={tc.bg.amber[400]}
          textColor={tokens.color.neutral[900]}
          style={styles.button}
          contentStyle={styles.buttonContent}
          labelStyle={styles.buttonLabel}
          onPress={() => void continueBooking()}>
          {busy ? 'Please wait...' : sent ? 'Verify & continue' : 'Send verification code'}
        </Button>
      </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function formatNationalNumber(value: string) {
  let digits = value.replace(/\D/g, '');
  if (digits.startsWith('234')) digits = digits.slice(3);
  if (digits.startsWith('0')) digits = digits.slice(1);
  digits = digits.slice(0, 10);

  return [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6, 10)].filter(Boolean).join(' ');
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, backgroundColor: tc.bg.neutral[0] },
  page: {
    flex: 1,
    width: '100%',
    maxWidth: 390,
    alignSelf: 'center',
    paddingHorizontal: 16,
  },
  backButton: {
    position: 'absolute',
    left: 16,
    width: 32,
    height: 40,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  title: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.semibold,
    fontSize: 28,
    lineHeight: 35,
    letterSpacing: -0.5,
  },
  description: {
    marginTop: 8,
    color: tc.fg.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 16,
    lineHeight: 22,
  },
  phoneGroup: { gap: 8, marginTop: 24 },
  label: {
    color: tc.fg.neutral[400],
    fontFamily: fontFamily.medium,
    fontSize: 11,
    lineHeight: 16,
  },
  phoneField: {
    width: '100%',
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    borderWidth: 1.5,
    borderColor: tc.bg.navy[700],
    borderRadius: tokens.radius.small,
    backgroundColor: tc.bg.neutral[0],
  },
  flag: { fontSize: 17, lineHeight: 22 },
  countryCode: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 16,
    lineHeight: 22,
  },
  separator: { width: 1, height: 22, marginHorizontal: 2, backgroundColor: tc.bg.neutral[200] },
  input: {
    flex: 1,
    height: 48,
    padding: 0,
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 16,
    lineHeight: 22,
  },
  safetyNotice: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginTop: 18 },
  safetyText: {
    flex: 1,
    color: tc.fg.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  button: { width: '100%', marginTop: 24, borderRadius: tokens.radius.small },
  buttonContent: { height: 52 },
  buttonLabel: { fontFamily: fontFamily.medium, fontSize: 17, lineHeight: 23 },
}));
