import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Image, Pressable, ScrollView, Share, View } from 'react-native';
import { Button, Icon, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getNightCount, parseCalendarDate } from '@/features/date-picker/date-utils';
import { AmenityItem, amenityIcon } from '@/features/hotel-details/components/amenity-item';
import { LocationMapCard } from '@/features/hotel-details/components/location-map-card';
import { RoomOptionCard } from '@/features/hotel-details/components/room-option-card';
import { imageSource, money, staysApi } from '@/features/stays/stays-api';
import { useBookingStore } from '@/store/booking-store';
import { useStaySearchStore } from '@/store/stay-search-store';
import { isRefundableForDates } from '@/features/stays/refund-policy';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

const shortMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

export function HotelDetailsScreen() {
  const tc = useColors();
  const styles = useStyles();
  const { hotelId: hotelParam } = useLocalSearchParams<{ hotelId?: string }>();
  const storedHotelId = useBookingStore((state) => state.hotelId);
  const selectStay = useBookingStore((state) => state.selectStay);
  const hotelId = hotelParam || storedHotelId;
  const insets = useSafeAreaInsets();
  const checkInValue = useStaySearchStore((state) => state.checkIn);
  const checkOutValue = useStaySearchStore((state) => state.checkOut);
  const roomsRequested = useStaySearchStore((state) => state.rooms);
  const checkIn = parseCalendarDate(checkInValue);
  const checkOut = parseCalendarDate(checkOutValue);
  const nights = getNightCount(checkIn, checkOut);
  const { data: hotel, isLoading, error } = useQuery({ queryKey: ['hotel', hotelId, checkInValue, checkOutValue, roomsRequested],
    queryFn: () => staysApi.hotel(hotelId, checkInValue, checkOutValue, roomsRequested), enabled: !!hotelId });
  const [selectedRoomId, setSelectedRoomId] = useState<string | undefined>(undefined);
  const [showAllFacilities, setShowAllFacilities] = useState(false);
  const selectedRoom = hotel?.rooms.find((room) => room._id === selectedRoomId);
  const amenities = (hotel?.amenities || '').split(',').map((label) => label.trim()).filter(Boolean);
  const visibleAmenities = showAllFacilities ? amenities : amenities.slice(0, 6);
  const dateSummary = `${shortMonths[checkIn.month]} ${checkIn.day} – ${shortMonths[checkOut.month]} ${checkOut.day} · ${nights} ${nights === 1 ? 'night' : 'nights'}`;

  function shareHotel() {
    if (hotel) void Share.share({ message: `${hotel.name} — ${hotel.location}` });
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} bounces={false}>
        <View style={styles.page}>
          <View style={styles.hero}>
            <Image source={imageSource(hotel?.photos?.[0] || hotel?.image)} resizeMode="cover" style={styles.heroImage} />
            <Pressable
              accessibilityLabel="Go back"
              accessibilityRole="button"
              onPress={() => router.back()}
              style={[styles.heroAction, styles.backAction, { top: insets.top + 12 }]}>
              <Icon source="arrow-left" size={24} color={tc.fg.neutral[0]} />
            </Pressable>
            <Pressable
              accessibilityLabel="Share hotel"
              accessibilityRole="button"
              onPress={shareHotel}
              style={[styles.heroAction, styles.shareAction, { top: insets.top + 12 }]}>
              <Icon source="share-variant-outline" size={21} color={tc.fg.neutral[0]} />
            </Pressable>
            <Pressable accessibilityRole="button" style={styles.photosButton}
              onPress={() => router.push({ pathname: '/hotel-photos', params: { hotelId } })}>
              <Icon source="magnify" size={20} color={tc.fg.neutral[0]} />
              <Text style={styles.photosLabel}>View all {hotel?.photos?.length || 0} photos</Text>
            </Pressable>
          </View>

          <View style={styles.content}>
            <View style={styles.hotelIntro}>
              <View style={styles.hotelTitleRow}>
                <View style={styles.hotelCopy}>
                  <Text style={styles.hotelType}>HOTEL</Text>
                  <Text style={styles.hotelName}>{hotel?.name || 'Stay'}</Text>
                </View>
                <View style={styles.escrowBadge}>
                  <Icon source="shield-check-outline" size={17} color={tc.fg.neutral[0]} />
                  <Text style={styles.escrowBadgeText}>Escrow</Text>
                </View>
              </View>
              <View style={styles.addressRow}>
                <Icon source="map-marker-outline" size={18} color={tc.fg.neutral[400]} />
                <Text style={styles.address}>{hotel?.location || ''}</Text>
              </View>
            </View>

            <View style={styles.escrowNotice}>
              <Icon source="shield-check-outline" size={20} color={tc.fg.navy[700]} />
              <View style={styles.escrowNoticeCopy}>
                <Text style={styles.escrowNoticeTitle}>Escrow protected</Text>
                <Text style={styles.escrowNoticeText}>
                  Your payment is held by Airgo and released to {hotel?.name || 'the property'} 1 hour after you check in.
                </Text>
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Facilities at this hotel</Text>
              <View style={styles.amenities}>
                {visibleAmenities.map((amenity) => <AmenityItem key={amenity} icon={amenityIcon(amenity)} label={amenity} />)}
              </View>
              {amenities.length > 6 ? (
                <Pressable accessibilityRole="button" onPress={() => setShowAllFacilities((value) => !value)}>
                  <Text style={styles.link}>{showAllFacilities ? 'Show fewer facilities' : `Show all ${amenities.length} facilities`}</Text>
                </Pressable>
              ) : null}
            </View>

            <View style={styles.section}>
              <View style={styles.roomsTitleRow}>
                <Text style={styles.sectionTitle}>Select a room</Text>
                <Text style={styles.dateSummary}>{dateSummary}</Text>
              </View>
              <View accessibilityRole="radiogroup" style={styles.roomList}>
                {hotel?.rooms.map((room) => (
                  <RoomOptionCard
                    key={room._id}
                    id={room._id} name={room.name} description={room.description || ''}
                    image={imageSource(room.image)} price={room.stayPrice?.total || room.pricePerNight}
                    roomsLeft={room.roomsLeft}
                    refundable={isRefundableForDates(room.isRefundable !== false, checkInValue)}
                    nights={nights}
                    selected={selectedRoom?._id === room._id}
                    onSelect={() => setSelectedRoomId(room._id)}
                  />
                ))}
                {isLoading ? <Text>Loading available rooms...</Text> : null}
                {error ? <Text>Could not load this stay. {error.message}</Text> : null}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Location</Text>
              <LocationMapCard address={hotel?.location || ''} />
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.bookingFooter, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <View style={styles.bookingFooterContent}>
          <View>
            <Text style={styles.footerPrice}>{selectedRoom ? money(selectedRoom.stayPrice?.total || selectedRoom.pricePerNight * nights) : 'Select a room'}</Text>
            <Text style={styles.footerTotal}>{selectedRoom ? `total for ${nights} ${nights === 1 ? 'night' : 'nights'}` : 'to see your total'}</Text>
          </View>
          <Button
            disabled={!selectedRoom || selectedRoom.roomsLeft < roomsRequested}
            mode="contained"
            buttonColor={tc.bg.amber[400]}
            textColor={tokens.color.neutral[900]}
            style={styles.continueButton}
            contentStyle={styles.continueButtonContent}
            labelStyle={styles.continueButtonLabel}
            onPress={() => { if (selectedRoom) { selectStay(hotelId, selectedRoom._id);
              router.push({ pathname: '/checkout', params: { roomId: selectedRoom._id } }); } }}>
            Continue
          </Button>
        </View>
      </View>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, backgroundColor: tc.bg.neutral[50] },
  scroll: { flex: 1 },
  scrollContent: { alignItems: 'center', paddingBottom: 108 },
  page: { width: '100%', maxWidth: 390 },
  hero: { width: '100%', height: 329, backgroundColor: tc.bg.neutral[200] },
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
    color: tc.fg.neutral[0],
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 18,
  },
  content: { paddingHorizontal: 16, paddingTop: 16, gap: 24 },
  hotelIntro: { gap: 8 },
  hotelTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  hotelCopy: { flex: 1 },
  hotelType: {
    color: tc.fg.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 10,
    lineHeight: 14,
  },
  hotelName: {
    color: tc.fg.neutral[900],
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
    backgroundColor: tc.bg.navy[700],
  },
  escrowBadgeText: {
    color: tc.fg.neutral[0],
    fontFamily: fontFamily.medium,
    fontSize: 10,
    lineHeight: 14,
  },
  addressRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  address: {
    color: tc.fg.neutral[600],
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
    backgroundColor: tc.bg.navy[50],
  },
  escrowNoticeCopy: { flex: 1, gap: 3 },
  escrowNoticeTitle: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.medium,
    fontSize: 15,
    lineHeight: 21,
  },
  escrowNoticeText: {
    color: tc.fg.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 19,
  },
  section: { gap: 12 },
  sectionTitle: {
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.semibold,
    fontSize: 19,
    lineHeight: 26,
    letterSpacing: -0.2,
  },
  amenities: { flexDirection: 'row', flexWrap: 'wrap' },
  link: {
    color: tc.fg.navy[700],
    fontFamily: fontFamily.medium,
    fontSize: 13,
    lineHeight: 18,
  },
  roomsTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  dateSummary: {
    color: tc.fg.neutral[600],
    fontFamily: fontFamily.regular,
    fontSize: 12,
    lineHeight: 17,
  },
  roomList: { gap: 12 },
  bookingFooter: {
    width: '100%',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: tc.bg.neutral[200],
    backgroundColor: tc.bg.neutral[0],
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
    color: tc.fg.neutral[900],
    fontFamily: fontFamily.semibold,
    fontSize: 18,
    lineHeight: 24,
  },
  footerTotal: {
    color: tc.fg.neutral[400],
    fontFamily: fontFamily.regular,
    fontSize: 12,
    lineHeight: 17,
  },
  continueButton: { width: 120, borderRadius: tokens.radius.small },
  continueButtonContent: { height: 52 },
  continueButtonLabel: { fontFamily: fontFamily.medium, fontSize: 16, lineHeight: 22 },
}));
