import type { NativeTokens } from '@zigordev/tokens/native';
import type { TextStyle, ViewStyle } from 'react-native';
import type { ButtonSize } from '../button/style.ts';
import { lineHeight } from '../theme.ts';

export type NumberStepperSize = 'sm' | 'md';

export interface NumberStepperLook {
  readonly size: NumberStepperSize;
  readonly focused: boolean;
  readonly disabled: boolean;
}

export interface NumberStepperStyles {
  readonly group: ViewStyle;
  readonly input: TextStyle;
  readonly inputHitSlop: number;
  readonly placeholder: string;
  readonly button: ButtonSize;
}

export function numberStepperStyles(
  tokens: NativeTokens,
  look: NumberStepperLook
): NumberStepperStyles {
  const small = look.size === 'sm';
  const fontSize = small ? tokens['font-size-field'] : tokens['font-size-xl'];
  const inputHeight = small ? tokens['size-control-sm'] : tokens['size-control-md'];
  const button: ButtonSize = small ? 'md' : 'lg';
  const ends = (tokens['size-control-lg'] - tokens[`size-control-${button}`]) / 2;
  return {
    group: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: tokens['space-2'],
      minHeight: tokens['size-control-lg'],
      ...(ends === 0 ? {} : { paddingHorizontal: ends, marginHorizontal: -ends }),
    },
    input: {
      minWidth: tokens['size-control-lg'],
      minHeight: inputHeight,
      paddingVertical: 0,
      paddingHorizontal: tokens['space-1'],
      borderWidth: tokens['focus-width'],
      borderColor: look.focused ? tokens['color-focus-ring'] : 'transparent',
      borderRadius: tokens['radius-md'],
      color: look.disabled ? tokens['color-fg-disabled'] : tokens['color-fg-default'],
      fontSize,
      fontWeight: small ? tokens['font-weight-semibold'] : tokens['font-weight-bold'],
      fontVariant: ['tabular-nums'],
      lineHeight: lineHeight(fontSize, tokens['font-line-height-tight']),
      textAlign: 'center',
    },
    inputHitSlop: (tokens['size-control-lg'] - inputHeight) / 2,
    placeholder: tokens['color-fg-muted'],
    button,
  };
}
