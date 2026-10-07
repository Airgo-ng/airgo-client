import { type PropsWithChildren } from 'react';
import { ScrollView, View } from 'react-native';
import { Appbar, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { tokens } from '@/theme/tokens';

import { makeStyles } from '@/theme/use-colors';

type ScreenProps = PropsWithChildren<{
  title?: string;
  onBack?: () => void;
  scroll?: boolean;
}>;

export function Screen({ children, title, onBack, scroll = true }: ScreenProps) {
  const styles = useStyles();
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

const useStyles = makeStyles(() => ({
  safeArea: { flex: 1 },
  scrollContent: { flexGrow: 1, alignItems: 'center' },
  content: {
    width: '100%', maxWidth: tokens.contentWidth, flexGrow: 1, padding: tokens.spacing.lg, gap: tokens.spacing.md,
  },
  title: { fontWeight: '700' },
}));
