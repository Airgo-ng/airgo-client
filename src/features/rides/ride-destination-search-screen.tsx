import { useQuery } from '@tanstack/react-query';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Icon, Text } from 'react-native-paper';

import { SearchHeader } from '@/features/destination-search/components/search-header';
import { locationsApi, type PlaceSuggestion } from '@/features/rides/locations-api';
import { ApiError } from '@/lib/api-client';
import { useRideStore } from '@/store/ride-store';
import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

function createSessionToken() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 14)}`;
}

export function RideDestinationSearchScreen() {
  const pickup = useRideStore((state) => state.pickup);
  const pickupLocation = useRideStore((state) => state.pickupLocation);
  const savedDropoff = useRideStore((state) => state.dropoff);
  const setDropoffLocation = useRideStore((state) => state.setDropoffLocation);
  const setPickupLocation = useRideStore((state) => state.setPickupLocation);
  const [query, setQuery] = useState(savedDropoff);
  const [debouncedQuery, setDebouncedQuery] = useState(savedDropoff);
  const [sessionToken, setSessionToken] = useState(createSessionToken);
  const [selectingPlaceId, setSelectingPlaceId] = useState<string>();
  const [locating, setLocating] = useState(false);
  const [message, setMessage] = useState<string>();

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => clearTimeout(timeout);
  }, [query]);

  const search = useQuery({
    queryKey: ['ride-location-suggestions', debouncedQuery, pickupLocation?.latitude, pickupLocation?.longitude],
    queryFn: ({ signal }) => locationsApi.autocomplete(
      debouncedQuery,
      sessionToken,
      pickupLocation ? {
        latitude: pickupLocation.latitude,
        longitude: pickupLocation.longitude,
      } : undefined,
      signal,
    ),
    enabled: debouncedQuery.length >= 2,
    staleTime: 30_000,
  });

  const suggestions = search.data?.suggestions ?? [];

  async function selectDestination(destination: PlaceSuggestion) {
    if (selectingPlaceId) return;
    setMessage(undefined);
    setSelectingPlaceId(destination.placeId);
    try {
      const place = await locationsApi.placeDetails(destination.placeId, sessionToken);
      setDropoffLocation({
        label: destination.title,
        address: place.address || destination.subtitle,
        latitude: place.latitude,
        longitude: place.longitude,
        placeId: place.placeId,
      });
      setSessionToken(createSessionToken());
      router.replace('/choose-car');
    } catch (error) {
      setMessage(readableError(error, 'We could not load that location. Please try again.'));
    } finally {
      setSelectingPlaceId(undefined);
    }
  }

  async function handleCurrentLocation() {
    if (locating) return;
    setMessage(undefined);
    setLocating(true);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) {
        setMessage('Allow location access to use your current position as the pickup.');
        return;
      }

      const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const [address] = await Location.reverseGeocodeAsync(position.coords);
      const formatted = formatAddress(address);
      setPickupLocation({
        label: formatted.label,
        address: formatted.address,
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });
    } catch {
      setMessage('We could not get your current location. Check location services and try again.');
    } finally {
      setLocating(false);
    }
  }

  const showPrompt = query.trim().length < 2;
  const showNoResults = !showPrompt && !search.isFetching && !search.isError && suggestions.length === 0;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled" bounces={false}>
      <StatusBar style="dark" />
      <SearchHeader query={query} placeholder="Where to?" onBack={() => router.back()}
        onChangeQuery={(value) => { setQuery(value); setMessage(undefined); }}
        onSubmit={() => { if (suggestions[0]) void selectDestination(suggestions[0]); }} />
      <View style={styles.pickupRow}>
        <View style={styles.pickupDot} />
        <View style={styles.pickupCopy}>
          <Text style={styles.pickupLabel}>PICKUP</Text>
          <Text numberOfLines={1} style={styles.pickupValue}>{pickup}</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Use current pickup location"
          disabled={locating} hitSlop={10} onPress={() => void handleCurrentLocation()}>
          {locating ? <ActivityIndicator size={18} color={tokens.color.navy[700]} />
            : <Text style={styles.change}>{pickupLocation ? 'Refresh' : 'Use current'}</Text>}
        </Pressable>
      </View>
      {message ? <Text accessibilityRole="alert" style={styles.message}>{message}</Text> : null}
      {search.isFetching ? <View style={styles.statusRow}>
        <ActivityIndicator size={20} color={tokens.color.navy[700]} />
        <Text style={styles.statusText}>Searching locations…</Text>
      </View> : null}
      {search.isError ? <Text accessibilityRole="alert" style={styles.message}>
        {readableError(search.error, 'Location search is unavailable. Please try again.')}
      </Text> : null}
      {suggestions.map((destination) => (
        <Pressable key={destination.placeId} accessibilityRole="button"
          disabled={Boolean(selectingPlaceId)} onPress={() => void selectDestination(destination)}
          style={({ pressed }) => [styles.destinationRow, pressed && styles.pressed]}>
          <Icon source="map-marker-outline" size={23} color={tokens.color.neutral[600]} />
          <View style={styles.destinationCopy}>
            <HighlightedTitle title={destination.title} query={query} />
            {destination.subtitle ? <Text style={styles.subtitle}>{destination.subtitle}</Text> : null}
          </View>
          {selectingPlaceId === destination.placeId
            ? <ActivityIndicator size={19} color={tokens.color.navy[700]} /> : null}
        </Pressable>
      ))}
      {showPrompt ? <Text style={styles.empty}>Enter at least two letters to search.</Text> : null}
      {showNoResults ? <Text style={styles.empty}>No locations found.</Text> : null}
    </ScrollView>
  );
}

function HighlightedTitle({ query, title }: { query: string; title: string }) {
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

function formatAddress(address?: Location.LocationGeocodedAddress) {
  if (!address) return { label: 'Current location', address: 'Current location' };
  const main = address.name || address.street || address.district || address.city || 'Current location';
  const area = address.district || address.subregion || address.city || address.region;
  const label = area && area !== main ? `${main}, ${area}` : main;
  const fullAddress = [address.name, address.street, address.district, address.city, address.region]
    .filter((value, index, values): value is string => Boolean(value) && values.indexOf(value) === index)
    .join(', ');
  return { label, address: fullAddress || label };
}

function readableError(error: unknown, fallback: string) {
  return error instanceof ApiError ? error.message : fallback;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.neutral[0] },
  content: { flexGrow: 1, backgroundColor: tokens.color.neutral[0] },
  pickupRow: {
    minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16,
    borderBottomWidth: 1, borderBottomColor: tokens.color.neutral[200],
  },
  pickupDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: tokens.color.success[600] },
  pickupCopy: { flex: 1 },
  pickupLabel: { color: tokens.color.neutral[400], fontFamily: fontFamily.medium, fontSize: 10, lineHeight: 15 },
  pickupValue: { color: tokens.color.neutral[900], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  change: { color: tokens.color.navy[700], fontFamily: fontFamily.medium, fontSize: 12, lineHeight: 18 },
  destinationRow: {
    minHeight: 67, flexDirection: 'row', alignItems: 'flex-start', gap: 12,
    paddingHorizontal: 17, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: tokens.color.neutral[200],
  },
  destinationCopy: { flex: 1, gap: 3 },
  title: { color: tokens.color.neutral[900], fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 22 },
  titleMatch: { color: tokens.color.neutral[900], fontFamily: fontFamily.bold },
  subtitle: { color: tokens.color.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  pressed: { backgroundColor: tokens.color.neutral[50] },
  empty: { padding: 24, textAlign: 'center', color: tokens.color.neutral[600], fontFamily: fontFamily.regular },
  message: {
    paddingHorizontal: 16, paddingVertical: 10, color: tokens.color.danger,
    backgroundColor: tokens.color.amber[50], fontFamily: fontFamily.regular, fontSize: 12, lineHeight: 18,
  },
  statusRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 18 },
  statusText: { color: tokens.color.neutral[600], fontFamily: fontFamily.regular, fontSize: 13 },
});
