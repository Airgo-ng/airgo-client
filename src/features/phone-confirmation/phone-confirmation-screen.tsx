import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Button, Icon, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

export function PhoneConfirmationScreen() {
  const insets = useSafeAreaInsets();
  const { phone: phoneParam, roomId } = useLocalSearchParams<{ phone?: string; roomId?: string }>();
  const initialPhone = typeof phoneParam === 'string' ? phoneParam : '0803 123 4567';
  const [phone, setPhone] = useState(() => formatNationalNumber(initialPhone));
  const digits = phone.replace(/\D/g, '');
  const canSubmit = digits.length === 10;

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar style="dark" />
      <View style={[styles.page, { paddingTop: insets.top + 70 }]}>
        <Pressable
          accessibilityLabel="Go back"
          accessibilityRole="button"
          hitSlop={12}
          onPress={() => router.back()}
          style={[styles.backButton, { top: insets.top + 8 }]}>
          <Icon source="arrow-left" size={24} color={tokens.color.neutral[900]} />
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
              onChangeText={(value) => setPhone(formatNationalNumber(value))}
              autoComplete="tel-national"
              keyboardType="phone-pad"
              maxLength={12}
              selectionColor={tokens.color.navy[700]}
              style={styles.input}
            />
          </View>
        </View>

        <View style={styles.safetyNotice}>
          <Icon source="shield-check-outline" size={22} color={tokens.color.neutral[400]} />
          <Text style={styles.safetyText}>Airgo will never call you to ask for payment or card details.</Text>
        </View>

        <Button
          disabled={!canSubmit}
          mode="contained"
          buttonColor={tokens.color.amber[400]}
          textColor={tokens.color.neutral[900]}
          style={styles.button}
          contentStyle={styles.buttonContent}
          labelStyle={styles.buttonLabel}
          onPress={() => router.push({ pathname: '/payment', params: { roomId } })}>
          Send verification code
        </Button>
      </View>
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

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.neutral[0] },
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
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.semibold,
    fontSize: 28,
    lineHeight: 35,
    letterSpacing: -0.5,
  },
  description: {
    marginTop: 8,
    color: tokens.color.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 16,
    lineHeight: 22,
  },
  phoneGroup: { gap: 8, marginTop: 24 },
  label: {
    color: tokens.color.neutral[400],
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
    borderColor: tokens.color.navy[700],
    borderRadius: tokens.radius.small,
    backgroundColor: tokens.color.neutral[0],
  },
  flag: { fontSize: 17, lineHeight: 22 },
  countryCode: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 16,
    lineHeight: 22,
  },
  separator: { width: 1, height: 22, marginHorizontal: 2, backgroundColor: tokens.color.neutral[200] },
  input: {
    flex: 1,
    height: 48,
    padding: 0,
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 16,
    lineHeight: 22,
  },
  safetyNotice: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginTop: 18 },
  safetyText: {
    flex: 1,
    color: tokens.color.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  button: { width: '100%', marginTop: 24, borderRadius: tokens.radius.small },
  buttonContent: { height: 52 },
  buttonLabel: { fontFamily: fontFamily.medium, fontSize: 17, lineHeight: 23 },
});
