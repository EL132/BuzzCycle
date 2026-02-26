import { Text, TextProps } from 'react-native';

import { VeloxColors, VeloxTypography } from '@/constants/theme';

type VeloxTextProps = TextProps & {
  tone?: 'default' | 'muted' | 'accent';
  weight?: 'regular' | 'medium' | 'bold';
  tabular?: boolean;
};

export function VeloxText({
  tone = 'default',
  weight = 'regular',
  tabular = false,
  style,
  ...rest
}: VeloxTextProps) {
  const color =
    tone === 'accent'
      ? VeloxColors.electricLime
      : tone === 'muted'
        ? VeloxColors.muted
        : VeloxColors.offWhite;

  const fontFamily =
    weight === 'bold'
      ? VeloxTypography.bold
      : weight === 'medium'
        ? VeloxTypography.medium
        : VeloxTypography.regular;

  return (
    <Text
      style={[
        {
          color,
          fontFamily,
          fontVariant: tabular ? ['tabular-nums'] : undefined,
          letterSpacing: 0.2,
        },
        style,
      ]}
      {...rest}
    />
  );
}
