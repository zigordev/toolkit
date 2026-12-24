import type { NativeTokens } from '@zigordev/tokens/native';
import type { TextStyle, ViewStyle } from 'react-native';
import type { SafeAreaInsets } from '../insets.ts';
import { lineHeight } from '../theme.ts';

export interface AppNavFrame {
  readonly wide: boolean;
  readonly insets: SafeAreaInsets;
}

export interface AppNavStyles {
  readonly bar: ViewStyle;
  readonly place: ViewStyle;
}

export interface AppNavPlaceLook {
  readonly current: boolean;
  readonly pressed: boolean;
}

export interface AppNavPlaceStyles {
  readonly indicator: ViewStyle;
  readonly label: TextStyle;
  readonly iconColor: string;
}

export function appNavStyles(tokens: NativeTokens, { wide, insets }: AppNavFrame): AppNavStyles {
  const edge = tokens['border-width-hairline'];
  const line = tokens['color-border-subtle'];
  const place: ViewStyle = {
    alignItems: 'center',
    justifyContent: 'center',
    gap: tokens['space-1'],
    minHeight: tokens['size-nav-bar'],
    paddingVertical: tokens['space-2'],
    paddingHorizontal: tokens['space-1'],
  };
  if (wide) {
    return {
      bar: {
        flexDirection: 'column',
        gap: tokens['space-1'],
        width: tokens['size-nav-rail'] + insets.left,
        paddingTop: insets.top + tokens['space-3'],
        paddingBottom: insets.bottom + tokens['space-3'],
        paddingLeft: insets.left,
        borderRightWidth: edge,
        borderRightColor: line,
        backgroundColor: tokens['color-bg-raised'],
      },
      place,
    };
  }
  return {
    bar: {
      flexDirection: 'row',
      paddingBottom: insets.bottom,
      paddingLeft: insets.left,
      paddingRight: insets.right,
      borderTopWidth: edge,
      borderTopColor: line,
      backgroundColor: tokens['color-bg-raised'],
    },
    place: { ...place, flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0 },
  };
}

function fillOf(tokens: NativeTokens, { current, pressed }: AppNavPlaceLook): string {
  if (current) {
    return tokens['color-accent-soft'];
  }
  return pressed ? tokens['color-bg-hover'] : 'transparent';
}

export function appNavPlaceStyles(tokens: NativeTokens, look: AppNavPlaceLook): AppNavPlaceStyles {
  const size = tokens['font-size-xs'];
  return {
    indicator: {
      alignItems: 'center',
      justifyContent: 'center',
      width: tokens['size-nav-indicator-inline'],
      height: tokens['size-nav-indicator-block'],
      borderRadius: tokens['radius-full'],
      backgroundColor: fillOf(tokens, look),
    },
    label: {
      maxWidth: '100%',
      color: look.current ? tokens['color-fg-default'] : tokens['color-fg-muted'],
      fontSize: size,
      fontWeight: look.current ? tokens['font-weight-semibold'] : tokens['font-weight-medium'],
      lineHeight: lineHeight(size, tokens['font-line-height-tight']),
      textAlign: 'center',
    },
    iconColor: look.current ? tokens['color-accent-text'] : tokens['color-fg-muted'],
  };
}

export function barHeight(measured: number, insets: SafeAreaInsets): number {
  return Math.max(0, measured - insets.bottom);
}
