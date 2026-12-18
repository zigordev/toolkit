import type { NativeTokens } from '@zigordev/tokens/native';
import type { TextStyle, ViewStyle } from 'react-native';
import { lineHeight } from '../theme.ts';

export type PillTone = 'accent' | 'neutral' | 'info' | 'success' | 'warning' | 'danger';

export interface PillStyles {
  readonly holder: ViewStyle;
  readonly pill: ViewStyle;
  readonly label: TextStyle;
}

function coloursOf(tokens: NativeTokens, tone: PillTone) {
  if (tone === 'neutral') {
    return { soft: tokens['color-neutral-soft'], text: tokens['color-fg-default'] };
  }
  return { soft: tokens[`color-${tone}-soft`], text: tokens[`color-${tone}-text`] };
}

export function pillStyles(tokens: NativeTokens, tone: PillTone): PillStyles {
  const size = tokens['font-size-xs'];
  const { soft, text } = coloursOf(tokens, tone);
  return {
    holder: { flexDirection: 'row', flexShrink: 1, alignItems: 'center' },
    pill: {
      flexShrink: 1,
      paddingHorizontal: tokens['space-2'],
      borderWidth: tokens['border-width-hairline'],
      borderColor: 'transparent',
      borderRadius: tokens['radius-full'],
      backgroundColor: soft,
    },
    label: {
      color: text,
      fontSize: size,
      fontWeight: tokens['font-weight-semibold'],
      lineHeight: lineHeight(size, tokens['font-line-height-normal']),
    },
  };
}
