import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Icon, Text } from 'react-native-paper';

import { SearchHeader } from '@/features/destination-search/components/search-header';
import { createRideLocationSessionToken, rideLocationsApi, type RidePlaceSuggestion } from '@/features/rides/ride-locations-api';
import { useCurrentDeliveryLocation } from '@/features/send/use-current-delivery-location';
import { useDeliveryStore } from '@/store/delivery-store';
import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

export function SendDestinationSearchScreen() {
  const pickup = useDeliveryStore((state) => state.pickupLocation);
  const dropoff = useDeliveryStore((state) => state.dropoffLocation);
  const setDropoff = useDeliveryStore((state) => state.setDropoffLocation);
  const setPickup = useDeliveryStore((state) => state.setPickupLocation);
  // Opened with ?field=pickup (tapping the pickup on the Send home) the search sets the pickup instead.
  const params = useLocalSearchParams<{ field?: string }>();
  const openedForPickup = params.field === 'pickup';
  const [field, setField] = useState<'pickup' | 'dropoff'>(openedForPickup ? 'pickup' : 'dropoff');
  const [query, setQuery] = useState(openedForPickup ? '' : dropoff?.label ?? '');
  const [debouncedQuery, setDebouncedQuery] = useState(query);
  const [selecting, setSelecting] = useState<string>();
  const [message, setMessage] = useState<string>();
  const [sessionToken] = useState(createRideLocationSessionToken);
  const currentLocation = useCurrentDeliveryLocation(!pickup);

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => clearTimeout(timeout);
  }, [query]);

  const search = useQuery({
    queryKey: ['send-location-suggestions', sessionToken, debouncedQuery, pickup?.latitude, pickup?.longitude],
    queryFn: ({ signal }) => rideLocationsApi.autocomplete(debouncedQuery, {
      location: pickup ? { latitude: pickup.latitude, longitude: pickup.longitude } : undefined,
      sessionToken,
      signal,
    }),
    enabled: debouncedQuery.length >= 2,
    gcTime: 0,
  });

  async function selectDestination(destination: RidePlaceSuggestion) {
    if (selecting) return;
    setSelecting(destination.placeId);
    setMessage(undefined);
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
        setPickup(place);
        if (openedForPickup) {
          router.back();
        } else {
          setField('dropoff');
          setQuery(dropoff?.label ?? '');
        }
        return;
      }
      setDropoff(place);
      router.back();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'We could not load that location.');
    } finally {
      setSelecting(undefined);
    }
  }

  async function pickCurrentLocation() {
    const located = await currentLocation.refresh();
    if (!located || field !== 'pickup') return;
    if (openedForPickup) router.back();
    else { setField('dropoff'); setQuery(dropoff?.label ?? ''); }
  }

  function editPickup() {
    setField('pickup');
    setQuery('');
    setMessage(undefined);
  }

  const suggestions = search.data?.suggestions ?? [];
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <StatusBar style="dark" />
      <SearchHeader query={query} placeholder={field === 'pickup' ? 'Search pickup location' : 'Where to?'} onBack={() => router.back()}
        onChangeQuery={(value) => { setQuery(value); setMessage(undefined); }}
        onSubmit={() => { if (suggestions[0]) void selectDestination(suggestions[0]); }} />
      <View style={[styles.pickupRow, field === 'pickup' && styles.pickupRowEditing]}>
        <View style={styles.pickupDot} />
        <Pressable accessibilityRole="button" accessibilityLabel="Change pickup location" onPress={editPickup} style={styles.pickupCopy}>
          <Text style={styles.pickupLabel}>{field === 'pickup' ? 'PICKUP · TYPE A NEW ADDRESS ABOVE' : 'PICKUP · TAP TO CHANGE'}</Text>
          <Text numberOfLines={1} style={styles.pickupValue}>{pickup?.label || (currentLocation.locating ? 'Locating you…' : 'Set pickup location')}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Use my current location as pickup"
          disabled={currentLocation.locating} hitSlop={10} onPress={() => void pickCurrentLocation()}>
          {currentLocation.locating ? <ActivityIndicator size={18} /> : <Text style={styles.change}>Use current</Text>}
        </Pressable>
      </View>
      {message || currentLocation.error ? <Text style={styles.error}>{message || currentLocation.error}</Text> : null}
      {search.isFetching ? <ActivityIndicator style={styles.loading} /> : null}
      {search.isError ? <Text style={styles.error}>{search.error instanceof Error ? search.error.message : 'Location search is unavailable.'}</Text> : null}
      {suggestions.map((item) => (
        <Pressable key={item.placeId} disabled={Boolean(selecting)} onPress={() => void selectDestination(item)} style={styles.result}>
          <Icon source="map-marker-outline" size={23} color={tokens.color.neutral[600]} />
          <View style={styles.resultCopy}>
            <Text style={styles.title}>{item.title}</Text>
            {item.subtitle ? <Text style={styles.subtitle}>{item.subtitle}</Text> : null}
          </View>
          {selecting === item.placeId ? <ActivityIndicator size={18} /> : null}
        </Pressable>
      ))}
      {query.trim().length < 2 ? <Text style={styles.empty}>Enter at least two letters to search.</Text> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.neutral[0] },
  content: { flexGrow: 1 },
  pickupRow: { minHeight: 70, flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 24, borderBottomWidth: 1, borderBottomColor: tokens.color.neutral[200] },
  pickupDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: tokens.color.success[600] },
  pickupCopy: { flex: 1 },
  pickupRowEditing: { backgroundColor: tokens.color.navy[50] },
  pickupLabel: { color: tokens.color.neutral[500], fontFamily: fontFamily.medium, fontSize: 10 },
  pickupValue: { color: tokens.color.neutral[900], fontFamily: fontFamily.regular, fontSize: 15 },
  change: { color: tokens.color.navy[700], fontFamily: fontFamily.medium },
  result: { minHeight: 70, flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 24, borderBottomWidth: 1, borderBottomColor: tokens.color.neutral[200] },
  resultCopy: { flex: 1 },
  title: { color: tokens.color.neutral[900], fontFamily: fontFamily.medium, fontSize: 16 },
  subtitle: { color: tokens.color.neutral[500], fontFamily: fontFamily.regular, fontSize: 13 },
  loading: { padding: 20 },
  error: { padding: 16, color: tokens.color.danger, fontFamily: fontFamily.regular },
  empty: { padding: 24, textAlign: 'center', color: tokens.color.neutral[500] },
});
