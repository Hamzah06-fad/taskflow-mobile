import { Platform, ViewStyle } from 'react-native';

export interface ThemeColors {
  bgGradient: readonly [string, string, string];
  bgSolid: string;
  surface: string;
  surfaceMint: string;
  surfaceMuted: string;
  ink: string;
  inkInverse: string;
  muted: string;
  divider: string;
  borderSubtle: string;
  primary: string;
  accentYellow: string;
  accentCoral: string;
  accentOrange: string;
  accentTeal: string;
  accentTealSoft: string;
  accentTealDeep: string;
  darkCard: string;
  darkCardText: string;
  chartYellow: string;
  ringTerracotta: string;
  ringTrack: string;
  danger: string;
}

export const LIGHT_COLORS: ThemeColors = {
  bgGradient: ['#FBF2E1', '#FFF2E9', '#D4E9E4'],
  bgSolid: '#F9F2E2',
  surface: '#FFFFF3',
  surfaceMint: '#E8FBF7',
  surfaceMuted: '#DFEEEB',
  ink: '#111111',
  inkInverse: '#FFFFFF',
  muted: '#635C53',
  divider: 'rgba(17, 17, 17, 0.08)',
  borderSubtle: 'rgba(17, 17, 17, 0.06)',
  primary: '#111111',
  accentYellow: '#F4DE6E',
  accentCoral: '#FF949A',
  accentOrange: '#F8A77A',
  accentTeal: '#97CDC0',
  accentTealSoft: '#CADFDA',
  accentTealDeep: '#55877E',
  darkCard: '#1E1D19',
  darkCardText: '#F6F2EA',
  chartYellow: '#E1C361',
  ringTerracotta: '#D9895B',
  ringTrack: '#EBE6DC',
  danger: '#E5484D',
};

export const DARK_COLORS: ThemeColors = {
  bgGradient: ['#171511', '#1A1814', '#142220'],
  bgSolid: '#171511',
  surface: '#1E1D19',
  surfaceMint: '#1A2624',
  surfaceMuted: '#2A2823',
  ink: '#F6F2EA',
  inkInverse: '#111111',
  muted: '#A39A8E',
  divider: 'rgba(246, 242, 234, 0.10)',
  borderSubtle: 'rgba(246, 242, 234, 0.08)',
  primary: '#F6F2EA',
  accentYellow: '#F4DE6E',
  accentCoral: '#FF949A',
  accentOrange: '#F8A77A',
  accentTeal: '#97CDC0',
  accentTealSoft: '#CADFDA',
  accentTealDeep: '#55877E',
  darkCard: '#2A2823',
  darkCardText: '#F6F2EA',
  chartYellow: '#E1C361',
  ringTerracotta: '#D9895B',
  ringTrack: '#34312B',
  danger: '#E5484D',
};

export const SPACING = {
  screenPadding: 20,
  cardGap: 12,
  cardPadding: 16,
  cardPaddingLg: 20,
  minTouchTarget: 44,
} as const;

export const RADIUS = {
  input: 16,
  card: 24,
  sectionCard: 28,
  pill: 9999,
} as const;

export const DURATIONS = {
  fast: 120,
  base: 220,
  slow: 360,
} as const;

export const FONTS = {
  headingRegular: 'PlusJakartaSans_400Regular',
  headingMedium: 'PlusJakartaSans_500Medium',
  headingSemiBold: 'PlusJakartaSans_600SemiBold',
  headingBold: 'PlusJakartaSans_700Bold',
  bodyRegular: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemiBold: 'Inter_600SemiBold',
} as const;

export const TYPOGRAPHY = {
  greetingRegular: {
    fontFamily: FONTS.headingRegular,
    fontSize: 22,
    lineHeight: 28,
  },
  greetingBold: {
    fontFamily: FONTS.headingBold,
    fontSize: 22,
    lineHeight: 28,
  },
  screenTitle: {
    fontFamily: FONTS.headingBold,
    fontSize: 24,
    lineHeight: 30,
  },
  cardTitle: {
    fontFamily: FONTS.headingSemiBold,
    fontSize: 16,
    lineHeight: 22,
  },
  statNumber: {
    fontFamily: FONTS.headingBold,
    fontSize: 32,
    lineHeight: 38,
    fontVariant: ['tabular-nums'] as ('tabular-nums')[],
  },
  body: {
    fontFamily: FONTS.bodyRegular,
    fontSize: 15,
    lineHeight: 22,
  },
  bodySemiBold: {
    fontFamily: FONTS.bodySemiBold,
    fontSize: 15,
    lineHeight: 22,
  },
  caption: {
    fontFamily: FONTS.bodyRegular,
    fontSize: 12,
    lineHeight: 16,
  },
} as const;

export const CARD_SHADOW: ViewStyle = Platform.select({
  ios: {
    shadowColor: '#000000',
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
  },
  android: {
    elevation: 2,
  },
  default: {
    shadowColor: '#000000',
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
  },
});
