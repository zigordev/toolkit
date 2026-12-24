import type { NativeTokens } from '@zigordev/tokens/native';
import type { TextStyle, ViewStyle } from 'react-native';
import { lineHeight } from '../theme.ts';

export type TilesLayout = 'stack' | 'pairs' | 'row';

export interface TileLook {
  readonly inTiles: boolean;
}

export interface TilesStyles {
  readonly tiles: ViewStyle;
  readonly row: ViewStyle;
}

export interface TileStyles {
  readonly tile: ViewStyle;
  readonly label: TextStyle;
  readonly value: TextStyle;
}

export function tileRows(count: number, layout: TilesLayout, wide: boolean): number[][] {
  const places = Array.from({ length: count }, (_, place) => place);
  if (count === 0) {
    return [];
  }
  if (wide || layout === 'row') {
    return [places];
  }
  const size = layout === 'pairs' ? 2 : 1;
  const rows: number[][] = [];
  for (let start = 0; start < count; start += size) {
    rows.push(places.slice(start, start + size));
  }
  return rows;
}

export function tilesStyles(tokens: NativeTokens): TilesStyles {
  return {
    tiles: { gap: tokens['space-2'] },
    row: { flexDirection: 'row', gap: tokens['space-2'] },
  };
}

export function tileStyles(tokens: NativeTokens, look: TileLook): TileStyles {
  const small = tokens['font-size-sm'];
  const value = tokens['font-size-lg'];
  return {
    tile: {
      gap: tokens['space-1'],
      paddingVertical: tokens['space-3'],
      paddingHorizontal: tokens['space-4'],
      borderWidth: tokens['border-width-hairline'],
      borderColor: tokens['color-border-subtle'],
      borderRadius: tokens['radius-card'],
      backgroundColor: tokens['color-bg-raised'],
      ...(look.inTiles ? { flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0 } : {}),
    },
    label: {
      color: tokens['color-fg-muted'],
      fontSize: small,
      lineHeight: lineHeight(small, tokens['font-line-height-snug']),
    },
    value: {
      color: tokens['color-fg-default'],
      fontSize: value,
      fontWeight: tokens['font-weight-bold'],
      fontVariant: ['tabular-nums'],
      lineHeight: lineHeight(value, tokens['font-line-height-tight']),
    },
  };
}
