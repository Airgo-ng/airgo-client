import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { useTheme } from 'react-native-paper';

import { darkColors, lightColors, type ThemeColors } from '@/theme/palette';

/** Colours for the active light/dark theme. */
export function useColors(): ThemeColors {
  return useTheme().dark ? darkColors : lightColors;
}

/**
 * Theme-aware replacement for a module-level `StyleSheet.create`.
 *
 *   const useStyles = makeStyles((tc) => ({ title: { color: tc.fg.neutral[900] } }));
 *   function Screen() { const styles = useStyles(); ... }
 */
export function makeStyles<T extends StyleSheet.NamedStyles<T>>(factory: (tc: ThemeColors) => T) {
  return function useStyles(): T {
    const tc = useColors();
    return useMemo(() => StyleSheet.create(factory(tc)), [tc]);
  };
}
