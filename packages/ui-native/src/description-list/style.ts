import type { NativeTokens } from '@zigordev/tokens/native';
import type { TextStyle, ViewStyle } from 'react-native';
import { lineHeight } from '../theme.ts';

export type DescriptionListLayout = 'rows' | 'columns';

export type DescriptionForm = 'rows' | 'table' | 'side-by-side';

export const sideBySideFrom = 840;

export interface DescriptionPlace {
  readonly first: boolean;
  readonly last: boolean;
}

export interface DescriptionItemLook {
  readonly form: DescriptionForm;
  readonly total: boolean;
  readonly labelWidth: number;
}

export interface DescriptionItemStyles {
  readonly item: ViewStyle;
  readonly label: ViewStyle;
  readonly labelText: TextStyle;
  readonly value: ViewStyle;
  readonly valueText: TextStyle;
}

export function descriptionForm(layout: DescriptionListLayout, width: number): DescriptionForm {
  if (layout === 'rows') {
    return 'rows';
  }
  return width >= sideBySideFrom ? 'side-by-side' : 'table';
}

export function descriptionLabelWidth(tokens: NativeTokens, widest: number): number {
  return Math.max(tokens['space-20'], Math.ceil(widest));
}

export function descriptionListStyle(tokens: NativeTokens, form: DescriptionForm): ViewStyle {
  const hairline = tokens['border-width-hairline'];
  const subtle = tokens['color-border-subtle'];
  if (form === 'table') {
    return { borderTopWidth: hairline, borderTopColor: subtle };
  }
  if (form === 'side-by-side') {
    return {
      flexDirection: 'row',
      paddingVertical: tokens['space-4'],
      borderTopWidth: hairline,
      borderTopColor: subtle,
      borderBottomWidth: hairline,
      borderBottomColor: subtle,
    };
  }
  return {};
}

export function descriptionPlaceStyle(
  tokens: NativeTokens,
  form: DescriptionForm,
  place: DescriptionPlace
): ViewStyle {
  const hairline = tokens['border-width-hairline'];
  const subtle = tokens['color-border-subtle'];
  if (form === 'table') {
    return {
      paddingVertical: tokens['space-3'],
      borderBottomWidth: hairline,
      borderBottomColor: subtle,
    };
  }
  if (form === 'side-by-side') {
    return {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 0,
      minWidth: 0,
      paddingLeft: place.first ? 0 : tokens['space-5'],
      paddingRight: tokens['space-5'],
      borderLeftWidth: place.first ? 0 : hairline,
      borderLeftColor: subtle,
    };
  }
  return {
    paddingTop: place.first ? 0 : tokens['space-2'],
    paddingBottom: place.last ? 0 : tokens['space-2'],
    borderTopWidth: place.first ? 0 : hairline,
    borderTopColor: subtle,
  };
}

function itemStyle(tokens: NativeTokens, form: DescriptionForm): ViewStyle {
  if (form === 'table') {
    return { flexDirection: 'row', alignItems: 'baseline', gap: tokens['space-3'] };
  }
  if (form === 'side-by-side') {
    return { gap: tokens['space-1'] };
  }
  return {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    rowGap: tokens['space-1'],
    columnGap: tokens['space-4'],
  };
}

function labelStyle(form: DescriptionForm, labelWidth: number): ViewStyle {
  if (form === 'table') {
    return { minWidth: labelWidth, flexShrink: 0 };
  }
  return form === 'rows' ? { flexShrink: 1, minWidth: 0 } : {};
}

function valueStyle(form: DescriptionForm): ViewStyle {
  if (form === 'table') {
    return { flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0 };
  }
  return form === 'rows' ? { flexShrink: 1, minWidth: 0 } : {};
}

export function descriptionItemStyles(
  tokens: NativeTokens,
  look: DescriptionItemLook
): DescriptionItemStyles {
  const small = tokens['font-size-sm'];
  const body = tokens['font-size-md'];
  const ratio =
    look.form === 'rows' ? tokens['font-line-height-snug'] : tokens['font-line-height-normal'];
  const strong = look.total ? { fontWeight: tokens['font-weight-semibold'] } : {};
  const valueWeight = look.form === 'rows' ? {} : { fontWeight: tokens['font-weight-medium'] };
  return {
    item: itemStyle(tokens, look.form),
    label: labelStyle(look.form, look.labelWidth),
    labelText: {
      color: look.total ? tokens['color-fg-default'] : tokens['color-fg-muted'],
      fontSize: small,
      lineHeight: lineHeight(small, ratio),
      ...strong,
    },
    value: valueStyle(look.form),
    valueText: {
      color: tokens['color-fg-default'],
      fontSize: body,
      fontVariant: ['tabular-nums'],
      lineHeight: lineHeight(body, ratio),
      ...valueWeight,
      ...strong,
    },
  };
}
