import type { NativeTokens } from '@zigordev/tokens/native';
import type { TextStyle, ViewStyle } from 'react-native';
import { endRoom } from '../card/style.ts';
import { lineHeight } from '../theme.ts';

export type PageHeaderSize = 'md' | 'lg';

export type PageSectionVariant = 'title' | 'label';

export interface PageHeaderLook {
  readonly size: PageHeaderSize;
  readonly wide: boolean;
}

export interface PageHeaderStyles {
  readonly header: ViewStyle;
  readonly heading: ViewStyle;
  readonly label: TextStyle;
  readonly titleRow: ViewStyle;
  readonly title: TextStyle;
  readonly status: ViewStyle;
  readonly description: TextStyle;
  readonly end: ViewStyle;
  readonly text: TextStyle;
}

export interface PageSectionStyles {
  readonly section: ViewStyle;
  readonly header: ViewStyle;
  readonly title: TextStyle;
  readonly end: ViewStyle;
  readonly endText: TextStyle;
  readonly text: TextStyle;
}

function titleSizeOf(tokens: NativeTokens, { size, wide }: PageHeaderLook): number {
  if (size === 'md') {
    return tokens['font-size-2xl'];
  }
  return wide ? tokens['font-size-display-min'] : tokens['font-size-3xl'];
}

export function pageHeaderStyles(tokens: NativeTokens, look: PageHeaderLook): PageHeaderStyles {
  const large = look.size === 'lg';
  const snug = tokens['font-line-height-snug'];
  const normal = tokens['font-line-height-normal'];
  const label = large ? tokens['font-size-md'] : tokens['font-size-sm'];
  const title = titleSizeOf(tokens, look);
  const description = large ? tokens['font-size-lg'] : tokens['font-size-sm'];
  const text = tokens['font-size-md'];
  const room = endRoom(tokens);
  return {
    header: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      rowGap: tokens['space-2'],
      columnGap: tokens['space-4'],
    },
    heading: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 'auto',
      minWidth: 0,
      gap: large ? tokens['space-2'] : tokens['space-1'],
    },
    label: {
      color: tokens['color-fg-muted'],
      fontSize: label,
      lineHeight: lineHeight(label, snug),
    },
    titleRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      rowGap: tokens['space-2'],
      columnGap: tokens['space-4'],
    },
    title: {
      flexShrink: 1,
      color: tokens['color-fg-default'],
      fontSize: title,
      fontWeight: tokens['font-weight-bold'],
      lineHeight: lineHeight(title, tokens['font-line-height-tight']),
      ...(large ? { letterSpacing: tokens['font-tracking-tight'] * title } : {}),
    },
    status: {
      flexDirection: 'row',
      flexShrink: 0,
      alignItems: 'center',
      gap: tokens['space-2'],
    },
    description: {
      color: tokens['color-fg-muted'],
      fontSize: description,
      lineHeight: lineHeight(description, large ? normal : snug),
      ...(large ? { maxWidth: tokens['size-measure'], marginTop: tokens['space-1'] } : {}),
    },
    end: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      flexShrink: 1,
      alignItems: 'center',
      gap: tokens['space-2'],
      minWidth: 0,
      padding: room,
      margin: -room,
    },
    text: {
      color: tokens['color-fg-default'],
      fontSize: text,
      lineHeight: lineHeight(text, normal),
    },
  };
}

export function pageSectionStyles(
  tokens: NativeTokens,
  variant: PageSectionVariant
): PageSectionStyles {
  const label = variant === 'label';
  const title = label ? tokens['font-size-sm'] : tokens['font-size-lg'];
  const small = tokens['font-size-sm'];
  const text = tokens['font-size-md'];
  const snug = tokens['font-line-height-snug'];
  const room = endRoom(tokens);
  return {
    section: { gap: tokens['space-2'] },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: tokens['space-2'],
      marginBottom: label ? 0 : tokens['space-1'],
    },
    title: {
      flexShrink: 1,
      color: label ? tokens['color-fg-muted'] : tokens['color-fg-default'],
      fontSize: title,
      fontWeight: label ? tokens['font-weight-semibold'] : tokens['font-weight-bold'],
      lineHeight: lineHeight(title, snug),
    },
    end: {
      flexDirection: 'row',
      flexShrink: 0,
      alignItems: 'center',
      gap: tokens['space-2'],
      padding: room,
      margin: -room,
    },
    endText: {
      color: tokens['color-fg-muted'],
      fontSize: small,
      lineHeight: lineHeight(small, snug),
    },
    text: {
      color: tokens['color-fg-default'],
      fontSize: text,
      lineHeight: lineHeight(text, tokens['font-line-height-normal']),
    },
  };
}
