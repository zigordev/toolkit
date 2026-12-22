import { useContext } from 'react';
import { View } from 'react-native';
import { useTokens } from '../theme.native.tsx';
import { IconColorContext } from './color.ts';
import { glyphs } from './glyphs.native.ts';
import type { IconName } from './names.ts';
import { type IconSize, iconStyles } from './style.ts';

export interface IconProps {
  readonly name: IconName;
  readonly size?: IconSize;
  readonly color?: string;
  readonly testID?: string;
}

export function Icon({ name, size = 'md', color, testID }: IconProps) {
  const inherited = useContext(IconColorContext);
  const look = iconStyles(useTokens(), { size, color: color ?? inherited });
  const Glyph = glyphs[name];
  return (
    <View
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={look.box}
      {...(testID === undefined ? {} : { testID })}
    >
      <Glyph size={look.side} color={look.color} />
    </View>
  );
}
