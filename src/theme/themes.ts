import { DarkTheme as NavigationDarkTheme, DefaultTheme as NavigationDefaultTheme } from 'expo-router';
import { MD3DarkTheme, MD3LightTheme, type MD3Theme } from 'react-native-paper';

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
    primary: tokens.color.navy[200],
    onPrimary: tokens.color.navy[900],
    primaryContainer: tokens.color.navy[600],
    onPrimaryContainer: tokens.color.navy[50],
    secondary: tokens.color.amber[300],
    background: tokens.color.neutral[900],
    surface: '#242422',
    surfaceVariant: '#343431',
    onSurface: tokens.color.neutral[50],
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
