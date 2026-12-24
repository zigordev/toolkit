import type { NativeTokens } from '@zigordev/tokens/native';
import type { TextStyle, ViewStyle } from 'react-native';
import { lineHeight } from '../theme.ts';

export interface CardLook {
  readonly pressable: boolean;
  readonly pressed: boolean;
}

export interface CardStyles {
  readonly card: ViewStyle;
  readonly label: TextStyle;
  readonly row: ViewStyle;
  readonly title: ViewStyle;
  readonly titleText: TextStyle;
  readonly end: ViewStyle;
  readonly text: TextStyle;
  readonly body: ViewStyle;
}

export interface CardListPlace {
  readonly first: boolean;
  readonly last: boolean;
  readonly underHeading: boolean;
}

export function endRoom(tokens: NativeTokens): number {
  return (tokens['size-control-lg'] - tokens['size-control-sm']) / 2;
}

export function cardStyles(tokens: NativeTokens, look: CardLook): CardStyles {
  const small = tokens['font-size-sm'];
  const title = tokens['font-size-lg'];
  const text = tokens['font-size-md'];
  const snug = tokens['font-line-height-snug'];
  const room = endRoom(tokens);
  const pressed = look.pressable && look.pressed;
  return {
    card: {
      gap: tokens['space-1'],
      paddingVertical: tokens['space-3'],
      paddingHorizontal: tokens['space-4'],
      borderWidth: tokens['border-width-hairline'],
      borderColor: tokens['color-border-subtle'],
      borderRadius: tokens['radius-card'],
      backgroundColor: pressed ? tokens['color-bg-hover'] : tokens['color-bg-raised'],
      ...(look.pressable
        ? { minHeight: tokens['size-control-lg'], justifyContent: 'center' as const }
        : {}),
    },
    label: {
      color: tokens['color-fg-muted'],
      fontSize: small,
      lineHeight: lineHeight(small, snug),
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: tokens['space-2'],
    },
    title: { flexShrink: 1, minWidth: 0 },
    titleText: {
      color: tokens['color-fg-default'],
      fontSize: title,
      fontWeight: tokens['font-weight-bold'],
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
    text: {
      color: tokens['color-fg-default'],
      fontSize: text,
      lineHeight: lineHeight(text, tokens['font-line-height-normal']),
    },
    body: { marginTop: tokens['space-2'] },
  };
}

export function cardListStyle(tokens: NativeTokens, place: CardListPlace): ViewStyle {
  const inner = tokens['radius-card'] - tokens['border-width-hairline'];
  const top: ViewStyle = place.underHeading
    ? {
        borderTopWidth: tokens['border-width-hairline'],
        borderTopColor: tokens['color-border-subtle'],
      }
    : {
        marginTop: -(tokens['space-3'] + tokens['space-2']),
        borderTopLeftRadius: inner,
        borderTopRightRadius: inner,
      };
  const bottom: ViewStyle = {
    marginBottom: -tokens['space-3'],
    borderBottomLeftRadius: inner,
    borderBottomRightRadius: inner,
  };
  return {
    marginHorizontal: -tokens['space-4'],
    overflow: 'hidden',
    ...(place.first ? top : {}),
    ...(place.last ? bottom : {}),
  };
}
