import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Linking, Pressable, ScrollView, View } from 'react-native';
import { ActivityIndicator, Icon, Text } from 'react-native-paper';

import { SearchHeader } from '@/features/destination-search/components/search-header';
import {
  createRideLocationSessionToken,
  locationAttribution,
  rideLocationsApi,
  type RidePlaceSuggestion,
} from '@/features/rides/ride-locations-api';
import { useCurrentRideLocation } from '@/features/rides/use-current-ride-location';
import { ApiError, ApiNetworkError, ApiTimeoutError } from '@/lib/api-client';
import { useRideStore } from '@/store/ride-store';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

export function RideDestinationSearchScreen() {
  const tc = useColors();
  const styles = useStyles();
  const pickup = useRideStore((state) => state.pickup);
  const pickupLocation = useRideStore((state) => state.pickupLocation);
  const savedDropoff = useRideStore((state) => state.dropoff);
  const setDropoffLocation = useRideStore((state) => state.setDropoffLocation);
  const setPickupLocation = useRideStore((state) => state.setPickupLocation);
  // Opened with ?field=pickup (tapping the pickup on the ride home) the search sets the pickup instead.
  const params = useLocalSearchParams<{ field?: string }>();
  const openedForPickup = params.field === 'pickup';
  const [field, setField] = useState<'pickup' | 'dropoff'>(openedForPickup ? 'pickup' : 'dropoff');
  const [query, setQuery] = useState(openedForPickup ? '' : savedDropoff);
  const [debouncedQuery, setDebouncedQuery] = useState(openedForPickup ? '' : savedDropoff);
  const [selectingPlaceId, setSelectingPlaceId] = useState<string>();
  const [message, setMessage] = useState<string>();
  const [sessionToken] = useState(createRideLocationSessionToken);
  const currentLocation = useCurrentRideLocation({ auto: !pickupLocation });

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => clearTimeout(timeout);
  }, [query]);

  const search = useQuery({
    queryKey: [
      'ride-location-suggestions',
      sessionToken,
      debouncedQuery,
      pickupLocation?.latitude,
      pickupLocation?.longitude,
    ],
    queryFn: ({ signal }) => rideLocationsApi.autocomplete(debouncedQuery, {
      location: pickupLocation ? {
        latitude: pickupLocation.latitude,
        longitude: pickupLocation.longitude,
      } : undefined,
      sessionToken,
      signal,
    }),
    enabled: debouncedQuery.length >= 2,
    gcTime: 0,
  });

  const suggestions = search.data?.suggestions ?? [];

  async function selectDestination(destination: RidePlaceSuggestion) {
    if (selectingPlaceId) return;
    setMessage(undefined);
    setSelectingPlaceId(destination.placeId);
    try {
      const details = await rideLocationsApi.placeDetails(destination.placeId, sessionToken);
      const place = {
        label: destination.title,
        address: details.address || [destination.title, destination.subtitle].filter(Boolean).join(', '),
        latitude: details.latitude,
        longitude: details.longitude,
        placeId: details.placeId,
      };
      if (field === 'pickup') {
        setPickupLocation(place);
        if (openedForPickup) {
          router.back();
        } else {
          setField('dropoff');
          setQuery(savedDropoff);
        }
        return;
      }
      setDropoffLocation(place);
      router.replace('/choose-car');
    } catch (error) {
      setMessage(readableError(error, 'We could not load that location. Please try again.'));
    } finally {
      setSelectingPlaceId(undefined);
    }
  }

  async function handleCurrentLocation() {
    if (currentLocation.locating) return;
    const located = await currentLocation.refresh();
    if (located && field === 'pickup') {
      if (openedForPickup) router.back();
      else { setField('dropoff'); setQuery(savedDropoff); }
    }
  }

  function editPickup() {
    setField('pickup');
    setQuery('');
    setMessage(undefined);
  }

  const showPrompt = query.trim().length < 2;
  const showNoResults = !showPrompt && !search.isFetching && !search.isError && suggestions.length === 0;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled" bounces={false}>
      <StatusBar style={tc.dark ? "light" : "dark"} />
      <SearchHeader query={query} placeholder={field === 'pickup' ? 'Search pickup location' : 'Where to?'} onBack={() => router.back()}
        onChangeQuery={(value) => { setQuery(value); setMessage(undefined); }}
        onSubmit={() => { if (suggestions[0]) void selectDestination(suggestions[0]); }} />
      <View style={[styles.pickupRow, field === 'pickup' && styles.pickupRowEditing]}>
        <View style={styles.pickupDot} />
        <Pressable accessibilityRole="button" accessibilityLabel="Change pickup location"
          onPress={editPickup} style={styles.pickupCopy}>
          <Text style={styles.pickupLabel}>{field === 'pickup' ? 'PICKUP · TYPE A NEW ADDRESS ABOVE' : 'PICKUP · TAP TO CHANGE'}</Text>
          <Text numberOfLines={1} style={styles.pickupValue}>{pickup || 'Set pickup location'}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Use my current location as pickup"
          disabled={currentLocation.locating} hitSlop={10} onPress={() => void handleCurrentLocation()}>
          {currentLocation.locating ? <ActivityIndicator size={18} color={tc.fg.navy[700]} />
            : <Text style={styles.change}>Use current</Text>}
        </Pressable>
      </View>
      {message || currentLocation.error ? (
        <Text accessibilityRole="alert" style={styles.message}>{message || currentLocation.error}</Text>
      ) : null}
      {search.isFetching ? <View style={styles.statusRow}>
        <ActivityIndicator size={20} color={tc.fg.navy[700]} />
        <Text style={styles.statusText}>Searching locations…</Text>
      </View> : null}
      {search.isError ? <Text accessibilityRole="alert" style={styles.message}>
        {readableError(search.error, 'Location search is unavailable. Please try again.')}
      </Text> : null}
      {suggestions.map((destination) => (
        <Pressable key={destination.placeId} accessibilityRole="button"
          disabled={Boolean(selectingPlaceId)} onPress={() => void selectDestination(destination)}
          style={({ pressed }) => [styles.destinationRow, pressed && styles.pressed]}>
          <Icon source="map-marker-outline" size={23} color={tc.fg.neutral[600]} />
          <View style={styles.destinationCopy}>
            <HighlightedTitle title={destination.title} query={query} />
            {destination.subtitle ? <Text style={styles.subtitle}>{destination.subtitle}</Text> : null}
          </View>
          {selectingPlaceId === destination.placeId
            ? <ActivityIndicator size={19} color={tc.fg.navy[700]} /> : null}
        </Pressable>
      ))}
      {suggestions.length > 0 ? (
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={locationAttribution.label}
          onPress={() => void Linking.openURL(locationAttribution.url)}
          style={styles.attribution}
        >
          <Text style={styles.attributionText}>{locationAttribution.label}</Text>
        </Pressable>
      ) : null}
      {showPrompt ? <Text style={styles.empty}>Enter at least two letters to search.</Text> : null}
      {showNoResults ? <Text style={styles.empty}>No locations found.</Text> : null}
    </ScrollView>
  );
}

function HighlightedTitle({ query, title }: { query: string; title: string }) {
  const styles = useStyles();
  const match = query.trim();
  const matchIndex = match ? title.toLowerCase().indexOf(match.toLowerCase()) : -1;
  if (matchIndex < 0) {
    const firstSpace = title.indexOf(' ');
    const splitAt = firstSpace < 0 ? title.length : firstSpace;
    return <Text style={styles.title}><Text style={styles.titleMatch}>{title.slice(0, splitAt)}</Text>{title.slice(splitAt)}</Text>;
  }
  return <Text style={styles.title}>{title.slice(0, matchIndex)}<Text style={styles.titleMatch}>
    {title.slice(matchIndex, matchIndex + match.length)}
  </Text>{title.slice(matchIndex + match.length)}</Text>;
}

function readableError(error: unknown, fallback: string) {
  return error instanceof ApiError || error instanceof ApiNetworkError || error instanceof ApiTimeoutError
    ? error.message
    : fallback;
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, backgroundColor: tc.bg.neutral[0] },
  content: { flexGrow: 1, backgroundColor: tc.bg.neutral[0] },
  pickupRow: {
    minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16,
    borderBottomWidth: 1, borderBottomColor: tc.bg.neutral[200],
  },
  pickupDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: tc.bg.success[600] },
  pickupCopy: { flex: 1 },
  pickupRowEditing: { backgroundColor: tc.bg.navy[50] },
  pickupLabel: { color: tc.fg.neutral[400], fontFamily: fontFamily.medium, fontSize: 10, lineHeight: 15 },
  pickupValue: { color: tc.fg.neutral[900], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  change: { color: tc.fg.navy[700], fontFamily: fontFamily.medium, fontSize: 12, lineHeight: 18 },
  destinationRow: {
    minHeight: 67, flexDirection: 'row', alignItems: 'flex-start', gap: 12,
    paddingHorizontal: 17, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: tc.bg.neutral[200],
  },
  destinationCopy: { flex: 1, gap: 3 },
  title: { color: tc.fg.neutral[900], fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 22 },
  titleMatch: { color: tc.fg.neutral[900], fontFamily: fontFamily.bold },
  subtitle: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  pressed: { backgroundColor: tc.bg.neutral[50] },
  empty: { padding: 24, textAlign: 'center', color: tc.fg.neutral[600], fontFamily: fontFamily.regular },
  message: {
    paddingHorizontal: 16, paddingVertical: 10, color: tc.fg.danger,
    backgroundColor: tc.bg.amber[50], fontFamily: fontFamily.regular, fontSize: 12, lineHeight: 18,
  },
  statusRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 18 },
  statusText: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 13 },
  attribution: {
    alignItems: 'flex-end', paddingHorizontal: 17, paddingVertical: 10,
  },
  attributionText: { color: '#5E5E5E', fontFamily: fontFamily.regular, fontSize: 12, lineHeight: 16 },
}));
