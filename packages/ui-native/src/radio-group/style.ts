import type { NativeTokens } from '@zigordev/tokens/native';
import type { TextStyle, ViewStyle } from 'react-native';
import { fieldStyles } from '../text-field/style.ts';
import { lineHeight } from '../theme.ts';

export type RadioGroupColumns = 1 | 2;

export interface RadioLook {
  readonly checked: boolean;
  readonly disabled: boolean;
}

export interface RadioCardLook extends RadioLook {
  readonly pressed: boolean;
}

export interface RadioGroupLook {
  readonly columns: RadioGroupColumns;
  readonly width: number;
}

export interface RadioStyles {
  readonly ring: ViewStyle;
  readonly dot: ViewStyle;
}

export interface RadioCardStyles {
  readonly card: ViewStyle;
  readonly lead: ViewStyle;
  readonly title: TextStyle & { readonly color: string };
}

export interface RadioGroupStyles {
  readonly label: TextStyle;
  readonly options: ViewStyle;
  readonly option: ViewStyle;
}

export function radioStyles(tokens: NativeTokens, look: RadioLook): RadioStyles {
  const size = tokens['size-icon-md'];
  const on = look.disabled ? tokens['color-fg-disabled'] : tokens['color-accent-solid'];
  return {
    ring: {
      width: size,
      height: size,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: look.checked ? tokens['border-width-thick'] : tokens['border-width-hairline'],
      borderColor: look.checked ? on : tokens['color-border-field'],
      borderRadius: tokens['radius-full'],
      backgroundColor: look.disabled ? tokens['color-bg-disabled'] : tokens['color-bg-field'],
    },
    dot: {
      width: size / 2,
      height: size / 2,
      borderRadius: tokens['radius-full'],
      backgroundColor: on,
    },
  };
}

function cardBackground(tokens: NativeTokens, look: RadioCardLook): string {
  if (look.disabled) {
    return tokens['color-bg-disabled'];
  }
  if (look.checked) {
    return look.pressed ? tokens['color-accent-soft-hover'] : tokens['color-accent-soft'];
  }
  return look.pressed ? tokens['color-bg-hover'] : tokens['color-bg-raised'];
}

function cardText(tokens: NativeTokens, look: RadioCardLook): string {
  if (look.disabled) {
    return tokens['color-fg-disabled'];
  }
  return look.checked ? tokens['color-accent-text'] : tokens['color-fg-default'];
}

export function radioCardStyles(tokens: NativeTokens, look: RadioCardLook): RadioCardStyles {
  const text = tokens['font-size-md'];
  return {
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: tokens['space-2'],
      minHeight: tokens['size-control-lg'],
      paddingVertical: tokens['space-2'],
      paddingHorizontal: tokens['space-3'],
      borderWidth: tokens['border-width-hairline'],
      borderColor:
        look.checked && !look.disabled
          ? tokens['color-accent-border-strong']
          : tokens['color-border-subtle'],
      borderRadius: tokens['radius-card'],
      backgroundColor: cardBackground(tokens, look),
    },
    lead: { alignItems: 'center', justifyContent: 'center' },
    title: {
      flexGrow: 1,
      flexShrink: 1,
      color: cardText(tokens, look),
      fontSize: text,
      fontWeight: tokens['font-weight-semibold'],
      lineHeight: lineHeight(text, tokens['font-line-height-snug']),
    },
  };
}

export function radioGroupStyles(tokens: NativeTokens, look: RadioGroupLook): RadioGroupStyles {
  const field = fieldStyles(tokens, {
    focused: false,
    invalid: false,
    disabled: false,
    multiline: false,
  });
  const gap = tokens['space-2'];
  const two = look.columns === 2 && look.width > 0;
  return {
    label: { ...field.label, marginBottom: tokens['space-1'] },
    options: two ? { flexDirection: 'row', flexWrap: 'wrap', gap } : { gap },
    option: two ? { width: (look.width - gap) / 2 } : {},
  };
}
