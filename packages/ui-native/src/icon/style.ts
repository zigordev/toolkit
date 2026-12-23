import type { NativeTokens } from '@zigordev/tokens/native';
import type { ViewStyle } from 'react-native';

export type IconSize = 'sm' | 'md' | 'lg';

export interface IconLook {
  readonly size: IconSize;
  readonly color?: string | undefined;
}

export interface IconStyles {
  readonly side: number;
  readonly color: string;
  readonly box: ViewStyle;
}

export function iconStyles(tokens: NativeTokens, { size, color }: IconLook): IconStyles {
  const side = tokens[`size-icon-${size}`];
  return {
    side,
    color: color ?? tokens['color-fg-default'],
    box: { width: side, height: side, flexShrink: 0 },
  };
}
