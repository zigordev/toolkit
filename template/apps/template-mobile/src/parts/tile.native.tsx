import { Tile, Tiles } from '@zigordev/ui-native';
import type { Part } from './gallery';

function TileLayouts() {
  return (
    <>
      <Tiles>
        <Tile label="Points" value="117" />
        <Tile label="Position" value="3rd" />
      </Tiles>
      <Tiles layout="pairs">
        <Tile label="Entered" value="11 of 15" />
        <Tile label="Rounds in a prize category" value="7" />
        <Tile label="Best possible" value="13 · 3rd" />
      </Tiles>
      <Tiles layout="row">
        <Tile label="You" value="79" />
        <Tile label="Ane" value="86" />
        <Tile label="Missing" value="3" />
      </Tiles>
    </>
  );
}

export const tile: Part = { name: 'Tile', Sample: TileLayouts };
