import { Pressable, ScrollView, View } from 'react-native';
import { Text } from 'react-native-paper';

import { tokens } from '@/theme/tokens';

import { makeStyles } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

type PopularCitiesProps = { cities: string[]; onSelect: (city: string) => void };

export function PopularCities({ cities, onSelect }: PopularCitiesProps) {
  const styles = useStyles();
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


const useStyles = makeStyles((tc) => ({
  titleRow: { width: '100%', height: 44, paddingTop: 18, paddingBottom: 8, paddingHorizontal: 16 },
  title: { color: tc.fg.neutral[600], fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 18 },
  list: { height: 58, alignItems: 'flex-start', gap: 8, paddingHorizontal: 16, paddingBottom: 24 },
  chip: {
    height: 34, alignItems: 'center', justifyContent: 'center', gap: 5,
    paddingVertical: 8, paddingHorizontal: 12, borderRadius: tokens.radius.pill,
    borderWidth: 1, borderColor: tc.bg.neutral[200], backgroundColor: tc.bg.neutral[0],
  },
  chipPressed: { backgroundColor: tc.bg.neutral[50] },
  chipText: {
    color: tc.fg.neutral[900], fontFamily: fontFamily.regular,
    fontSize: 13, lineHeight: 18, letterSpacing: 0,
  },
}));
