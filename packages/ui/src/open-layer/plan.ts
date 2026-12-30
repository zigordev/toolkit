import type { FlowMapFlow, FlowMapPiece, FlowMapPlace } from '../flow-map/flow-map.tsx';
import {
  type Arrival,
  arrowsOf,
  type Box,
  boxOf,
  endOf,
  type Frame,
  frameOf,
  type Grid,
  gridOf,
  type Pen,
  type Point,
  passes,
  type Way,
} from '../flow-map/geometry.ts';
import { type Slab, seen } from '../internal/isometry.ts';

export interface Island {
  readonly name: string;
  readonly box: Box;
  readonly signAt: number;
}

export interface Plan {
  readonly grid: Grid;
  readonly islands: readonly Island[];
  readonly arrows: ReadonlyMap<string, readonly Arrival[]>;
}

export interface PlanTexts {
  readonly pieces: readonly FlowMapPiece[];
  readonly places: readonly FlowMapPlace[];
  readonly rows: readonly string[];
  readonly flows: readonly FlowMapFlow[];
}

type Leg = readonly [from: Point, to: Point];

export const pieceHeight = 15;

const mostRows = 4;
const letter = 9.1;
const signIndent = 2;
const besideTheMiddle = 8;
const roundCorner = 14;
const pen = { corner: 11, head: { length: 8, width: 5 }, room: 3 } as const;

export function signBoxOf({ name, box, signAt }: Island): Box {
  return {
    x: signAt - 6,
    y: box.y + box.height - 32,
    width: name.length * letter + 12,
    height: 26,
  };
}

function islandOf(grid: Grid, { box, pieces }: Frame, name: string, ways: readonly Way[]): Island {
  const boxes = pieces.map((id) => boxOf(grid, id));
  const starts = [...new Set(boxes.map(({ x }) => x))].sort((a, b) => a - b);
  const indented = starts.map((x) => x + signIndent);
  const beside = starts.map((x) => x + signIndent + (boxes[0]?.width ?? 0) / 2 + besideTheMiddle);
  const at = (signAt: number): Island => ({ name, box, signAt });
  const crossed = (island: Island) => ways.filter((way) => passes(way, signBoxOf(island))).length;
  const [first = box.x] = indented;
  const [best = at(first)] = [
    first,
    ...[...indented, ...beside].filter((x) => x + name.length * letter < box.x + box.width - 6),
  ]
    .map(at)
    .sort((a, b) => crossed(a) - crossed(b));
  return best;
}

function legsOf(way: Way): readonly Leg[] {
  return way.slice(1).map((to, index): Leg => [way[index] ?? to, to]);
}

function movedTo(way: Way, leg: Leg, x: number): Way {
  const [first, second, ...others] = way;
  const moved = (point: Point): Point => (leg.includes(point) ? [x, point[1]] : point);
  return [moved(first), moved(second), ...others.map(moved)];
}

function pieceAtTheEndOf([[x, from], [, to]]: Leg, { boxes }: Grid): Box | undefined {
  return [...boxes.values()].find(
    (box) =>
      x > box.x &&
      x < box.x + box.width &&
      [box.y, box.y + box.height].some((edge) => edge === from || edge === to)
  );
}

function besideTheSigns(way: Way, grid: Grid, signs: readonly Box[]): Way {
  return legsOf(way).reduce<Way>((current, leg) => {
    const [[, from], [, to]] = leg;
    const sign = signs.find((box) => passes(leg, box));
    const touched = pieceAtTheEndOf(leg, grid);
    if (sign === undefined || touched === undefined) return current;
    const free = [sign.x + sign.width + 2, sign.x - 2].find((x) => {
      const beside: Leg = [
        [x, from],
        [x, to],
      ];
      return (
        x >= touched.x + roundCorner &&
        x <= touched.x + touched.width - roundCorner &&
        !signs.some((box) => passes(beside, box))
      );
    });
    return free === undefined ? current : movedTo(current, leg, free);
  }, way);
}

export function planOf({ pieces, places, rows, flows }: PlanTexts): Plan {
  if (rows.length > mostRows) {
    throw new Error(`An opened layer holds up to ${mostRows} rows, not ${rows.length}`);
  }
  const grid = gridOf(
    'layer',
    rows,
    pieces.map(({ id }) => id)
  );
  const frames = places.map((place) => ({ name: place.name, frame: frameOf(grid, place.pieces) }));
  const straight = flows.map((flow) => ({
    id: flow.id,
    arrivals: arrowsOf(
      grid,
      frames.map(({ frame }) => frame),
      flow
    ),
  }));
  const ways = straight.flatMap(({ arrivals }) => arrivals.flatMap((arrival) => arrival.ways));
  const islands = frames.map(({ name, frame }) => islandOf(grid, frame, name, ways));
  const signs = islands.map(signBoxOf);
  return {
    grid,
    islands,
    arrows: new Map(
      straight.map(({ id, arrivals }) => [
        id,
        arrivals.map((arrival) => ({
          piece: arrival.piece,
          ways: arrival.ways.map((way) => besideTheSigns(way, grid, signs)),
        })),
      ])
    ),
  };
}

export function slabOf(box: Box, { width }: Grid, corner: number, level: number): Slab {
  return {
    x: box.y,
    y: width - box.x - box.width,
    width: box.height,
    depth: box.width,
    corner,
    level,
  };
}

export function depthOf({ x, y }: Box): number {
  return y - x;
}

export function penFor(way: Way, { width }: Grid): Pen {
  const [before, end] = endOf(way);
  const behind = end[1] > before[1] || end[0] < before[0];
  return {
    ...pen,
    room: behind ? pen.room + pieceHeight : pen.room,
    spot: ([x, y]) => seen(y, width - x),
  };
}
