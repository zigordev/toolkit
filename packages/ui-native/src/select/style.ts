import type { NativeTokens } from '@zigordev/tokens/native';
import type { PlatformOSType, TextStyle, ViewStyle } from 'react-native';
import { fieldStyles } from '../text-field/style.ts';
import { lineHeight } from '../theme.ts';

export interface SelectLook {
  readonly chosen: boolean;
  readonly active: boolean;
  readonly invalid: boolean;
  readonly disabled: boolean;
}

export interface SelectStyles {
  readonly field: ViewStyle;
  readonly label: TextStyle;
  readonly control: ViewStyle;
  readonly controlHitSlop: number;
  readonly lead: ViewStyle;
  readonly iconColor: string;
  readonly value: TextStyle;
  readonly description: TextStyle;
  readonly error: TextStyle;
}

export interface SelectOptionLook {
  readonly chosen: boolean;
  readonly pressed: boolean;
  readonly disabled: boolean;
}

export interface SelectOptionStyles {
  readonly row: ViewStyle;
  readonly check: ViewStyle;
  readonly checkColor: string;
  readonly option: ViewStyle;
  readonly lead: ViewStyle;
  readonly iconColor: string;
  readonly label: TextStyle;
}

export function selectRole(os: PlatformOSType): 'dropdownlist' | 'button' {
  return os === 'android' ? 'dropdownlist' : 'button';
}

export function selectStyles(tokens: NativeTokens, look: SelectLook): SelectStyles {
  const { invalid, disabled } = look;
  const { field, room, label, input, inputHitSlop, description, error, placeholder } = fieldStyles(
    tokens,
    { focused: false, invalid, disabled, multiline: false }
  );
  const quiet = disabled ? tokens['color-fg-disabled'] : tokens['color-fg-muted'];
  return {
    field: { ...field, ...room },
    label,
    control: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: tokens['space-2'],
      minHeight: input.minHeight,
      paddingHorizontal: input.paddingHorizontal,
      borderWidth: input.borderWidth,
      borderColor: input.borderColor,
      borderRadius: input.borderRadius,
      backgroundColor: look.active ? tokens['color-bg-hover'] : input.backgroundColor,
    },
    controlHitSlop: inputHitSlop,
    lead: { flexShrink: 0 },
    iconColor: quiet,
    value: {
      flexGrow: 1,
      flexShrink: 1,
      color: look.chosen || disabled ? input.color : placeholder,
      fontSize: input.fontSize,
      lineHeight: input.lineHeight,
    },
    description,
    error,
  };
}

export function selectOptionStyles(
  tokens: NativeTokens,
  { chosen, pressed, disabled }: SelectOptionLook
): SelectOptionStyles {
  const size = tokens['font-size-field'];
  const inset = tokens['space-3'];
  return {
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: tokens['space-3'],
      minHeight: tokens['size-control-lg'],
      marginHorizontal: -inset,
      paddingVertical: tokens['space-2'],
      paddingHorizontal: inset,
      borderRadius: tokens['radius-md'],
      backgroundColor: pressed ? tokens['color-bg-hover'] : 'transparent',
    },
    check: { width: tokens['size-icon-md'] },
    checkColor: tokens['color-accent-text'],
    option: {
      flexDirection: 'row',
      flexGrow: 1,
      flexShrink: 1,
      alignItems: 'center',
      gap: tokens['space-2'],
    },
    lead: { flexShrink: 0 },
    iconColor: disabled ? tokens['color-fg-disabled'] : tokens['color-fg-muted'],
    label: {
      flexShrink: 1,
      color: disabled ? tokens['color-fg-disabled'] : tokens['color-fg-default'],
      fontSize: size,
      fontWeight: chosen ? tokens['font-weight-semibold'] : tokens['font-weight-regular'],
      lineHeight: lineHeight(size, tokens['font-line-height-snug']),
    },
  };
}
