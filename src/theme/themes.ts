import { DarkTheme as NavigationDarkTheme, DefaultTheme as NavigationDefaultTheme } from 'expo-router';
import { MD3DarkTheme, MD3LightTheme, type MD3Theme } from 'react-native-paper';

import { darkColors } from '@/theme/palette';
import { tokens } from '@/theme/tokens';

export const lightTheme: MD3Theme = {
  ...MD3LightTheme,
  roundness: tokens.radius.small,
  colors: {
    ...MD3LightTheme.colors,
    primary: tokens.color.navy[700],
    onPrimary: tokens.color.neutral[0],
    primaryContainer: tokens.color.navy[50],
    onPrimaryContainer: tokens.color.navy[700],
    secondary: tokens.color.amber[400],
    secondaryContainer: tokens.color.amber[100],
    background: tokens.color.neutral[50],
    surface: tokens.color.neutral[0],
    surfaceVariant: tokens.color.neutral[100],
    onSurface: tokens.color.neutral[900],
    onSurfaceVariant: tokens.color.neutral[600],
    outline: tokens.color.neutral[200],
    error: tokens.color.danger,
  },
};

export const darkTheme: MD3Theme = {
  ...MD3DarkTheme,
  roundness: tokens.radius.small,
  colors: {
    ...MD3DarkTheme.colors,
    primary: darkColors.fg.navy[700],
    onPrimary: tokens.color.navy[900],
    primaryContainer: darkColors.bg.navy[50],
    onPrimaryContainer: darkColors.fg.navy[50],
    secondary: tokens.color.amber[400],
    secondaryContainer: darkColors.bg.amber[100],
    background: darkColors.bg.neutral[50],
    surface: darkColors.bg.neutral[0],
    surfaceVariant: darkColors.bg.neutral[100],
    onSurface: darkColors.fg.neutral[900],
    onSurfaceVariant: darkColors.fg.neutral[600],
    outline: darkColors.bg.neutral[200],
    outlineVariant: darkColors.bg.neutral[200],
    error: darkColors.fg.danger,
  },
};

export function createNavigationTheme(theme: MD3Theme): typeof NavigationDefaultTheme {
  const base = theme.dark ? NavigationDarkTheme : NavigationDefaultTheme;
  return {
    ...base,
    dark: theme.dark,
    colors: {
      ...base.colors,
      primary: theme.colors.primary,
      background: theme.colors.background,
      card: theme.colors.surface,
      text: theme.colors.onSurface,
      border: theme.colors.outlineVariant,
      notification: theme.colors.error,
    },
  };
}
