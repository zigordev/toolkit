import type { NativeTokens } from '@zigordev/tokens/native';
import type { TextStyle, ViewStyle } from 'react-native';
import { lineHeight } from '../theme.ts';

export interface AppPictureStyles {
  readonly window: ViewStyle;
  readonly screen: ViewStyle;
  readonly bar: ViewStyle;
  readonly start: ViewStyle;
  readonly name: TextStyle;
  readonly page: ViewStyle;
  readonly title: TextStyle;
}

export const pictureWidth = 300;

const phone = { width: 390, height: 844, corner: 34 } as const;

export function appPictureStyles(tokens: NativeTokens): AppPictureStyles {
  const line = tokens['border-width-hairline'];
  const scale = (pictureWidth - 2 * line) / phone.width;
  const name = tokens['font-size-md'];
  const title = tokens['font-size-2xl'];
  return {
    window: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 0,
      width: pictureWidth,
      maxHeight: Math.round(phone.height * scale),
      overflow: 'hidden',
      borderWidth: line,
      borderBottomWidth: 0,
      borderColor: tokens['color-border-default'],
      borderTopLeftRadius: Math.round(phone.corner * scale),
      borderTopRightRadius: Math.round(phone.corner * scale),
      backgroundColor: tokens['color-bg-page'],
      boxShadow: tokens['shadow-overlay'],
    },
    screen: {
      position: 'absolute',
      top: 0,
      left: 0,
      width: phone.width,
      transform: [{ scale }],
      transformOrigin: 'top left',
    },
    bar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: tokens['space-3'],
      paddingVertical: tokens['space-3'],
      paddingHorizontal: tokens['space-4'],
      borderBottomWidth: line,
      borderBottomColor: tokens['color-border-subtle'],
    },
    start: {
      flexDirection: 'row',
      flexShrink: 1,
      alignItems: 'center',
      gap: tokens['space-2'],
      minWidth: 0,
    },
    name: {
      flexShrink: 1,
      color: tokens['color-fg-default'],
      fontSize: name,
      fontWeight: tokens['font-weight-semibold'],
      lineHeight: lineHeight(name, tokens['font-line-height-snug']),
    },
    page: { gap: tokens['space-3'], padding: tokens['space-4'] },
    title: {
      paddingVertical: tokens['space-1'],
      color: tokens['color-fg-default'],
      fontSize: title,
      fontWeight: tokens['font-weight-bold'],
      lineHeight: lineHeight(title, tokens['font-line-height-tight']),
    },
  };
}
