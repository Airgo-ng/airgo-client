import { type PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Appbar, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { tokens } from '@/theme/tokens';

type ScreenProps = PropsWithChildren<{
  title?: string;
  onBack?: () => void;
  scroll?: boolean;
}>;

export function Screen({ children, title, onBack, scroll = true }: ScreenProps) {
  const theme = useTheme();
  const content = <View style={styles.content}>{children}</View>;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      {title ? (
        <Appbar.Header elevated={false} style={{ backgroundColor: theme.colors.background }}>
          {onBack ? <Appbar.BackAction onPress={onBack} /> : null}
          <Appbar.Content title={title} titleStyle={styles.title} />
        </Appbar.Header>
      ) : null}
      {scroll ? (
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          {content}
        </ScrollView>
      ) : content}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  scrollContent: { flexGrow: 1, alignItems: 'center' },
  content: {
    width: '100%', maxWidth: tokens.contentWidth, flexGrow: 1, padding: tokens.spacing.lg,
  },
  title: { fontWeight: '700' },
});
