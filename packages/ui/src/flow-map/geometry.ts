export interface Box {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export type Point = readonly [x: number, y: number];

export type Way = readonly [Point, Point, ...Point[]];

export type FlowMapLayout = 'wide' | 'narrow';

export type GridLayout = FlowMapLayout | 'layer';

interface Scale {
  readonly columns: number;
  readonly width: number;
  readonly side: number;
  readonly gap: number;
  readonly piece: number;
  readonly between: number;
  readonly above: number;
  readonly below: number;
}

export interface Grid {
  readonly layout: GridLayout;
  readonly width: number;
  readonly height: number;
  readonly cells: readonly (string | undefined)[];
  readonly boxes: ReadonlyMap<string, Box>;
  readonly lanes: { readonly x: readonly number[]; readonly y: readonly number[] };
}

export interface Frame {
  readonly pieces: readonly string[];
  readonly box: Box;
  readonly cell: number;
}

export interface Route {
  readonly id: string;
  readonly steps: readonly {
    readonly piece: string;
    readonly after?: readonly string[] | undefined;
  }[];
}

export interface Arrival {
  readonly piece: string;
  readonly ways: readonly Way[];
}

export interface Pen {
  readonly corner: number;
  readonly head: { readonly length: number; readonly width: number };
  readonly room: number;
  readonly spot: (point: Point) => string;
}

const scales: Readonly<Record<GridLayout, Scale>> = {
  wide: {
    columns: 6,
    width: 944,
    side: 0.0175,
    gap: 0.06,
    piece: 64,
    between: 56,
    above: 32,
    below: 12,
  },
  narrow: {
    columns: 3,
    width: 358,
    side: 0.025,
    gap: 0.08,
    piece: 60,
    between: 48,
    above: 32,
    below: 8,
  },
  layer: {
    columns: 6,
    width: 1122,
    side: 14 / 1122,
    gap: 46 / 1094,
    piece: 68,
    between: 64,
    above: 14,
    below: 36,
  },
};

const flat: Pen = { corner: 10, head: { length: 6, width: 4 }, room: 2, spot: written };

function boxAt({ width, side, gap, columns, piece, between, above }: Scale, cell: number): Box {
  const inner = width * (1 - 2 * side);
  const pieceWidth = (inner * (1 - (columns - 1) * gap)) / columns;
  return {
    x: width * side + (cell % columns) * (pieceWidth + inner * gap),
    y: above + Math.floor(cell / columns) * (piece + between),
    width: pieceWidth,
    height: piece,
  };
}

function cellsOf(layout: GridLayout, rows: readonly string[], ids: readonly string[]) {
  const { columns } = scales[layout];
  const cells = rows.flatMap((row) => {
    const names = row.trim().split(/\s+/);
    if (names.length !== columns) {
      throw new Error(`A row of the ${layout} map has ${columns} cells, unlike "${row}"`);
    }
    return names.map((name) => (name === '.' ? undefined : name));
  });
  const shown = cells.filter((name) => name !== undefined);
  for (const name of new Set([...shown, ...ids])) {
    const times = shown.filter((other) => other === name).length;
    if (times !== 1) throw new Error(`"${name}" stands on the ${layout} map ${times} times`);
    if (!ids.includes(name)) throw new Error(`"${name}" on the ${layout} map is no piece`);
  }
  return cells;
}

export function gridOf(layout: GridLayout, rows: readonly string[], ids: readonly string[]): Grid {
  const scale = scales[layout];
  const cells = cellsOf(layout, rows, ids);
  const step = scale.piece + scale.between;
  const next = boxAt(scale, 1).x;
  const first = boxAt(scale, 0);
  return {
    layout,
    width: scale.width,
    height: scale.above + rows.length * step - scale.between + scale.below,
    cells,
    boxes: new Map(
      cells.flatMap((id, cell) => (id === undefined ? [] : [[id, boxAt(scale, cell)] as const]))
    ),
    lanes: {
      x: Array.from(
        { length: scale.columns - 1 },
        (_, column) => (first.x + first.width + next) / 2 + column * (next - first.x)
      ),
      y: Array.from(
        { length: rows.length - 1 },
        (_, row) => row * step + (step + first.y + first.height + scale.below) / 2
      ),
    },
  };
}

export function boxOf({ layout, boxes }: Grid, id: string): Box {
  const box = boxes.get(id);
  if (box === undefined) throw new Error(`"${id}" does not stand on the ${layout} map`);
  return box;
}

function overlaps(a: Box, b: Box): boolean {
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
}

export function frameOf(grid: Grid, pieces: readonly string[]): Frame {
  const { columns, side, width, above, below } = scales[grid.layout];
  const boxes = pieces.map((id) => boxOf(grid, id));
  const cells = pieces.map((id) => grid.cells.indexOf(id));
  const x = Math.min(...boxes.map((box) => box.x)) - side * width;
  const y = Math.min(...boxes.map((box) => box.y)) - above;
  const box = {
    x,
    y,
    width: Math.max(...boxes.map((inner) => inner.x + inner.width)) + side * width - x,
    height: Math.max(...boxes.map((inner) => inner.y + inner.height)) + below - y,
  };
  const stranger = [...grid.boxes].find(
    ([id, other]) => !pieces.includes(id) && overlaps(box, other)
  );
  if (stranger) {
    throw new Error(`"${stranger[0]}" stands among ${pieces.join(', ')} on the ${grid.layout} map`);
  }
  return {
    pieces,
    box,
    cell:
      Math.min(...cells.map((cell) => Math.floor(cell / columns))) * columns +
      Math.min(...cells.map((cell) => cell % columns)),
  };
}

function middle({ x, y, width, height }: Box): Point {
  return [x + width / 2, y + height / 2];
}

function side(box: Box, x: number): Point {
  return [x > middle(box)[0] ? box.x + box.width : box.x, middle(box)[1]];
}

function edge(box: Box, y: number): Point {
  return [middle(box)[0], y > middle(box)[1] ? box.y + box.height : box.y];
}

function waysBetween(from: Box, to: Box, lanes: Grid['lanes']): Way[] {
  const [startX, startY] = middle(from);
  const [endX, endY] = middle(to);
  const round: Way[] = [
    ...lanes.x.map((x): Way => [side(from, x), [x, startY], [x, endY], side(to, x)]),
    ...lanes.y.map((y): Way => [edge(from, y), [startX, y], [endX, y], edge(to, y)]),
  ];
  if (startY === endY) return [[side(from, endX), side(to, startX)], ...round];
  if (startX === endX) return [[edge(from, endY), edge(to, startY)], ...round];
  return [
    [edge(from, endY), [startX, endY], side(to, startX)],
    [side(from, endX), [endX, startY], edge(to, startY)],
    ...round,
  ];
}

export function passes(way: Way, box: Box): boolean {
  return way.slice(1).some(([x, y], index) => {
    const [beforeX, beforeY] = way[index] ?? [x, y];
    return (
      Math.min(beforeX, x) < box.x + box.width &&
      Math.max(beforeX, x) > box.x &&
      Math.min(beforeY, y) < box.y + box.height &&
      Math.max(beforeY, y) > box.y
    );
  });
}

function lengthOf(way: Way): number {
  return way.slice(1).reduce((sum, [x, y], index) => {
    const [beforeX, beforeY] = way[index] ?? [x, y];
    return sum + Math.abs(x - beforeX) + Math.abs(y - beforeY);
  }, 0);
}

export function endOf(way: Way): readonly [before: Point, end: Point] {
  const [end, before] = way.toReversed();
  return [before ?? way[0], end ?? way[1]];
}

function leavesWhereArrives(way: Way, other: Way): boolean {
  const [, [x, y]] = endOf(other);
  return way[0][0] === x && way[0][1] === y;
}

export function wayBetween(
  grid: Grid,
  frames: readonly Frame[],
  drawn: readonly Way[],
  from: string,
  to: string
): Way {
  const others = [...grid.boxes].filter(([id]) => id !== from && id !== to);
  const foreign = frames.filter(({ pieces }) => !(pieces.includes(from) || pieces.includes(to)));
  const crossed = (way: Way) => foreign.filter(({ box }) => passes(way, box)).length;
  const met = (way: Way) => drawn.filter((other) => leavesWhereArrives(way, other)).length;
  const [best] = waysBetween(boxOf(grid, from), boxOf(grid, to), grid.lanes)
    .filter((way) => !others.some(([, box]) => passes(way, box)))
    .sort(
      (a, b) =>
        crossed(a) - crossed(b) ||
        met(a) - met(b) ||
        a.length - b.length ||
        lengthOf(a) - lengthOf(b)
    );
  if (best === undefined) {
    throw new Error(`No free way leads from "${from}" to "${to}" on the ${grid.layout} map`);
  }
  return best;
}

export function arrowsOf(
  grid: Grid,
  frames: readonly Frame[],
  { id, steps }: Route
): readonly Arrival[] {
  const pieces = steps.map(({ piece }) => piece);
  if (new Set(pieces).size < pieces.length) {
    throw new Error(`The flow "${id}" stops at one piece twice`);
  }
  const drawn: Way[] = [];
  return steps.map(({ piece, after }, index) => {
    const ways = (after ?? pieces.slice(Math.max(index - 1, 0), index)).map((from) =>
      wayBetween(grid, frames, drawn, from, piece)
    );
    drawn.push(...ways);
    return { piece, ways };
  });
}

function towards(from: Point, to: Point, distance: number): Point {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  return [
    from[0] + ((to[0] - from[0]) / length) * distance,
    from[1] + ((to[1] - from[1]) / length) * distance,
  ];
}

function written([x, y]: Point): string {
  return `${Math.round(x * 100) / 100} ${Math.round(y * 100) / 100}`;
}

export function lineOf(way: Way, { corner, room, spot }: Pen = flat): string {
  const [before, end] = endOf(way);
  const points = [...way.slice(0, -1), towards(end, before, room + 1)];
  return points
    .map((point, index) => {
      const previous = points[index - 1];
      const next = points[index + 1];
      if (previous === undefined) return `M ${spot(point)}`;
      if (next === undefined) return `L ${spot(point)}`;
      return `L ${spot(towards(point, previous, corner))} Q ${spot(point)} ${spot(towards(point, next, corner))}`;
    })
    .join(' ');
}

export function headOf(way: Way, { head, room, spot }: Pen = flat): string {
  const [before, end] = endOf(way);
  const tip = towards(end, before, room);
  const back = towards(tip, before, head.length);
  const x = ((tip[0] - back[0]) / head.length) * head.width;
  const y = ((tip[1] - back[1]) / head.length) * head.width;
  return `M ${spot([back[0] - y, back[1] + x])} L ${spot(tip)} L ${spot([back[0] + y, back[1] - x])}`;
}
