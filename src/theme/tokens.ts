/**
 * Offility design tokens — Brand Guidelines
 * Coral #FF6B6B · Navy #1D3557 · Soft White #F8F9FA · Light Gray #E9ECEF
 * Typography: Poppins · Clean, approachable, Airbnb-simple
 */
export const fonts = {
  display: 'Poppins_700Bold',
  displayBold: 'Poppins_800ExtraBold',
  sans: 'Poppins_400Regular',
  sansMedium: 'Poppins_500Medium',
  sansSemi: 'Poppins_600SemiBold',
  sansBold: 'Poppins_700Bold',
} as const;

export const brand = {
  coral: '#FF6B6B',
  coralDark: '#E85555',
  navy: '#1D3557',
  softWhite: '#F8F9FA',
  lightGray: '#E9ECEF',
} as const;

export type ThemeMode = 'dark' | 'light';

export type AppPalette = {
  primary: string;
  primaryDark: string;
  primarySoft: string;
  accent: string;
  accentSoft: string;
  ink: string;
  muted: string;
  border: string;
  surface: string;
  canvas: string;
  mist: string;
  danger: string;
  warning: string;
  success: string;
  overlay: string;
  heroTop: string;
  heroMid: string;
  heroBottom: string;
  gradient: readonly [string, string, string];
  onPrimary: string;
  isDark: boolean;
};

/** Brand-first light UI (preferred for logo + guidelines). */
export const lightPalette: AppPalette = {
  primary: brand.coral,
  primaryDark: brand.coralDark,
  primarySoft: 'rgba(255, 107, 107, 0.14)',
  accent: brand.navy,
  accentSoft: 'rgba(29, 53, 87, 0.10)',
  ink: brand.navy,
  muted: '#5C6B7A',
  border: brand.lightGray,
  surface: '#FFFFFF',
  canvas: brand.softWhite,
  mist: brand.lightGray,
  danger: '#D92D20',
  warning: '#B54708',
  success: '#039855',
  overlay: 'rgba(29, 53, 87, 0.45)',
  heroTop: '#FFFFFF',
  heroMid: brand.softWhite,
  heroBottom: brand.softWhite,
  // Solid coral CTAs — guidelines: avoid heavy multi-color gradients
  gradient: [brand.coral, brand.coral, brand.coralDark],
  onPrimary: '#FFFFFF',
  isDark: false,
};

/** Navy foundation with coral accents for dark mode. */
export const darkPalette: AppPalette = {
  primary: brand.coral,
  primaryDark: brand.coralDark,
  primarySoft: 'rgba(255, 107, 107, 0.18)',
  accent: '#7EB6D9',
  accentSoft: 'rgba(126, 182, 217, 0.14)',
  ink: '#F8F9FA',
  muted: '#A8B3C0',
  border: 'rgba(248, 249, 250, 0.12)',
  surface: '#16233A',
  canvas: '#0C1524',
  mist: '#121E33',
  danger: '#FF6B6B',
  warning: '#F5B942',
  success: '#3DDC97',
  overlay: 'rgba(12, 21, 36, 0.72)',
  heroTop: '#121E33',
  heroMid: '#0C1524',
  heroBottom: '#0C1524',
  gradient: [brand.coral, brand.coral, brand.coralDark],
  onPrimary: '#FFFFFF',
  isDark: true,
};

/** @deprecated Prefer useTheme().palette */
export const palette = lightPalette;

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  full: 999,
} as const;

export const typography = {
  title: {
    fontFamily: fonts.displayBold,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -0.6,
  },
  h1: {
    fontFamily: fonts.display,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.4,
  },
  h2: {
    fontFamily: fonts.display,
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.2,
  },
  h3: {
    fontFamily: fonts.sansSemi,
    fontSize: 17,
    lineHeight: 22,
  },
  body: {
    fontFamily: fonts.sans,
    fontSize: 15,
    lineHeight: 23,
  },
  bodyStrong: {
    fontFamily: fonts.sansSemi,
    fontSize: 15,
    lineHeight: 22,
  },
  caption: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
  },
  label: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
  },
};

export function makeShadow(mode: ThemeMode) {
  if (mode === 'light') {
    return {
      card: {
        shadowColor: brand.navy,
        shadowOpacity: 0.08,
        shadowRadius: 16,
        shadowOffset: { width: 0, height: 6 },
        elevation: 3,
      },
      soft: {
        shadowColor: brand.navy,
        shadowOpacity: 0.05,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 3 },
        elevation: 2,
      },
    };
  }
  return {
    card: {
      shadowColor: '#000',
      shadowOpacity: 0.35,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 8 },
      elevation: 4,
    },
    soft: {
      shadowColor: '#000',
      shadowOpacity: 0.28,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 4 },
      elevation: 3,
    },
  };
}

/** @deprecated Prefer makeShadow(mode) via useTheme() */
export const shadow = makeShadow('light');
