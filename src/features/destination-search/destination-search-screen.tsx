import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ScrollView, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';

import { PopularCities } from '@/features/destination-search/components/popular-cities';
import { SearchHeader } from '@/features/destination-search/components/search-header';
import { SuggestionRow } from '@/features/destination-search/components/suggestion-row';
import { useStaySearchStore } from '@/store/stay-search-store';
import { useBookingStore } from '@/store/booking-store';
import { staysApi } from '@/features/stays/stays-api';
import { tokens } from '@/theme/tokens';

export function DestinationSearchScreen() {
  const selectStay = useBookingStore((state) => state.selectStay);
  const savedDestination = useStaySearchStore((state) => state.destination);
  const setDestination = useStaySearchStore((state) => state.setDestination);
  const [query, setQuery] = useState(savedDestination);
  const { data, error } = useQuery({ queryKey: ['destination-suggest', query.trim()],
    queryFn: () => staysApi.suggestions(query.trim()), enabled: query.trim().length >= 2 });
  const popular = useQuery({ queryKey: ['popular-cities'], queryFn: staysApi.popularCities });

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
      <StatusBar style="dark" />
      <SearchHeader
        query={query}
        onBack={() => router.back()}
        onChangeQuery={setQuery}
        onSubmit={submitQuery}
      />
      {error ? <Text>Could not load suggestions. {error.message}</Text> : null}
      {data?.suggestions.map((suggestion) => (
        <SuggestionRow
          key={`${suggestion.type}-${suggestion.id || suggestion.title}`}
          icon={suggestion.type === 'stay' ? 'bed-outline' : 'city-variant-outline'}
          title={suggestion.title} subtitle={suggestion.subtitle}
          onPress={() => { if (suggestion.type === 'stay' && suggestion.id) {
            selectStay(suggestion.id); router.push({ pathname: '/hotel-details', params: { hotelId: suggestion.id } });
          } else selectDestination(suggestion.title); }}
        />
      ))}
      <PopularCities cities={popular.data?.map((item) => item.city) || []} onSelect={selectDestination} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.neutral[0] },
  content: { flexGrow: 1, backgroundColor: tokens.color.neutral[0] },
});
