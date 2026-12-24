import type { NativeTokens } from '@zigordev/tokens/native';
import type { TextStyle, ViewStyle } from 'react-native';
import { lineHeight } from '../theme.ts';

export interface EmptyStateStyles {
  readonly box: ViewStyle;
  readonly icon: ViewStyle;
  readonly iconColor: string;
  readonly title: TextStyle;
  readonly description: TextStyle;
  readonly actions: ViewStyle;
}

export function emptyStateStyles(tokens: NativeTokens): EmptyStateStyles {
  const title = tokens['font-size-md'];
  const small = tokens['font-size-sm'];
  const circle = tokens['size-control-lg'];
  return {
    box: {
      alignItems: 'center',
      gap: tokens['space-2'],
      paddingVertical: tokens['space-8'],
      paddingHorizontal: tokens['space-4'],
    },
    icon: {
      alignItems: 'center',
      justifyContent: 'center',
      width: circle,
      height: circle,
      marginBottom: tokens['space-2'],
      borderRadius: tokens['radius-full'],
      backgroundColor: tokens['color-bg-sunken'],
    },
    iconColor: tokens['color-fg-muted'],
    title: {
      color: tokens['color-fg-default'],
      fontSize: title,
      fontWeight: tokens['font-weight-semibold'],
      lineHeight: lineHeight(title, tokens['font-line-height-snug']),
      textAlign: 'center',
    },
    description: {
      maxWidth: tokens['size-measure'],
      color: tokens['color-fg-muted'],
      fontSize: small,
      lineHeight: lineHeight(small, tokens['font-line-height-normal']),
      textAlign: 'center',
    },
    actions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      gap: tokens['space-2'],
      marginTop: tokens['space-2'],
    },
  };
}
