import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

const cities = ['Abuja', 'Lagos', 'Port Harcourt', 'Ibadan'];

type PopularCitiesProps = { onSelect: (city: string) => void };

export function PopularCities({ onSelect }: PopularCitiesProps) {
  return (
    <View>
      <View style={styles.titleRow}><Text style={styles.title}>Popular cities</Text></View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.list}>
        {cities.map((city) => (
          <Pressable
            key={city}
            accessibilityRole="button"
            onPress={() => onSelect(city)}
            style={({ pressed }) => [styles.chip, pressed && styles.chipPressed]}>
            <Text style={styles.chipText}>{city}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}


const styles = StyleSheet.create({
  titleRow: { width: '100%', height: 44, paddingTop: 18, paddingBottom: 8, paddingHorizontal: 16 },
  title: { color: tokens.color.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 18 },
  list: { height: 58, alignItems: 'flex-start', gap: 8, paddingHorizontal: 16, paddingBottom: 24 },
  chip: {
    height: 34, alignItems: 'center', justifyContent: 'center', gap: 5,
    paddingVertical: 8, paddingHorizontal: 12, borderRadius: tokens.radius.pill,
    borderWidth: 1, borderColor: tokens.color.neutral[200], backgroundColor: tokens.color.neutral[0],
  },
  chipPressed: { backgroundColor: tokens.color.neutral[50] },
  chipText: {
    color: tokens.color.neutral[900], fontFamily: fontFamily.regular,
    fontSize: 13, lineHeight: 18, letterSpacing: 0,
  },
});
