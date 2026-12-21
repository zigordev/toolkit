import type { NativeTokens } from '@zigordev/tokens/native';
import type { TextStyle, ViewStyle } from 'react-native';
import { lineHeight } from '../theme.ts';

export interface PageTabLook {
  readonly current: boolean;
  readonly pressed: boolean;
}

export interface PageTabsStyles {
  readonly bar: ViewStyle;
  readonly list: ViewStyle;
  readonly tab: ViewStyle;
  readonly label: TextStyle;
  readonly mark: ViewStyle;
}

export function scrollToShow(scroll: number, view: number, start: number, size: number): number {
  if (start < scroll) {
    return start;
  }
  if (start + size > scroll + view) {
    return Math.min(start, start + size - view);
  }
  return scroll;
}

export function pageTabsStyles(
  tokens: NativeTokens,
  { current, pressed }: PageTabLook
): PageTabsStyles {
  const size = tokens['font-size-sm'];
  return {
    bar: {
      borderBottomWidth: tokens['border-width-hairline'],
      borderBottomColor: tokens['color-border-subtle'],
    },
    list: { flexDirection: 'row', gap: tokens['space-1'] },
    tab: {
      justifyContent: 'center',
      minHeight: tokens['size-control-lg'],
      paddingHorizontal: tokens['space-3'],
    },
    label: {
      color: current || pressed ? tokens['color-fg-default'] : tokens['color-fg-muted'],
      fontSize: size,
      fontWeight: current ? tokens['font-weight-semibold'] : tokens['font-weight-medium'],
      lineHeight: lineHeight(size, tokens['font-line-height-tight']),
    },
    mark: {
      position: 'absolute',
      bottom: 0,
      left: tokens['space-3'],
      right: tokens['space-3'],
      height: tokens['border-width-thick'],
      borderRadius: tokens['radius-full'],
      backgroundColor: tokens['color-accent-solid'],
    },
  };
}
