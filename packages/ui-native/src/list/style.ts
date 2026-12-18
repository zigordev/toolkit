import type { NativeTokens } from '@zigordev/tokens/native';
import type { TextStyle, ViewStyle } from 'react-native';
import { lineHeight } from '../theme.ts';

export interface ListStyles {
  readonly separator: ViewStyle;
}

export interface ListRowLook {
  readonly current: boolean;
  readonly pressed: boolean;
  readonly disabled: boolean;
}

export interface ListRowStyles {
  readonly row: ViewStyle;
  readonly position: TextStyle;
  readonly lead: ViewStyle;
  readonly text: ViewStyle;
  readonly title: TextStyle;
  readonly detail: TextStyle;
  readonly value: TextStyle;
  readonly end: ViewStyle;
  readonly endText: TextStyle;
}

export function listStyles(tokens: NativeTokens): ListStyles {
  return {
    separator: {
      borderTopWidth: tokens['border-width-hairline'],
      borderTopColor: tokens['color-border-subtle'],
    },
  };
}

function backgroundOf(tokens: NativeTokens, look: ListRowLook): string {
  const pressed = look.pressed && !look.disabled;
  if (look.current) {
    return pressed ? tokens['color-accent-soft-hover'] : tokens['color-accent-soft'];
  }
  return pressed ? tokens['color-bg-hover'] : 'transparent';
}

export function listRowStyles(tokens: NativeTokens, look: ListRowLook): ListRowStyles {
  const text = tokens['font-size-md'];
  const small = tokens['font-size-sm'];
  const snug = tokens['font-line-height-snug'];
  const strong = look.disabled ? tokens['color-fg-disabled'] : tokens['color-fg-default'];
  const muted = look.disabled ? tokens['color-fg-disabled'] : tokens['color-fg-muted'];
  return {
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: tokens['space-3'],
      minHeight: tokens['size-control-lg'],
      paddingVertical: tokens['space-2'],
      paddingHorizontal: tokens['space-4'],
      backgroundColor: backgroundOf(tokens, look),
    },
    position: {
      minWidth: tokens['space-5'],
      color: muted,
      fontSize: text,
      fontWeight: tokens['font-weight-semibold'],
      fontVariant: ['tabular-nums'],
      lineHeight: lineHeight(text, snug),
      textAlign: 'right',
    },
    lead: { alignItems: 'center', justifyContent: 'center' },
    text: { flexGrow: 1, flexShrink: 1 },
    title: {
      color: strong,
      fontSize: text,
      fontWeight: tokens['font-weight-semibold'],
      lineHeight: lineHeight(text, snug),
    },
    detail: {
      color: muted,
      fontSize: small,
      lineHeight: lineHeight(small, snug),
    },
    value: {
      color: strong,
      fontSize: text,
      fontWeight: tokens['font-weight-bold'],
      fontVariant: ['tabular-nums'],
      lineHeight: lineHeight(text, snug),
    },
    end: { flexDirection: 'row', alignItems: 'center', gap: tokens['space-2'] },
    endText: {
      color: muted,
      fontSize: small,
      lineHeight: lineHeight(small, snug),
    },
  };
}
