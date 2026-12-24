import type { NativeTokens } from '@zigordev/tokens/native';
import { isValidElement, type ReactNode } from 'react';
import type { TextStyle, ViewStyle } from 'react-native';
import { itemsOf } from '../items.ts';
import { lineHeight } from '../theme.ts';

export type ActivityForm = 'row' | 'stacked';

export interface ActivityPlace {
  readonly first: boolean;
  readonly last: boolean;
}

export interface ActivityItemLook {
  readonly form: ActivityForm;
  readonly timeWidth: number;
  readonly kindWidth: number;
}

export interface ActivityItemStyles {
  readonly item: ViewStyle;
  readonly line: ViewStyle;
  readonly time: ViewStyle;
  readonly timeText: TextStyle;
  readonly kind: ViewStyle;
  readonly text: ViewStyle;
  readonly words: TextStyle;
}

export function hasKinds(children: ReactNode): boolean {
  return itemsOf(children).some(
    (item) => isValidElement<{ kind?: ReactNode }>(item) && Boolean(item.props.kind)
  );
}

export function showsKinds(children: ReactNode, widestKind: number): boolean {
  return widestKind > 0 || hasKinds(children);
}

export function activityForm(wide: boolean, kinds: boolean): ActivityForm {
  return kinds && !wide ? 'stacked' : 'row';
}

export function activityPlaceStyle(tokens: NativeTokens, place: ActivityPlace): ViewStyle {
  return {
    paddingTop: place.first ? 0 : tokens['space-2'],
    paddingBottom: place.last ? 0 : tokens['space-2'],
    borderTopWidth: place.first ? 0 : tokens['border-width-hairline'],
    borderTopColor: tokens['color-border-subtle'],
  };
}

export function activityItemStyles(
  tokens: NativeTokens,
  look: ActivityItemLook
): ActivityItemStyles {
  const small = tokens['font-size-sm'];
  const body = tokens['font-size-md'];
  const snug = tokens['font-line-height-snug'];
  const row = look.form === 'row';
  return {
    item: { gap: tokens['space-1'] },
    line: { flexDirection: 'row', alignItems: 'baseline', gap: tokens['space-3'] },
    time: { minWidth: Math.ceil(look.timeWidth), flexShrink: 0 },
    timeText: {
      color: tokens['color-fg-muted'],
      fontSize: small,
      fontVariant: ['tabular-nums'],
      lineHeight: lineHeight(small, snug),
    },
    kind: {
      flexDirection: 'row',
      flexShrink: 0,
      minWidth: row ? Math.ceil(look.kindWidth) : 0,
    },
    text: row ? { flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0 } : {},
    words: {
      color: tokens['color-fg-default'],
      fontSize: body,
      lineHeight: lineHeight(body, snug),
    },
  };
}
