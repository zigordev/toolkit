import { nativeTokens } from '@zigordev/tokens/native';
import { describe, expect, it } from 'vitest';
import { lineHeight } from '../theme.ts';
import { tileRows, tileStyles, tilesStyles } from './style.ts';

const light = nativeTokens.default.light;
const dark = nativeTokens.default.dark;

describe('tileRows', () => {
  it('puts one tile above the other on a phone by default', () => {
    expect(tileRows(3, 'stack', false)).toEqual([[0], [1], [2]]);
  });

  it('puts two tiles to a row in pairs, and a last tile without a partner in a row of its own', () => {
    expect(tileRows(4, 'pairs', false)).toEqual([
      [0, 1],
      [2, 3],
    ]);
    expect(tileRows(3, 'pairs', false)).toEqual([[0, 1], [2]]);
  });

  it('puts every tile in one row when asked to', () => {
    expect(tileRows(3, 'row', false)).toEqual([[0, 1, 2]]);
  });

  it('puts every tile in one row from 600 points wide, whatever the layout', () => {
    expect(tileRows(3, 'stack', true)).toEqual([[0, 1, 2]]);
    expect(tileRows(4, 'pairs', true)).toEqual([[0, 1, 2, 3]]);
  });

  it('makes no row without tiles', () => {
    expect(tileRows(0, 'stack', false)).toEqual([]);
    expect(tileRows(0, 'row', true)).toEqual([]);
  });
});

describe('tilesStyles', () => {
  it('leaves 8 points between the tiles, across and down', () => {
    const { tiles, row } = tilesStyles(light);

    expect(tiles.gap).toBe(light['space-2']);
    expect(row.flexDirection).toBe('row');
    expect(row.gap).toBe(light['space-2']);
  });
});

describe('tileStyles', () => {
  it('draws a tile as the web draws a card: raised, with a hairline and no shadow', () => {
    const { tile } = tileStyles(light, { inTiles: false });

    expect(tile.backgroundColor).toBe(light['color-bg-raised']);
    expect(tile.borderWidth).toBe(light['border-width-hairline']);
    expect(tile.borderColor).toBe(light['color-border-subtle']);
    expect(tile.borderRadius).toBe(light['radius-card']);
    expect(tile.paddingVertical).toBe(light['space-3']);
    expect(tile.paddingHorizontal).toBe(light['space-4']);
    expect(tile.gap).toBe(light['space-1']);
    expect(tile).not.toHaveProperty('shadowColor');
  });

  it('sets the label small and muted over the number in bold, with figures of one width', () => {
    const { label, value } = tileStyles(light, { inTiles: false });

    expect(label.color).toBe(light['color-fg-muted']);
    expect(label.fontSize).toBe(light['font-size-sm']);
    expect(value.color).toBe(light['color-fg-default']);
    expect(value.fontSize).toBe(light['font-size-lg']);
    expect(value.fontWeight).toBe(light['font-weight-bold']);
    expect(value.fontVariant).toEqual(['tabular-nums']);
    expect(value.lineHeight).toBe(
      lineHeight(light['font-size-lg'], light['font-line-height-tight'])
    );
  });

  it('shares its row equally with the other tiles, and keeps its own size on its own', () => {
    const shared = tileStyles(light, { inTiles: true }).tile;
    const alone = tileStyles(light, { inTiles: false }).tile;

    expect(shared.flexGrow).toBe(1);
    expect(shared.flexShrink).toBe(1);
    expect(shared.flexBasis).toBe(0);
    expect(shared.minWidth).toBe(0);
    expect(alone).not.toHaveProperty('flexGrow');
    expect(alone).not.toHaveProperty('flexBasis');
  });

  it('takes the dark colours in dark mode', () => {
    const { tile, label, value } = tileStyles(dark, { inTiles: true });

    expect(tile.backgroundColor).toBe(dark['color-bg-raised']);
    expect(label.color).toBe(dark['color-fg-muted']);
    expect(value.color).toBe(dark['color-fg-default']);
  });
});
