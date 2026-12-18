import type { NativeEasing, NativeTokens } from '@zigordev/tokens/native';
import type { TextStyle, ViewStyle } from 'react-native';
import type { SheetInsets } from '../sheet/style.ts';
import { lineHeight } from '../theme.ts';

export type ToastTone = 'neutral' | 'success' | 'danger';

export interface ToastAction {
  readonly label: string;
  readonly onPress: () => void;
}

export interface ToastOptions {
  readonly message: string;
  readonly description?: string;
  readonly tone?: ToastTone;
  readonly action?: ToastAction;
  readonly timeout?: number;
}

export interface ShownToast extends ToastOptions {
  readonly id: string;
  readonly tone: ToastTone;
  readonly timeout: number;
}

export interface ToastPlace {
  readonly wide: boolean;
  readonly insets: SheetInsets;
  readonly bar: number;
}

export interface ToastStyles {
  readonly viewport: ViewStyle;
  readonly toast: ViewStyle;
  readonly content: ViewStyle;
  readonly mark: TextStyle;
  readonly text: ViewStyle;
  readonly message: TextStyle;
  readonly description: TextStyle;
  readonly action: ViewStyle;
  readonly actionLabel: TextStyle;
}

export interface ToastMotion {
  readonly enter: { readonly duration: number; readonly easing: NativeEasing };
  readonly exit: { readonly duration: number; readonly easing: NativeEasing };
  readonly rise: number;
}

export function checkTimeout(timeout: number | undefined): void {
  if (timeout !== undefined && !(timeout > 0)) {
    throw new RangeError(
      `A toast closes by itself, so its timeout is a number of milliseconds above 0, not ${timeout}`
    );
  }
}

export function shownToasts(list: readonly ShownToast[], limit: number): readonly ShownToast[] {
  return list.slice(Math.max(0, list.length - limit));
}

export function spokenText({ message, description }: ToastOptions): string {
  return description === undefined ? message : `${message}. ${description}`;
}

export function markOf(tone: ToastTone): string | undefined {
  return { neutral: undefined, success: '✓', danger: '!' }[tone];
}

export function swipeCloses(across: number, down: number, speed: number, width: number): boolean {
  return Math.abs(across) > width / 3 || (down > 0 && (down > 32 || speed > 0.5));
}

function placeOf(tokens: NativeTokens, place: ToastPlace): ViewStyle {
  const { insets } = place;
  if (place.wide) {
    return {
      right: insets.right + tokens['space-6'],
      bottom: insets.bottom + tokens['space-6'],
      width: tokens['size-overlay-dialog-sm'],
    };
  }
  return {
    left: insets.left + tokens['space-4'],
    right: insets.right + tokens['space-4'],
    bottom: insets.bottom + place.bar + tokens['space-4'],
  };
}

export function toastStyles(
  tokens: NativeTokens,
  place: ToastPlace,
  withAction: boolean
): ToastStyles {
  const text = tokens['font-size-md'];
  const small = tokens['font-size-sm'];
  const inverse = tokens['color-fg-inverse'];
  const words: TextStyle = {
    color: inverse,
    fontSize: text,
    fontWeight: tokens['font-weight-semibold'],
    lineHeight: lineHeight(text, tokens['font-line-height-snug']),
  };
  return {
    viewport: {
      position: 'absolute',
      gap: tokens['space-2'],
      ...placeOf(tokens, place),
    },
    toast: {
      borderRadius: tokens['radius-lg'],
      backgroundColor: tokens['color-bg-inverse'],
      boxShadow: tokens['shadow-overlay'],
    },
    content: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: tokens['space-3'],
      minHeight: tokens['size-control-lg'],
      paddingVertical: tokens['space-2'],
      paddingLeft: tokens['space-4'],
      paddingRight: withAction ? tokens['space-2'] : tokens['space-4'],
    },
    mark: {
      width: tokens['size-icon-md'],
      color: inverse,
      fontSize: text,
      fontWeight: tokens['font-weight-bold'],
      lineHeight: tokens['size-icon-md'],
      textAlign: 'center',
    },
    text: { flex: 1, gap: tokens['space-1'] },
    message: words,
    description: {
      color: inverse,
      fontSize: small,
      lineHeight: lineHeight(small, tokens['font-line-height-snug']),
    },
    action: {
      justifyContent: 'center',
      minHeight: tokens['size-control-lg'],
      paddingHorizontal: tokens['space-3'],
      borderRadius: tokens['radius-button'],
    },
    actionLabel: words,
  };
}

export function toastMotion(tokens: NativeTokens, reduced: boolean): ToastMotion {
  return {
    enter: {
      duration: reduced ? 0 : tokens['duration-base'],
      easing: tokens['easing-emphasized'],
    },
    exit: { duration: reduced ? 0 : tokens['duration-fast'], easing: tokens['easing-exit'] },
    rise: reduced ? 0 : tokens['space-4'],
  };
}
