import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { CurrentLocationRow } from '@/features/destination-search/components/current-location-row';
import { PopularCities } from '@/features/destination-search/components/popular-cities';
import { SearchHeader } from '@/features/destination-search/components/search-header';
import { SuggestionRow } from '@/features/destination-search/components/suggestion-row';
import { useStaySearchStore } from '@/store/stay-search-store';
import { tokens } from '@/theme/tokens';

const suggestions = [
  { icon: 'city-variant-outline', title: 'Abuja', subtitle: 'Federal Capital Territory' },
  { icon: 'map-marker-outline', title: 'Abuja Municipal', subtitle: 'Abuja' },
  { icon: 'bed-outline', title: 'Abuja Continental Hotel', subtitle: 'Wuse 2, Abuja · Hotel' },
  { icon: 'city-variant-outline', title: 'Abuja Legislative Quarters', subtitle: 'Apo, Abuja' },
] as const;

export function DestinationSearchScreen() {
  const savedDestination = useStaySearchStore((state) => state.destination);
  const setDestination = useStaySearchStore((state) => state.setDestination);
  const [query, setQuery] = useState(savedDestination || 'Abu');
  const filteredSuggestions = suggestions.filter(({ title, subtitle }) =>
    `${title} ${subtitle}`.toLowerCase().includes(query.trim().toLowerCase()),
  );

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
      <CurrentLocationRow onPress={() => selectDestination('Current location')} />
      {filteredSuggestions.map((suggestion) => (
        <SuggestionRow
          key={suggestion.title}
          {...suggestion}
          onPress={() => selectDestination(suggestion.title)}
        />
      ))}
      <PopularCities onSelect={selectDestination} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.neutral[0] },
  content: { flexGrow: 1, backgroundColor: tokens.color.neutral[0] },
});
