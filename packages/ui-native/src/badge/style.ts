import type { NativeTokens } from '@zigordev/tokens/native';
import type { TextStyle, ViewStyle } from 'react-native';
import { lineHeight } from '../theme.ts';

export type BadgeKind = 'count' | 'dot';

export type BadgeAnchor = 'button' | 'place';

export interface BadgeLook {
  readonly kind: BadgeKind;
  readonly anchor?: BadgeAnchor | undefined;
}

export interface BadgeStyles {
  readonly holder: ViewStyle;
  readonly badge: ViewStyle;
  readonly label: TextStyle;
}

export function showsBadge(count: number | undefined): boolean {
  return count === undefined || count > 0;
}

export function badgeText(count: number, max = 99): string {
  return count > max ? `${max}+` : String(count);
}

function holderOf(tokens: NativeTokens, look: BadgeLook): ViewStyle {
  if (look.anchor === undefined) {
    return { flexDirection: 'row', alignItems: 'center' };
  }
  if (look.anchor === 'place') {
    const above = (tokens['size-nav-indicator-block'] - tokens['size-icon-lg']) / 2;
    const middle = tokens['size-nav-indicator-inline'] / 2;
    return look.kind === 'dot'
      ? {
          position: 'absolute',
          insetBlockStart: above,
          insetInlineStart: middle + tokens['space-2'],
        }
      : {
          position: 'absolute',
          insetBlockStart: above - tokens['space-1'],
          insetInlineStart: middle,
        };
  }
  if (look.kind === 'dot') {
    return {
      position: 'absolute',
      insetBlockStart: -tokens['space-1'],
      insetInlineEnd: tokens['space-1'] - tokens['space-2'],
    };
  }
  return { position: 'absolute', insetBlockStart: -tokens['space-2'], insetInlineStart: '50%' };
}

export function badgeStyles(tokens: NativeTokens, look: BadgeLook): BadgeStyles {
  const dot = look.kind === 'dot';
  const size = dot ? tokens['space-2'] : tokens['size-icon-md'];
  const text = tokens['font-size-xs'];
  return {
    holder: holderOf(tokens, look),
    badge: {
      alignItems: 'center',
      justifyContent: 'center',
      ...(dot ? { width: size } : { minWidth: size, paddingHorizontal: tokens['space-1'] }),
      height: size,
      borderRadius: tokens['radius-full'],
      backgroundColor: tokens['color-danger-text'],
    },
    label: {
      color: tokens['color-bg-page'],
      fontSize: text,
      fontWeight: tokens['font-weight-bold'],
      fontVariant: ['tabular-nums'],
      lineHeight: lineHeight(text, tokens['font-line-height-tight']),
      textAlign: 'center',
      includeFontPadding: false,
    },
  };
}
