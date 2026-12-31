import type { NativeTokens } from '@zigordev/tokens/native';
import type { TextStyle, ViewStyle } from 'react-native';
import { lineHeight } from '../theme.ts';

export interface DividerStyles {
  readonly divider: ViewStyle;
  readonly line: ViewStyle;
  readonly word: TextStyle;
}

export function dividerStyles(tokens: NativeTokens): DividerStyles {
  const small = tokens['font-size-sm'];
  return {
    divider: { flexDirection: 'row', alignItems: 'center', gap: tokens['space-3'] },
    line: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 0,
      height: tokens['border-width-hairline'],
      backgroundColor: tokens['color-border-default'],
    },
    word: {
      flexShrink: 1,
      color: tokens['color-fg-muted'],
      fontSize: small,
      lineHeight: lineHeight(small, tokens['font-line-height-snug']),
      textAlign: 'center',
    },
  };
}
