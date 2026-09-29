import { type PropsWithChildren } from 'react';
import { Pressable, View } from 'react-native';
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
  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <Pressable accessibilityRole="button" accessibilityLabel="Close" disabled={!onClose}
        onPress={onClose} style={styles.backdrop} />
      <View style={[styles.sheet, { minHeight, paddingBottom: Math.max(16, insets.bottom) }]}>
        <View style={styles.handle} />
        {children}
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
  handle: {
    width: 36, height: 4, alignSelf: 'center', marginBottom: 11,
    borderRadius: tokens.radius.pill, backgroundColor: tc.bg.neutral[200],
  },
}));
