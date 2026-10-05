import { type PropsWithChildren } from 'react';
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { tokens } from '@/theme/tokens';

import { makeStyles } from '@/theme/use-colors';

type RideBottomSheetProps = PropsWithChildren<{
  minHeight: number;
  onClose?: () => void;
}>;

export function RideBottomSheet({ children, minHeight, onClose }: RideBottomSheetProps) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { height: screenHeight } = useWindowDimensions();
  // On short phones the sheet never grows past 92% of the screen; its content scrolls instead.
  const sheetMinHeight = Math.min(minHeight, Math.round(screenHeight * 0.8));
  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <Pressable accessibilityRole="button" accessibilityLabel="Close" disabled={!onClose}
        onPress={onClose} style={styles.backdrop} />
      <View style={[styles.sheet, { minHeight: sheetMinHeight, maxHeight: '92%', paddingBottom: Math.max(16, insets.bottom) }]}>
        <View style={styles.handle} />
        <ScrollView bounces={false} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      </View>
    </View>
  );
}

const useStyles = makeStyles((tc) => ({
  screen: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(5, 5, 12, 0.96)' },
  backdrop: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
  sheet: {
    width: '100%', maxWidth: 390, alignSelf: 'center', paddingHorizontal: 16, paddingTop: 12,
    borderTopLeftRadius: tokens.radius.large, borderTopRightRadius: tokens.radius.large,
    backgroundColor: tc.bg.neutral[0],
  },
  content: { flexGrow: 1 },
  handle: {
    width: 36, height: 4, alignSelf: 'center', marginBottom: 11,
    borderRadius: tokens.radius.pill, backgroundColor: tc.bg.neutral[200],
  },
}));
