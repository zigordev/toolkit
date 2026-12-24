import { Children, createContext, isValidElement, type ReactNode, useContext } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { isWide } from '../sheet/style.ts';
import { useTokens } from '../theme.native.tsx';
import { written } from '../written.native.tsx';
import { type TilesLayout, tileRows, tileStyles, tilesStyles } from './style.ts';

const InTilesContext = createContext(false);

export interface TilesProps {
  readonly children: ReactNode;
  readonly layout?: TilesLayout;
  readonly testID?: string;
}

export interface TileProps {
  readonly label: ReactNode;
  readonly value: ReactNode;
  readonly testID?: string;
}

export function Tiles({ children, layout = 'stack', testID }: TilesProps) {
  const styles = tilesStyles(useTokens());
  const wide = isWide(useWindowDimensions().width);
  const tiles = Children.toArray(children).filter(isValidElement);
  return (
    <InTilesContext value>
      <View style={styles.tiles} {...(testID === undefined ? {} : { testID })}>
        {tileRows(tiles.length, layout, wide).map((row) => (
          <View key={tiles[row[0] ?? 0]?.key} style={styles.row}>
            {row.map((place) => tiles[place])}
          </View>
        ))}
      </View>
    </InTilesContext>
  );
}

export function Tile({ label, value, testID }: TileProps) {
  const styles = tileStyles(useTokens(), { inTiles: useContext(InTilesContext) });
  return (
    <View accessible style={styles.tile} {...(testID === undefined ? {} : { testID })}>
      {written(label, styles.label)}
      {written(value, styles.value)}
    </View>
  );
}
