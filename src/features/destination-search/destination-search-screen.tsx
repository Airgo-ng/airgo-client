import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Linking, Pressable, ScrollView, View } from 'react-native';
import { ActivityIndicator, Text } from 'react-native-paper';

import { PopularCities } from '@/features/destination-search/components/popular-cities';
import { SearchHeader } from '@/features/destination-search/components/search-header';
import { SuggestionRow } from '@/features/destination-search/components/suggestion-row';
import { createRideLocationSessionToken, locationAttribution, rideLocationsApi } from '@/features/rides/ride-locations-api';
import { ApiError, ApiNetworkError, ApiTimeoutError } from '@/lib/api-client';
import { useStaySearchStore } from '@/store/stay-search-store';
import { staysApi } from '@/features/stays/stays-api';
import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

export function DestinationSearchScreen() {
  const tc = useColors();
  const styles = useStyles();
  const savedDestination = useStaySearchStore((state) => state.destination);
  const setDestination = useStaySearchStore((state) => state.setDestination);
  const [query, setQuery] = useState(savedDestination);
  const [debouncedQuery, setDebouncedQuery] = useState(savedDestination);
  // One Google search session per visit to this screen keeps Places billing per-session.
  const [sessionToken] = useState(createRideLocationSessionToken);

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => clearTimeout(timeout);
  }, [query]);

  const search = useQuery({
    queryKey: ['stay-location-suggestions', sessionToken, debouncedQuery],
    queryFn: ({ signal }) => rideLocationsApi.autocomplete(debouncedQuery, { sessionToken, signal }),
    enabled: debouncedQuery.length >= 2,
    gcTime: 0,
  });
  const popular = useQuery({ queryKey: ['popular-cities'], queryFn: staysApi.popularCities });
  const suggestions = search.data?.suggestions ?? [];

  function selectDestination(destination: string) {
    setDestination(destination);
    router.back();
  }

  function submitQuery() {
    const destination = query.trim();
    if (destination) selectDestination(destination);
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} bounces={false} keyboardShouldPersistTaps="handled">
      <StatusBar style={tc.dark ? "light" : "dark"} />
      <SearchHeader
        query={query}
        onBack={() => router.back()}
        onChangeQuery={setQuery}
        onSubmit={submitQuery}
      />
      {search.isFetching ? (
        <View style={styles.statusRow}>
          <ActivityIndicator size={20} color={tc.fg.navy[700]} />
          <Text style={styles.statusText}>Searching destinations…</Text>
        </View>
      ) : null}
      {search.isError ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {readableError(search.error)}
        </Text>
      ) : null}
      {suggestions.map((suggestion) => (
        <SuggestionRow
          key={suggestion.placeId}
          icon="city-variant-outline"
          title={suggestion.title} subtitle={suggestion.subtitle}
          onPress={() => selectDestination(suggestion.title)}
        />
      ))}
      {suggestions.length > 0 ? (
        <Pressable
          accessibilityRole="link"
          onPress={() => void Linking.openURL(locationAttribution.url)}
          style={styles.attribution}
        >
          <Text style={styles.attributionText}>{locationAttribution.label}</Text>
        </Pressable>
      ) : null}
      {debouncedQuery.length >= 2 && !search.isFetching && !search.isError && suggestions.length === 0 ? (
        <Text style={styles.empty}>No destinations found.</Text>
      ) : null}
      <PopularCities cities={popular.data?.map((item) => item.city) || []} onSelect={selectDestination} />
    </ScrollView>
  );
}

function readableError(error: unknown) {
  return error instanceof ApiError || error instanceof ApiNetworkError || error instanceof ApiTimeoutError
    ? error.message
    : 'Could not load destination suggestions. Please try again.';
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, backgroundColor: tc.bg.neutral[0] },
  content: { flexGrow: 1, backgroundColor: tc.bg.neutral[0] },
  statusRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 18 },
  statusText: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 13 },
  error: {
    paddingHorizontal: 16, paddingVertical: 10, color: tc.fg.danger,
    backgroundColor: tc.bg.amber[50], fontFamily: fontFamily.regular, fontSize: 12, lineHeight: 18,
  },
  empty: { padding: 24, textAlign: 'center', color: tc.fg.neutral[600], fontFamily: fontFamily.regular },
  attribution: { alignItems: 'flex-end', paddingHorizontal: 17, paddingVertical: 10 },
  attributionText: { color: tc.fg.neutral[500], fontFamily: fontFamily.regular, fontSize: 10, lineHeight: 14 },
}));
