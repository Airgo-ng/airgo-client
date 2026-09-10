import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Icon, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BookingSummaryCard } from '@/features/checkout/components/booking-summary-card';
import { CheckoutTextField } from '@/features/checkout/components/checkout-text-field';
import { CalendarDate, getNightCount, parseCalendarDate } from '@/features/date-picker/date-utils';
import { hotelRooms } from '@/features/hotel-details/hotel-data';
import { useStaySearchStore } from '@/store/stay-search-store';
import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

export function CheckoutScreen() {
  const insets = useSafeAreaInsets();
  const { roomId } = useLocalSearchParams<{ roomId?: string }>();
  const checkIn = parseCalendarDate(useStaySearchStore((state) => state.checkIn));
  const checkOut = parseCalendarDate(useStaySearchStore((state) => state.checkOut));
  const adults = useStaySearchStore((state) => state.adults);
  const selectedRoom = hotelRooms.find((room) => room.id === roomId) ?? hotelRooms[0];
  const nights = getNightCount(checkIn, checkOut);
  const serviceFee = Math.round(selectedRoom.price * 0.015);
  const total = selectedRoom.price + serviceFee;
  const staySummary = `${formatDateRange(checkIn, checkOut)} · ${nights} ${nights === 1 ? 'night' : 'nights'} · ${adults} ${adults === 1 ? 'adult' : 'adults'}`;
  const [fullName, setFullName] = useState('Sarah Adebayo');
  const [phone, setPhone] = useState('0803 123 4567');
  const [email, setEmail] = useState('sarah.a@email.com');
  const canSubmit = Boolean(fullName.trim() && phone.trim() && email.trim());

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <Pressable accessibilityLabel="Go back" accessibilityRole="button" hitSlop={12} onPress={() => router.back()} style={styles.backButton}>
          <Icon source="arrow-left" size={24} color={tokens.color.neutral[600]} />
        </Pressable>
        <Text style={styles.headerTitle}>Checkout</Text>
      </View>

      <KeyboardAvoidingView style={styles.keyboardView} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}>
          <BookingSummaryCard image={selectedRoom.image} roomName={selectedRoom.name} staySummary={staySummary} />

          <View style={styles.escrowNotice}>
            <Icon source="shield-check-outline" size={22} color={tokens.color.navy[700]} />
            <Text style={styles.escrowText}>Your payment is held by Airgo. It&apos;s released to OGB Hotel only after you check in.</Text>
          </View>

          <View style={styles.section}>
            <View>
              <Text style={styles.sectionTitle}>Guest details</Text>
              <Text style={styles.sectionSubtitle}>Used for your booking confirmation</Text>
            </View>
            <View style={styles.fields}>
              <CheckoutTextField
                label="Full name"
                value={fullName}
                onChangeText={setFullName}
                autoCapitalize="words"
                autoComplete="name"
                textContentType="name"
              />
              <CheckoutTextField
                label="Phone number"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                autoComplete="tel"
                textContentType="telephoneNumber"
              />
              <CheckoutTextField
                label="Email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                textContentType="emailAddress"
              />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Price details</Text>
            <View style={styles.priceCard}>
              <PriceRow label={`${selectedRoom.name} × ${nights} nights`} value={selectedRoom.price} />
              <PriceRow label="Service fee" value={serviceFee} />
              <View style={styles.priceDivider} />
              <PriceRow label="Total" value={total} emphasized />
            </View>
            <View style={styles.refundable}>
              <Icon source="check-circle-outline" size={18} color="#13915F" />
              <Text style={styles.refundableText}>70% refundable until Sep 13</Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <View style={styles.footerContent}>
          <View>
            <Text style={styles.footerPrice}>₦{total.toLocaleString('en-NG')}</Text>
            <Text style={styles.footerCaption}>total due today</Text>
          </View>
          <Button
            disabled={!canSubmit}
            mode="contained"
            buttonColor={tokens.color.amber[400]}
            textColor={tokens.color.neutral[900]}
            style={styles.payButton}
            contentStyle={styles.payButtonContent}
            labelStyle={styles.payButtonLabel}
            onPress={() => router.push({ pathname: '/phone-confirmation', params: { phone, roomId: selectedRoom.id } })}>
            Confirm &amp; pay
          </Button>
        </View>
      </View>
    </View>
  );
}

type PriceRowProps = { label: string; value: number; emphasized?: boolean };

function PriceRow({ emphasized = false, label, value }: PriceRowProps) {
  return (
    <View style={styles.priceRow}>
      <Text style={[styles.priceLabel, emphasized && styles.emphasized]}>{label}</Text>
      <Text style={[styles.priceValue, emphasized && styles.emphasized]}>₦{value.toLocaleString('en-NG')}</Text>
    </View>
  );
}

function formatDateRange(start: CalendarDate, end: CalendarDate) {
  const first = `${shortMonths[start.month]} ${start.day}`;
  const last = start.month === end.month ? String(end.day) : `${shortMonths[end.month]} ${end.day}`;
  return `${first} – ${last}`;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.neutral[50] },
  header: {
    width: '100%',
    minHeight: 88,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: tokens.color.neutral[200],
    backgroundColor: tokens.color.neutral[0],
  },
  backButton: { width: 24, height: 32, alignItems: 'center', justifyContent: 'center' },
  headerTitle: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.semibold,
    fontSize: 20,
    lineHeight: 28,
  },
  keyboardView: { flex: 1 },
  scroll: { flex: 1 },
  content: {
    width: '100%',
    maxWidth: 390,
    alignSelf: 'center',
    gap: 14,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 28,
  },
  escrowNotice: {
    minHeight: 61,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderRadius: tokens.radius.medium,
    backgroundColor: tokens.color.navy[50],
  },
  escrowText: {
    flex: 1,
    color: tokens.color.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 19,
  },
  section: { gap: 12, marginTop: 10 },
  sectionTitle: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.semibold,
    fontSize: 20,
    lineHeight: 27,
    letterSpacing: -0.2,
  },
  sectionSubtitle: {
    color: tokens.color.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  fields: { gap: 9 },
  priceCard: {
    gap: 12,
    padding: 12,
    borderRadius: tokens.radius.medium,
    backgroundColor: tokens.color.neutral[0],
  },
  priceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  priceLabel: {
    flex: 1,
    color: tokens.color.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  priceValue: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  emphasized: { color: tokens.color.neutral[900], fontFamily: fontFamily.semibold },
  priceDivider: { height: 1, backgroundColor: tokens.color.neutral[200] },
  refundable: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  refundableText: {
    color: '#13915F',
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 18,
  },
  footer: {
    width: '100%',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: tokens.color.neutral[200],
    backgroundColor: tokens.color.neutral[0],
  },
  footerContent: {
    width: '100%',
    maxWidth: 390,
    minHeight: 78,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    paddingHorizontal: 16,
  },
  footerPrice: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.semibold,
    fontSize: 20,
    lineHeight: 27,
  },
  footerCaption: {
    color: tokens.color.neutral[400],
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 18,
  },
  payButton: { width: 156, borderRadius: tokens.radius.small },
  payButtonContent: { height: 52 },
  payButtonLabel: { fontFamily: fontFamily.medium, fontSize: 17, lineHeight: 23 },
});
