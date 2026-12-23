import type { NativeTokens } from '@zigordev/tokens/native';
import type { TextStyle, ViewStyle } from 'react-native';
import { fieldStyles } from '../text-field/style.ts';
import { lineHeight } from '../theme.ts';

export interface ChipLook {
  readonly checked: boolean;
  readonly disabled: boolean;
  readonly pressed: boolean;
}

export interface ChipStyles {
  readonly chip: ViewStyle;
  readonly lead: ViewStyle;
  readonly avatar: ViewStyle;
  readonly label: TextStyle & { readonly color: string };
  readonly hitSlop: number;
}

export interface ChipGroupStyles {
  readonly group: ViewStyle;
  readonly label: TextStyle;
  readonly chips: ViewStyle;
}

function borderOf(tokens: NativeTokens, look: ChipLook): string {
  if (look.disabled) {
    return tokens['color-border-subtle'];
  }
  return look.checked ? tokens['color-accent-border-strong'] : tokens['color-border-default'];
}

function backgroundOf(tokens: NativeTokens, look: ChipLook): string {
  const pressed = look.pressed && !look.disabled;
  if (look.checked) {
    if (look.disabled) {
      return tokens['color-bg-disabled'];
    }
    return pressed ? tokens['color-accent-soft-hover'] : tokens['color-accent-soft'];
  }
  return pressed ? tokens['color-bg-hover'] : 'transparent';
}

function textOf(tokens: NativeTokens, look: ChipLook): string {
  if (look.disabled) {
    return tokens['color-fg-disabled'];
  }
  return look.checked ? tokens['color-accent-text'] : tokens['color-fg-default'];
}

export function chipStyles(tokens: NativeTokens, look: ChipLook): ChipStyles {
  const fontSize = tokens['font-size-sm'];
  const height = tokens['size-control-md'];
  return {
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: tokens['space-2'],
      maxWidth: '100%',
      minHeight: height,
      minWidth: height,
      paddingHorizontal: tokens['space-3'],
      borderWidth: tokens['border-width-hairline'],
      borderColor: borderOf(tokens, look),
      borderRadius: tokens['radius-full'],
      backgroundColor: backgroundOf(tokens, look),
    },
    lead: { alignItems: 'center', justifyContent: 'center' },
    avatar: {
      alignItems: 'center',
      justifyContent: 'center',
      marginStart: -(tokens['space-1'] + tokens['border-width-hairline']),
    },
    label: {
      flexShrink: 1,
      color: textOf(tokens, look),
      fontSize,
      fontWeight: tokens['font-weight-semibold'],
      fontVariant: ['tabular-nums'],
      lineHeight: lineHeight(fontSize, tokens['font-line-height-tight']),
    },
    hitSlop: tokens['space-1'],
  };
}

export function chipGroupStyles(tokens: NativeTokens): ChipGroupStyles {
  const field = fieldStyles(tokens, {
    focused: false,
    invalid: false,
    disabled: false,
    multiline: false,
  });
  return {
    group: { paddingHorizontal: tokens['space-1'], marginHorizontal: -tokens['space-1'] },
    label: { ...field.label, marginBottom: 0 },
    chips: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: tokens['space-2'],
      paddingVertical: tokens['space-1'],
      paddingHorizontal: tokens['space-1'],
      marginHorizontal: -tokens['space-1'],
    },
  };
}
