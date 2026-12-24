import type { NativeEasing, NativeTokens } from '@zigordev/tokens/native';
import type { TextStyle, ViewStyle } from 'react-native';
import type { SafeAreaInsets } from '../insets.ts';
import { lineHeight } from '../theme.ts';

export type SheetSize = 'sm' | 'md';

export interface SheetLook {
  readonly wide: boolean;
  readonly size: SheetSize;
  readonly insets: SafeAreaInsets;
}

export interface SheetStyles {
  readonly root: ViewStyle;
  readonly scrim: ViewStyle;
  readonly sheet: ViewStyle;
  readonly handle: ViewStyle;
  readonly head: ViewStyle;
  readonly heading: ViewStyle;
  readonly label: TextStyle;
  readonly title: TextStyle;
  readonly scroll: ViewStyle;
  readonly body: ViewStyle;
  readonly description: TextStyle;
  readonly text: TextStyle;
  readonly foot: ViewStyle;
}

export interface SheetStep {
  readonly duration: number;
  readonly easing: NativeEasing;
}

export interface SheetMotion {
  readonly enter: SheetStep;
  readonly exit: SheetStep;
  readonly slides: boolean;
  readonly startScale: number;
}

export const wideFrom = 600;

export function isWide(width: number): boolean {
  return width >= wideFrom;
}

export function startsDrag(across: number, down: number): boolean {
  return down > 8 && down > Math.abs(across);
}

export function closesOnRelease(drag: number, speed: number, height: number): boolean {
  return drag > 0 && (drag > height / 4 || speed > 0.5);
}

function placeOf(tokens: NativeTokens, look: SheetLook): Pick<SheetStyles, 'root' | 'sheet'> {
  const { insets } = look;
  const sheet: ViewStyle = {
    flexShrink: 1,
    maxWidth: '100%',
    borderWidth: tokens['border-width-hairline'],
    borderColor: tokens['color-border-subtle'],
    backgroundColor: tokens['color-bg-raised'],
    boxShadow: tokens['shadow-overlay'],
  };
  if (look.wide) {
    return {
      root: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'flex-start',
        paddingTop: insets.top + tokens['space-12'],
        paddingBottom: insets.bottom + tokens['space-12'],
        paddingLeft: insets.left + tokens['space-6'],
        paddingRight: insets.right + tokens['space-6'],
      },
      sheet: {
        ...sheet,
        width: tokens[`size-overlay-dialog-${look.size}`],
        borderRadius: tokens['radius-xl'],
      },
    };
  }
  return {
    root: { flex: 1, justifyContent: 'flex-end', paddingTop: insets.top + tokens['space-12'] },
    sheet: {
      ...sheet,
      width: '100%',
      borderBottomWidth: 0,
      borderTopLeftRadius: tokens['radius-2xl'],
      borderTopRightRadius: tokens['radius-2xl'],
      paddingBottom: insets.bottom,
      paddingLeft: insets.left,
      paddingRight: insets.right,
    },
  };
}

export function sheetEdge(tokens: NativeTokens, wide: boolean): number {
  return wide ? tokens['space-5'] : tokens['space-4'];
}

export function sheetStyles(tokens: NativeTokens, look: SheetLook): SheetStyles {
  const small = tokens['font-size-sm'];
  const body = tokens['font-size-md'];
  const big = tokens['font-size-xl'];
  const edge = sheetEdge(tokens, look.wide);
  return {
    ...placeOf(tokens, look),
    scrim: { position: 'absolute', inset: 0, backgroundColor: tokens['color-bg-scrim'] },
    handle: {
      alignSelf: 'center',
      width: tokens['space-10'],
      height: tokens['space-1'],
      marginTop: tokens['space-2'],
      borderRadius: tokens['radius-full'],
      backgroundColor: tokens['color-border-default'],
    },
    head: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: tokens['space-2'],
      paddingTop: look.wide ? tokens['space-3'] : tokens['space-2'],
      paddingLeft: edge,
      paddingRight: look.wide ? tokens['space-3'] : tokens['space-2'],
    },
    heading: { flexShrink: 1, gap: tokens['space-1'], paddingTop: tokens['space-2'] },
    label: {
      color: tokens['color-fg-muted'],
      fontSize: small,
      lineHeight: lineHeight(small, tokens['font-line-height-snug']),
    },
    title: {
      color: tokens['color-fg-default'],
      fontSize: big,
      fontWeight: tokens['font-weight-bold'],
      lineHeight: lineHeight(big, tokens['font-line-height-snug']),
    },
    scroll: { flexGrow: 0, flexShrink: 1 },
    body: {
      paddingTop: tokens['space-3'],
      paddingBottom: look.wide ? tokens['space-5'] : tokens['space-6'],
      paddingHorizontal: edge,
    },
    description: {
      marginBottom: tokens['space-4'],
      color: tokens['color-fg-muted'],
      fontSize: small,
      lineHeight: lineHeight(small, tokens['font-line-height-normal']),
    },
    text: {
      color: tokens['color-fg-default'],
      fontSize: body,
      lineHeight: lineHeight(body, tokens['font-line-height-normal']),
    },
    foot: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'flex-end',
      gap: tokens['space-2'],
      paddingVertical: tokens['space-3'],
      paddingHorizontal: edge,
      borderTopWidth: tokens['border-width-hairline'],
      borderTopColor: tokens['color-border-subtle'],
    },
  };
}

export function sheetMotion(tokens: NativeTokens, wide: boolean, reduced: boolean): SheetMotion {
  const exit = wide ? tokens['duration-fast'] : tokens['duration-base'];
  return {
    enter: { duration: reduced ? 0 : tokens['duration-base'], easing: tokens['easing-emphasized'] },
    exit: { duration: reduced ? 0 : exit, easing: tokens['easing-exit'] },
    slides: !wide,
    startScale: wide ? 0.96 : 1,
  };
}
