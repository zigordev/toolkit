import type { NativeTokens } from '@zigordev/tokens/native';
import type { TextStyle, ViewStyle } from 'react-native';
import { fieldStyles } from '../text-field/style.ts';
import { lineHeight } from '../theme.ts';

export interface CheckboxLook {
  readonly checked: boolean;
  readonly disabled: boolean;
}

export interface CheckboxStyles {
  readonly row: ViewStyle;
  readonly box: ViewStyle;
  readonly mark: TextStyle;
  readonly texts: ViewStyle;
  readonly label: TextStyle;
  readonly description: TextStyle;
}

export function checkboxStyles(tokens: NativeTokens, look: CheckboxLook): CheckboxStyles {
  const size = tokens['size-icon-md'];
  const text = tokens['font-size-md'];
  const small = tokens['font-size-sm'];
  const line = lineHeight(text, tokens['font-line-height-normal']);
  const target = tokens['size-control-lg'];
  const filled = look.disabled ? tokens['color-bg-disabled'] : tokens['color-accent-solid'];
  return {
    row: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: tokens['space-3'],
      minHeight: target,
      paddingVertical: Math.max(0, (target - line) / 2),
    },
    box: {
      width: size,
      height: size,
      marginTop: (line - size) / 2,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: tokens['border-width-hairline'],
      borderColor: look.checked ? filled : tokens['color-border-field'],
      borderRadius: tokens['radius-sm'],
      backgroundColor: look.checked ? filled : tokens['color-bg-field'],
    },
    mark: {
      color: look.disabled ? tokens['color-fg-disabled'] : tokens['color-accent-on'],
      fontSize: small,
      fontWeight: tokens['font-weight-bold'],
      lineHeight: size,
    },
    texts: { flexShrink: 1, gap: tokens['space-1'] },
    label: {
      color: look.disabled ? tokens['color-fg-disabled'] : tokens['color-fg-default'],
      fontSize: text,
      lineHeight: line,
    },
    description: {
      color: tokens['color-fg-muted'],
      fontSize: small,
      lineHeight: lineHeight(small, tokens['font-line-height-normal']),
    },
  };
}

export type CheckboxGroupColumns = 1 | 2;

export interface CheckboxGroupLook {
  readonly columns: CheckboxGroupColumns;
  readonly width: number;
}

export interface CheckboxGroupStyles {
  readonly label: TextStyle;
  readonly options: ViewStyle;
  readonly option: ViewStyle;
  readonly notes: ViewStyle;
  readonly description: TextStyle;
  readonly error: TextStyle;
}

export function checkboxGroupColumns(
  tokens: NativeTokens,
  look: CheckboxGroupLook
): CheckboxGroupColumns {
  const column = (look.width - tokens['space-4']) / 2;
  return look.columns === 2 && column >= tokens['size-column-md'] ? 2 : 1;
}

export function checkboxGroupStyles(
  tokens: NativeTokens,
  look: CheckboxGroupLook
): CheckboxGroupStyles {
  const field = fieldStyles(tokens, {
    focused: false,
    invalid: false,
    disabled: false,
    multiline: false,
  });
  const gap = tokens['space-4'];
  const two = checkboxGroupColumns(tokens, look) === 2;
  return {
    label: { ...field.label, marginBottom: tokens['space-1'] },
    options: two ? { flexDirection: 'row', flexWrap: 'wrap', columnGap: gap } : {},
    option: two ? { width: (look.width - gap) / 2 } : {},
    notes: { gap: tokens['space-1'] },
    description: field.description,
    error: field.error,
  };
}
