import type { NativeTokens } from '@zigordev/tokens/native';
import type { TextStyle, ViewStyle } from 'react-native';
import { lineHeight } from '../theme.ts';

export type BrandSize = 'sm' | 'md';

export interface BrandStyles {
  readonly brand: ViewStyle;
  readonly name: TextStyle;
}

export function brandStyles(tokens: NativeTokens, size: BrandSize): BrandStyles {
  const text = size === 'sm' ? tokens['font-size-md'] : tokens['font-size-lg'];
  return {
    brand: {
      flexDirection: 'row',
      flexShrink: 1,
      alignItems: 'center',
      gap: tokens['space-2'],
      minWidth: 0,
    },
    name: {
      flexShrink: 1,
      color: tokens['color-fg-default'],
      fontSize: text,
      fontWeight: tokens['font-weight-semibold'],
      lineHeight: lineHeight(text, tokens['font-line-height-snug']),
    },
  };
}
