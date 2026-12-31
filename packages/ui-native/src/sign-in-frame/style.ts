import type { NativeTokens } from '@zigordev/tokens/native';
import type { TextStyle, ViewStyle } from 'react-native';
import { pageHeaderStyles } from '../page/style.ts';
import { lineHeight } from '../theme.ts';

export interface SignInFrameStyles {
  readonly frame: ViewStyle;
  readonly head: ViewStyle;
  readonly title: TextStyle;
  readonly description: TextStyle;
  readonly body: ViewStyle;
  readonly text: TextStyle;
  readonly foot: TextStyle;
}

export function signInFrameStyles(tokens: NativeTokens): SignInFrameStyles {
  const size = tokens['font-size-md'];
  const line = lineHeight(size, tokens['font-line-height-normal']);
  const { title, description } = pageHeaderStyles(tokens, { size: 'lg', wide: false });
  return {
    frame: {
      alignSelf: 'center',
      gap: tokens['space-6'],
      width: '100%',
      maxWidth: tokens['size-container-xs'],
    },
    head: { gap: tokens['space-3'] },
    title,
    description: { ...description, marginTop: 0 },
    body: { gap: tokens['space-5'] },
    text: { color: tokens['color-fg-default'], fontSize: size, lineHeight: line },
    foot: {
      color: tokens['color-fg-muted'],
      fontSize: size,
      lineHeight: line,
      textAlign: 'center',
    },
  };
}
