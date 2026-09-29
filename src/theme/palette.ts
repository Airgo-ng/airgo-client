import { tokens } from '@/theme/tokens';

/**
 * Theme-aware colour scales.
 *
 * Every scale has the same shape as `tokens.color`, so screens keep using the
 * Figma primitive names (navy/700, neutral/900, ...). There are two variants:
 *
 *  - `fg` for anything drawn ON a surface: text, icons (`color`, `textColor`...)
 *  - `bg` for surfaces and lines: `backgroundColor`, `borderColor`...
 *
 * In light mode both are exactly the Figma tokens. In dark mode each role gets
 * a value that keeps the same meaning (brand stays navy, primary action stays
 * amber, text stays readable) on a dark canvas.
 *
 * To tweak the dark look, edit only `darkBg` / `darkFg` below.
 */
type Scale<T> = { [K in keyof T]: T[K] extends string ? string : { [P in keyof T[K]]: string } };
export type ColorScale = Scale<typeof tokens.color>;
export type ThemeColors = { dark: boolean; fg: ColorScale; bg: ColorScale };

const darkBg: ColorScale = {
  navy: { 50: '#1B1B45', 100: '#26265E', 200: '#34347E', 400: '#3D3DAB', 600: '#0F0F94', 700: '#020181', 900: '#01015A' },
  amber: { 50: '#33270A', 100: '#4A380C', 200: '#6B510F', 300: '#FFC44D', 400: '#FFB71C', 600: '#C98A08', 800: '#7A5203' },
  neutral: {
    0: '#242422', 50: '#1A1A18', 100: '#2E2E2B', 200: '#3F3F3B', 300: '#55554F',
    400: '#6E6E68', 500: '#8C8C86', 600: '#A8A8A2', 900: '#EFEFEB', 950: '#F8F9FB',
  },
  success: { 50: '#10301F', 600: '#138A5B' },
  green: { 50: '#10301F', 700: '#138A5B' },
  danger: '#BA1A1A',
  dangerSubtle: '#3D1C1C',
};

const darkFg: ColorScale = {
  navy: { 50: '#E6E6F3', 100: '#B9B9E0', 200: '#8080C9', 400: '#9C9CD9', 600: '#B9B9E0', 700: '#B9B9E0', 900: '#E6E6F3' },
  amber: { 50: '#FFF6E3', 100: '#FFE7B5', 200: '#FFD583', 300: '#FFC44D', 400: '#FFB71C', 600: '#FFC44D', 800: '#FFD583' },
  neutral: {
    0: '#FFFFFF', 50: '#F8F9FB', 100: '#EFEFEB', 200: '#6E6E68', 300: '#8C8C86',
    400: '#8C8C86', 500: '#A8A8A2', 600: '#B8B8B1', 900: '#F8F9FB', 950: '#FFFFFF',
  },
  success: { 50: '#E6F5EF', 600: '#4CC38A' },
  green: { 50: '#E6F5EF', 700: '#4CC38A' },
  danger: '#FF8A80',
  dangerSubtle: '#FBEAEA',
};

export const lightColors: ThemeColors = { dark: false, fg: tokens.color, bg: tokens.color };
export const darkColors: ThemeColors = { dark: true, fg: darkFg, bg: darkBg };
