import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet } from 'react-native';

import { CurrentLocationRow } from '@/features/destination-search/components/current-location-row';
import { PopularCities } from '@/features/destination-search/components/popular-cities';
import { SearchHeader } from '@/features/destination-search/components/search-header';
import { SuggestionRow } from '@/features/destination-search/components/suggestion-row';
import { tokens } from '@/theme/tokens';

const suggestions = [
  { icon: 'city-variant-outline', title: 'Abuja', subtitle: 'Federal Capital Territory' },
  { icon: 'map-marker-outline', title: 'Abuja Municipal', subtitle: 'Abuja' },
  { icon: 'bed-outline', title: 'Abuja Continental Hotel', subtitle: 'Wuse 2, Abuja · Hotel' },
  { icon: 'city-variant-outline', title: 'Abuja Legislative Quarters', subtitle: 'Apo, Abuja' },
] as const;

export function DestinationSearchScreen() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} bounces={false} keyboardShouldPersistTaps="handled">
      <StatusBar style="dark" />
      <SearchHeader onBack={() => router.back()} />
      <CurrentLocationRow />
      {suggestions.map((suggestion) => <SuggestionRow key={suggestion.title} {...suggestion} />)}
      <PopularCities />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.color.neutral[0] },
  content: { flexGrow: 1, backgroundColor: tokens.color.neutral[0] },
});
