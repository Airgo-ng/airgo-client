import { Pressable, TextInput, View } from 'react-native';
import { Icon } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { tokens } from '@/theme/tokens';

import { makeStyles, useColors } from '@/theme/use-colors';
import { fontFamily } from '@/theme/typography';

type SearchHeaderProps = {
  query: string;
  placeholder?: string;
  onBack: () => void;
  onChangeQuery: (query: string) => void;
  onSubmit: () => void;
};

export function SearchHeader({ onBack, onChangeQuery, onSubmit, placeholder, query }: SearchHeaderProps) {
  const tc = useColors();
  const styles = useStyles();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
      <View style={styles.row}>
        <Pressable accessibilityRole="button" accessibilityLabel="Go back" hitSlop={12} onPress={onBack} style={styles.back}>
          <Icon source="arrow-left" size={24} color={tc.fg.neutral[600]} />
        </Pressable>
        <View style={styles.searchBar}>
          <Icon source="magnify" size={24} color={tc.fg.neutral[600]} />
          <TextInput
            value={query}
            placeholder={placeholder}
            placeholderTextColor={tc.fg.neutral[400]}
            onChangeText={onChangeQuery}
            onSubmitEditing={onSubmit}
            accessibilityLabel="Search destination"
            autoCapitalize="words"
            autoCorrect={false}
            returnKeyType="search"
            selectionColor={tc.fg.navy[700]}
            style={styles.input}
          />
        </View>
      </View>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  header: {
    width: '100%', maxWidth: 390, alignSelf: 'center', backgroundColor: tc.bg.neutral[0],
    paddingHorizontal: 16, paddingBottom: 11, borderBottomWidth: 1, borderBottomColor: tc.bg.neutral[200],
  },
  row: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 16 },
  back: { width: 24, height: 45, alignItems: 'center', justifyContent: 'center' },
  searchBar: {
    flex: 1, maxWidth: 318, height: 45, flexDirection: 'row', alignItems: 'center', gap: 9,
    paddingVertical: 12, paddingHorizontal: 12, borderRadius: tokens.radius.small,
    borderWidth: 1.5, borderColor: tc.bg.navy[700],
  },
  input: {
    flex: 1, height: 42, padding: 0, color: tc.fg.neutral[900],
    fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 22, letterSpacing: 0,
  },
}));
