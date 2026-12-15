import { Platform } from 'react-native';

export const colors = {
  background: '#F0EEE9',
  surface: '#FAF8F5',
  surfaceMuted: '#E4DDD3',
  border: '#E4DDD3',
  borderStrong: '#D4C9BA',

  primarySoft: '#80B3B0',
  primary: '#2B5E5B',
  primaryPressed: '#214A48',
  primaryTint: '#E6F0EF',

  wood: '#C8A986',
  woodTint: '#F3ECE3',
  woodText: '#5C4630',

  text: '#26231F',
  textSecondary: '#6B635B',
  textOnPrimary: '#FAF8F5',

  success: '#2F7D57',
  successTint: '#E3F2EA',
  warning: '#B4691E',
  warningTint: '#F8ECDD',
  error: '#B8423A',
  errorTint: '#F9E6E4',

  webBackdrop: '#E5E0D8',
  overlay: 'rgba(38, 35, 31, 0.45)',
  disabled: '#C9C0B4',
  white: '#FAF8F5',
  black: '#26231F',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
};

export const typography = {
  fontFamily: {
    regular: 'PlusJakartaSans_400Regular',
    medium: 'PlusJakartaSans_500Medium',
    semiBold: 'PlusJakartaSans_600SemiBold',
    bold: 'PlusJakartaSans_700Bold',
    mono: Platform.select({
      ios: 'Menlo',
      android: 'monospace',
      web: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
      default: 'monospace',
    }),
  },
  fontSize: {
    xs: 12,
    sm: 13,
    base: 15,
    md: 16,
    lg: 18,
    xl: 22,
    '2xl': 26,
  },
  lineHeight: {
    xs: 16,
    sm: 18,
    base: 22,
    md: 24,
    lg: 26,
    xl: 28,
    '2xl': 32,
  },
};

export const shadows = {
  floating: Platform.select({
    web: {
      boxShadow: '0px 8px 24px rgba(38, 35, 31, 0.08)',
    },
    default: {
      shadowColor: '#26231F',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.08,
      shadowRadius: 16,
      elevation: 4,
    },
  }),
};
