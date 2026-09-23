import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Icon } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { tokens } from '@/theme/tokens';
import { fontFamily } from '@/theme/typography';

type SearchHeaderProps = {
  query: string;
  placeholder?: string;
  onBack: () => void;
  onChangeQuery: (query: string) => void;
  onSubmit: () => void;
};

export function SearchHeader({ onBack, onChangeQuery, onSubmit, placeholder, query }: SearchHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
      <View style={styles.row}>
        <Pressable accessibilityRole="button" accessibilityLabel="Go back" hitSlop={12} onPress={onBack} style={styles.back}>
          <Icon source="arrow-left" size={24} color={tokens.color.neutral[600]} />
        </Pressable>
        <View style={styles.searchBar}>
          <Icon source="magnify" size={24} color={tokens.color.neutral[600]} />
          <TextInput
            value={query}
            placeholder={placeholder}
            placeholderTextColor={tokens.color.neutral[400]}
            onChangeText={onChangeQuery}
            onSubmitEditing={onSubmit}
            accessibilityLabel="Search destination"
            autoCapitalize="words"
            autoCorrect={false}
            returnKeyType="search"
            selectionColor={tokens.color.navy[700]}
            style={styles.input}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    width: '100%', maxWidth: 390, alignSelf: 'center', backgroundColor: tokens.color.neutral[0],
    paddingHorizontal: 16, paddingBottom: 11, borderBottomWidth: 1, borderBottomColor: tokens.color.neutral[200],
  },
  row: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 16 },
  back: { width: 24, height: 45, alignItems: 'center', justifyContent: 'center' },
  searchBar: {
    flex: 1, maxWidth: 318, height: 45, flexDirection: 'row', alignItems: 'center', gap: 9,
    paddingVertical: 12, paddingHorizontal: 12, borderRadius: tokens.radius.small,
    borderWidth: 1.5, borderColor: tokens.color.navy[700],
  },
  input: {
    flex: 1, height: 42, padding: 0, color: tokens.color.neutral[900],
    fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 22, letterSpacing: 0,
  },
});
