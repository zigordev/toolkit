import type { NativeTokens } from '@zigordev/tokens/native';
import type { TextStyle, ViewStyle } from 'react-native';
import { lineHeight } from '../theme.ts';
import { codeLength } from './code.ts';

export interface CodeInputLook {
  readonly width: number;
  readonly filled: number;
  readonly focused: boolean;
  readonly invalid: boolean;
  readonly disabled: boolean;
}

export interface CodeInputStyles {
  readonly frame: ViewStyle;
  readonly boxes: readonly ViewStyle[];
  readonly digit: TextStyle;
  readonly control: TextStyle;
}

interface Size {
  readonly box: number;
  readonly gap: number;
  readonly digit: number;
}

function sizeOf(tokens: NativeTokens, width: number): Size {
  const large = {
    box: tokens['size-control-lg'],
    gap: tokens['space-2'],
    digit: tokens['font-size-2xl'],
  };
  const needed = codeLength * large.box + (codeLength - 1) * large.gap;
  if (width === 0 || width >= needed) {
    return large;
  }
  return { box: tokens['size-control-md'], gap: tokens['space-1'], digit: tokens['font-size-xl'] };
}

function borderOf(tokens: NativeTokens, look: CodeInputLook): string {
  if (look.disabled) {
    return tokens['color-border-subtle'];
  }
  return look.invalid ? tokens['color-danger-border-strong'] : tokens['color-border-field'];
}

export function codeInputStyles(tokens: NativeTokens, look: CodeInputLook): CodeInputStyles {
  const size = sizeOf(tokens, look.width);
  const next = look.focused && !look.disabled ? Math.min(look.filled, codeLength - 1) : -1;
  const box: ViewStyle = {
    width: size.box,
    height: size.box + tokens['space-2'],
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: tokens['border-width-hairline'],
    borderColor: borderOf(tokens, look),
    borderRadius: tokens['radius-field'],
    backgroundColor: look.disabled ? tokens['color-bg-disabled'] : tokens['color-bg-field'],
  };
  const marked: ViewStyle = {
    ...box,
    borderWidth: tokens['focus-width'],
    borderColor: look.invalid ? tokens['color-danger-border-strong'] : tokens['color-focus-ring'],
  };
  return {
    frame: { flexDirection: 'row', direction: 'ltr', alignSelf: 'flex-start', gap: size.gap },
    boxes: Array.from({ length: codeLength }, (_, index) => (index === next ? marked : box)),
    digit: {
      color: look.disabled ? tokens['color-fg-disabled'] : tokens['color-fg-default'],
      fontSize: size.digit,
      fontWeight: tokens['font-weight-semibold'],
      lineHeight: lineHeight(size.digit, tokens['font-line-height-tight']),
    },
    control: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      padding: 0,
      borderWidth: 0,
      color: 'transparent',
      backgroundColor: 'transparent',
      fontSize: size.digit,
    },
  };
}
