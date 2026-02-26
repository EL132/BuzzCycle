import { Theme } from '@react-navigation/native';

export const VeloxColors = {
  matteBlack: '#0B0B0D',
  offWhite: '#F5F5F5',
  electricLime: '#B4F000',
  muted: '#8E8E94',
  card: '#141418',
  danger: '#D84C4C',
} as const;

export const VeloxTypography = {
  regular: 'SpaceGrotesk_400Regular',
  medium: 'SpaceGrotesk_500Medium',
  bold: 'SpaceGrotesk_700Bold',
} as const;

export const veloxNavTheme: Theme = {
  dark: true,
  colors: {
    primary: VeloxColors.electricLime,
    background: VeloxColors.matteBlack,
    card: VeloxColors.matteBlack,
    text: VeloxColors.offWhite,
    border: VeloxColors.card,
    notification: VeloxColors.electricLime,
  },
  fonts: {
    regular: {
      fontFamily: VeloxTypography.regular,
      fontWeight: '400',
    },
    medium: {
      fontFamily: VeloxTypography.medium,
      fontWeight: '500',
    },
    bold: {
      fontFamily: VeloxTypography.bold,
      fontWeight: '700',
    },
    heavy: {
      fontFamily: VeloxTypography.bold,
      fontWeight: '700',
    },
  },
};

export const Colors = {
  light: {
    text: VeloxColors.offWhite,
    background: VeloxColors.matteBlack,
    tint: VeloxColors.electricLime,
    icon: VeloxColors.muted,
    tabIconDefault: VeloxColors.muted,
    tabIconSelected: VeloxColors.electricLime,
  },
  dark: {
    text: VeloxColors.offWhite,
    background: VeloxColors.matteBlack,
    tint: VeloxColors.electricLime,
    icon: VeloxColors.muted,
    tabIconDefault: VeloxColors.muted,
    tabIconSelected: VeloxColors.electricLime,
  },
} as const;

export const Fonts = {
  sans: VeloxTypography.regular,
  serif: VeloxTypography.regular,
  rounded: VeloxTypography.medium,
  mono: VeloxTypography.medium,
} as const;
