import type { NativeEasing, NativeTokens } from '@zigordev/tokens/native';
import type { AccessibilityActionInfo, TextStyle, ViewStyle } from 'react-native';
import type { IconName } from '../icon/names.ts';
import type { SafeAreaInsets } from '../insets.ts';
import { lineHeight } from '../theme.ts';

export type ToastTone = 'neutral' | 'success' | 'danger';

export interface ToastAction {
  readonly label: string;
  readonly onPress: () => void;
  readonly icon?: IconName;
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
  readonly hidden: boolean;
  readonly closing: boolean;
}

export interface ToastPlace {
  readonly wide: boolean;
  readonly insets: SafeAreaInsets;
  readonly bar: number;
}

export interface ToastStyles {
  readonly viewport: ViewStyle;
  readonly toast: ViewStyle;
  readonly content: ViewStyle;
  readonly iconColor: string;
  readonly text: ViewStyle;
  readonly message: TextStyle;
  readonly description: TextStyle;
  readonly action: ViewStyle;
  readonly actionSlop: number;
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

export function withLimit(list: readonly ShownToast[], limit: number): readonly ShownToast[] {
  let open = list.filter((toast) => !toast.closing).length;
  return list.map((toast) => {
    if (toast.closing) {
      return toast;
    }
    const hidden = open > limit;
    open -= 1;
    return toast.hidden === hidden ? toast : { ...toast, hidden };
  });
}

export function spokenText({ message, description, action }: ToastOptions): string {
  return [message, description, action?.label]
    .filter((part): part is string => part !== undefined)
    .join('. ');
}

export function holdsOpen({ action }: ToastOptions, screenReader: boolean): boolean {
  return screenReader && action !== undefined;
}

export function closeAction(closeLabel: string): AccessibilityActionInfo {
  return { name: 'close', label: closeLabel };
}

const toneIcons: Record<ToastTone, IconName | undefined> = {
  neutral: undefined,
  success: 'circle-check',
  danger: 'circle-alert',
};

export function iconOf(tone: ToastTone): IconName | undefined {
  return toneIcons[tone];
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
    iconColor: inverse,
    text: { flex: 1, gap: tokens['space-1'] },
    message: words,
    description: {
      color: inverse,
      fontSize: small,
      lineHeight: lineHeight(small, tokens['font-line-height-snug']),
    },
    action: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: tokens['space-2'],
      minHeight: tokens['size-control-md'],
      paddingHorizontal: tokens['space-3'],
      borderRadius: tokens['radius-button'],
    },
    actionSlop: (tokens['size-control-lg'] - tokens['size-control-md']) / 2,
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
