import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Image, Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import { Button, Icon, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getNightCount, parseCalendarDate } from '@/features/date-picker/date-utils';
import { AmenityItem } from '@/features/hotel-details/components/amenity-item';
import { LocationMapCard } from '@/features/hotel-details/components/location-map-card';
import { RoomOptionCard } from '@/features/hotel-details/components/room-option-card';
import { hotelRooms } from '@/features/hotel-details/hotel-data';
import { useStaySearchStore } from '@/store/stay-search-store';
import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

const amenities = [
  { icon: 'wifi', label: 'Free WiFi' },
  { icon: 'pool', label: 'Swimming pool' },
  { icon: 'lightning-bolt-outline', label: 'Generator' },
  { icon: 'air-conditioner', label: 'Air conditioning' },
  { icon: 'parking', label: 'Free parking' },
  { icon: 'silverware-fork-knife', label: 'Restaurant' },
] as const;

const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

export function HotelDetailsScreen() {
  const insets = useSafeAreaInsets();
  const checkIn = parseCalendarDate(useStaySearchStore((state) => state.checkIn));
  const checkOut = parseCalendarDate(useStaySearchStore((state) => state.checkOut));
  const nights = getNightCount(checkIn, checkOut);
  const [selectedRoomId, setSelectedRoomId] = useState(hotelRooms[0].id);
  const selectedRoom = hotelRooms.find((room) => room.id === selectedRoomId) ?? hotelRooms[0];
  const dateSummary = `${shortMonths[checkIn.month]} ${checkIn.day} – ${checkOut.day} · ${nights} ${nights === 1 ? 'night' : 'nights'}`;

  function shareHotel() {
    void Share.share({ message: 'OGB Hotel — St John Street, Garki, Abuja' });
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} bounces={false}>
        <View style={styles.page}>
          <View style={styles.hero}>
            <Image source={require('@/assets/images/ogb-standard-suite.png')} resizeMode="cover" style={styles.heroImage} />
            <Pressable
              accessibilityLabel="Go back"
              accessibilityRole="button"
              onPress={() => router.back()}
              style={[styles.heroAction, styles.backAction, { top: insets.top + 12 }]}>
              <Icon source="arrow-left" size={24} color={tokens.color.neutral[0]} />
            </Pressable>
            <Pressable
              accessibilityLabel="Share hotel"
              accessibilityRole="button"
              onPress={shareHotel}
              style={[styles.heroAction, styles.shareAction, { top: insets.top + 12 }]}>
              <Icon source="share-variant-outline" size={21} color={tokens.color.neutral[0]} />
            </Pressable>
            <Pressable accessibilityRole="button" style={styles.photosButton}>
              <Icon source="magnify" size={20} color={tokens.color.neutral[0]} />
              <Text style={styles.photosLabel}>View all 6 photos</Text>
            </Pressable>
          </View>

          <View style={styles.content}>
            <View style={styles.hotelIntro}>
              <View style={styles.hotelTitleRow}>
                <View style={styles.hotelCopy}>
                  <Text style={styles.hotelType}>HOTEL</Text>
                  <Text style={styles.hotelName}>OGB Hotel</Text>
                </View>
                <View style={styles.escrowBadge}>
                  <Icon source="shield-check-outline" size={17} color={tokens.color.neutral[0]} />
                  <Text style={styles.escrowBadgeText}>Escrow</Text>
                </View>
              </View>
              <View style={styles.addressRow}>
                <Icon source="map-marker-outline" size={18} color={tokens.color.neutral[400]} />
                <Text style={styles.address}>St John Street, Garki, Abuja</Text>
              </View>
            </View>

            <View style={styles.escrowNotice}>
              <Icon source="shield-check-outline" size={20} color={tokens.color.navy[700]} />
              <View style={styles.escrowNoticeCopy}>
                <Text style={styles.escrowNoticeTitle}>Escrow protected</Text>
                <Text style={styles.escrowNoticeText}>Your payment is held by Airgo and only released to OGB Hotel after you check in.</Text>
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>What this place offers</Text>
              <View style={styles.amenities}>
                {amenities.map((amenity) => <AmenityItem key={amenity.label} {...amenity} />)}
              </View>
              <Text style={styles.link}>Show all 11 amenities</Text>
            </View>

            <View style={styles.section}>
              <View style={styles.roomsTitleRow}>
                <Text style={styles.sectionTitle}>Select a room</Text>
                <Text style={styles.dateSummary}>{dateSummary}</Text>
              </View>
              <View accessibilityRole="radiogroup" style={styles.roomList}>
                {hotelRooms.map((room) => (
                  <RoomOptionCard
                    key={room.id}
                    {...room}
                    nights={nights}
                    selected={selectedRoomId === room.id}
                    onSelect={() => setSelectedRoomId(room.id)}
                  />
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Location</Text>
              <LocationMapCard />
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.bookingFooter, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <View style={styles.bookingFooterContent}>
          <View>
            <Text style={styles.footerPrice}>₦{selectedRoom.price.toLocaleString('en-NG')}</Text>
            <Text style={styles.footerTotal}>total for {nights} nights</Text>
          </View>
          <Button
            mode="contained"
            buttonColor={tokens.color.amber[400]}
            textColor={tokens.color.neutral[900]}
            style={styles.continueButton}
            contentStyle={styles.continueButtonContent}
            labelStyle={styles.continueButtonLabel}
            onPress={() => router.push({ pathname: '/checkout', params: { roomId: selectedRoom.id } })}>
            Continue
          </Button>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.neutral[50] },
  scroll: { flex: 1 },
  scrollContent: { alignItems: 'center', paddingBottom: 108 },
  page: { width: '100%', maxWidth: 390 },
  hero: { width: '100%', height: 329, backgroundColor: tokens.color.neutral[200] },
  heroImage: { width: '100%', height: '100%' },
  heroAction: {
    position: 'absolute',
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: 'rgba(26, 26, 24, 0.52)',
  },
  backAction: { left: 16 },
  shareAction: { right: 16 },
  photosButton: {
    position: 'absolute',
    right: 16,
    bottom: 12,
    height: 34,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: tokens.radius.pill,
    backgroundColor: 'rgba(26, 26, 24, 0.74)',
  },
  photosLabel: {
    color: tokens.color.neutral[0],
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 18,
  },
  content: { paddingHorizontal: 16, paddingTop: 16, gap: 24 },
  hotelIntro: { gap: 8 },
  hotelTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  hotelCopy: { flex: 1 },
  hotelType: {
    color: tokens.color.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 10,
    lineHeight: 14,
  },
  hotelName: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.semibold,
    fontSize: 22,
    lineHeight: 30,
    letterSpacing: -0.2,
  },
  escrowBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingVertical: 5,
    paddingHorizontal: 9,
    borderRadius: tokens.radius.pill,
    backgroundColor: tokens.color.navy[700],
  },
  escrowBadgeText: {
    color: tokens.color.neutral[0],
    fontFamily: fontFamily.medium,
    fontSize: 10,
    lineHeight: 14,
  },
  addressRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  address: {
    color: tokens.color.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 18,
  },
  escrowNotice: {
    minHeight: 112,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 16,
    borderRadius: tokens.radius.medium,
    backgroundColor: tokens.color.navy[50],
  },
  escrowNoticeCopy: { flex: 1, gap: 3 },
  escrowNoticeTitle: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.medium,
    fontSize: 15,
    lineHeight: 21,
  },
  escrowNoticeText: {
    color: tokens.color.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 19,
  },
  section: { gap: 12 },
  sectionTitle: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.semibold,
    fontSize: 19,
    lineHeight: 26,
    letterSpacing: -0.2,
  },
  amenities: { flexDirection: 'row', flexWrap: 'wrap' },
  link: {
    color: tokens.color.navy[700],
    fontFamily: fontFamily.medium,
    fontSize: 13,
    lineHeight: 18,
  },
  roomsTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  dateSummary: {
    color: tokens.color.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 12,
    lineHeight: 17,
  },
  roomList: { gap: 12 },
  bookingFooter: {
    width: '100%',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: tokens.color.neutral[200],
    backgroundColor: tokens.color.neutral[0],
  },
  bookingFooterContent: {
    width: '100%',
    maxWidth: 390,
    minHeight: 80,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    paddingHorizontal: 16,
  },
  footerPrice: {
    color: tokens.color.neutral[900],
    fontFamily: fontFamily.semibold,
    fontSize: 18,
    lineHeight: 24,
  },
  footerTotal: {
    color: tokens.color.neutral[400],
    fontFamily: fontFamily.regular,
    fontSize: 12,
    lineHeight: 17,
  },
  continueButton: { width: 120, borderRadius: tokens.radius.small },
  continueButtonContent: { height: 52 },
  continueButtonLabel: { fontFamily: fontFamily.medium, fontSize: 16, lineHeight: 22 },
});
