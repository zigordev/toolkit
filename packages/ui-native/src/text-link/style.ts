import type { NativeTokens } from '@zigordev/tokens/native';
import type { TextStyle, ViewStyle } from 'react-native';
import { lineHeight } from '../theme.ts';

export type TextLinkAlign = 'start' | 'center' | 'end';

export interface TextLinkLook {
  readonly align: TextLinkAlign;
  readonly pressed: boolean;
}

export interface TextLinkStyles {
  readonly touch: ViewStyle;
  readonly text: TextStyle;
  readonly link: TextStyle;
}

const places = {
  start: { alignSelf: 'flex-start', textAlign: 'left' },
  center: { alignSelf: 'center', textAlign: 'center' },
  end: { alignSelf: 'flex-end', textAlign: 'right' },
} as const;

export function textLinkStyles(tokens: NativeTokens, look: TextLinkLook): TextLinkStyles {
  const size = tokens['font-size-md'];
  const line = lineHeight(size, tokens['font-line-height-normal']);
  const reach = (tokens['size-control-lg'] - line) / 2;
  const { alignSelf, textAlign } = places[look.align];
  return {
    touch: { alignSelf, paddingVertical: reach, marginVertical: -reach },
    text: { color: tokens['color-fg-muted'], fontSize: size, lineHeight: line, textAlign },
    link: {
      color: tokens['color-accent-text'],
      fontWeight: tokens['font-weight-semibold'],
      textDecorationLine: look.pressed ? 'underline' : 'none',
    },
  };
}
