export const tokens = {
  color: {
    navy: {
      50: '#E6E6F3', 100: '#B9B9E0', 200: '#8080C9', 400: '#3D3DAB',
      600: '#0F0F94', 700: '#020181', 900: '#01015A',
    },
    amber: {
      50: '#FFF6E3', 100: '#FFE7B5', 200: '#FFD583', 300: '#FFC44D',
      400: '#FFB71C', 600: '#C98A08', 800: '#7A5203',
    },
    neutral: {
      0: '#FFFFFF', 50: '#F6F8FB', 100: '#EFEEEB', 200: '#DCDCD6',
      400: '#8C8C86', 600: '#6E6E68', 900: '#1A1A18',
    },
    success: { 50: '#E6F5EF', 600: '#138A5B' },
    danger: '#BA1A1A',
  },
  radius: { small: 8, medium: 12, large: 20, pill: 999 },
  spacing: { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 },
  contentWidth: 560,
} as const;
