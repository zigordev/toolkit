'use client';

import { type ReactNode, useState } from 'react';
import { Icon, type IconName } from '../icon/icon.tsx';
import { classNames } from '../internal/class-names.ts';
import { Segment, SegmentedControl } from '../segmented-control/segmented-control.tsx';
import {
  type FlowMapLayout,
  frameOf,
  type Grid,
  gridOf,
  headOf,
  lineOf,
  type Frame as PlaceFrame,
  type Way,
  wayBetween,
} from './geometry.ts';

export interface FlowMapPiece {
  readonly id: string;
  readonly icon: IconName;
  readonly name: string;
}

export interface FlowMapPlace {
  readonly id: string;
  readonly name: string;
  readonly pieces: readonly string[];
}

export interface FlowMapStep {
  readonly piece: string;
  readonly text: ReactNode;
  readonly after?: readonly string[];
}

export interface FlowMapFlow {
  readonly id: string;
  readonly label: string;
  readonly title: string;
  readonly text: ReactNode;
  readonly steps: readonly FlowMapStep[];
  readonly note?: { readonly icon: IconName; readonly text: ReactNode };
}

export interface FlowMapProps {
  readonly label: string;
  readonly pieces: readonly FlowMapPiece[];
  readonly places: readonly FlowMapPlace[];
  readonly wide: readonly string[];
  readonly narrow: readonly string[];
  readonly flows: readonly [FlowMapFlow, ...FlowMapFlow[]];
  readonly className?: string;
}

interface BoardProps extends Pick<FlowMapProps, 'pieces' | 'places' | 'flows'> {
  readonly layout: FlowMapLayout;
  readonly rows: readonly string[];
  readonly chosen: FlowMapFlow;
}

interface StepsProps extends Pick<FlowMapProps, 'pieces'> {
  readonly flow: FlowMapFlow;
  readonly hidden: boolean;
}

function arrowsOf(grid: Grid, frames: readonly PlaceFrame[], { id, steps }: FlowMapFlow) {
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

function Board({ layout, rows, pieces, places, flows, chosen }: BoardProps) {
  const grid = gridOf(
    layout,
    rows,
    pieces.map(({ id }) => id)
  );
  const frames = places.map((place) => frameOf(grid, place.pieces));
  const arrows = new Map(flows.map((flow) => [flow.id, arrowsOf(grid, frames, flow)]));
  const steps = arrows.get(chosen.id) ?? [];
  return (
    <div className="ds-flow-map__board" data-layout={layout} aria-hidden="true">
      <svg
        className="ds-flow-map__drawing"
        viewBox={`0 0 ${grid.width} ${grid.height}`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {frames.map(({ box, cell }) => (
          <rect key={cell} className="ds-flow-map__frame" rx={16} {...box} />
        ))}
        <g key={chosen.id}>
          {steps.map(({ piece, ways }) =>
            ways.length > 0 ? (
              <g key={piece} className="ds-flow-map__arrows">
                {ways.map((way) => (
                  <g key={lineOf(way)}>
                    <path className="ds-flow-map__line" d={lineOf(way)} pathLength={1} />
                    <path className="ds-flow-map__head" d={headOf(way)} />
                  </g>
                ))}
              </g>
            ) : null
          )}
        </g>
      </svg>
      {grid.cells.map((id, cell) => {
        const piece = pieces.find((candidate) => candidate.id === id);
        const place = places[frames.findIndex((frame) => frame.cell === cell)];
        const number = steps.findIndex((step) => step.piece === id) + 1;
        return (
          <div key={id ?? `empty-${cell}`} className="ds-flow-map__cell">
            {place ? <span className="ds-flow-map__place">{place.name}</span> : null}
            {piece ? (
              <span className="ds-flow-map__piece" data-lit={number > 0 ? '' : undefined}>
                <Icon name={piece.icon} />
                <span
                  className="ds-flow-map__name"
                  data-wraps={/[ -]/.test(piece.name) ? '' : undefined}
                >
                  {piece.name}
                </span>
                {number > 0 ? <span className="ds-flow-map__number">{number}</span> : null}
              </span>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

function Steps({ flow, pieces, hidden }: StepsProps) {
  return (
    <div className="ds-flow-map__flow" hidden={hidden}>
      <h3 className="ds-flow-map__title">{flow.title}</h3>
      <div className="ds-flow-map__text">{flow.text}</div>
      <ol className="ds-flow-map__steps">
        {flow.steps.map((step, index) => (
          <li key={step.piece} className="ds-flow-map__step">
            <p className="ds-flow-map__step-name">
              <span className="ds-flow-map__number">{index + 1}</span>
              {pieces.find(({ id }) => id === step.piece)?.name}
            </p>
            <div className="ds-flow-map__step-text">{step.text}</div>
          </li>
        ))}
      </ol>
      {flow.note ? (
        <div className="ds-flow-map__note">
          <Icon name={flow.note.icon} />
          <div>{flow.note.text}</div>
        </div>
      ) : null}
    </div>
  );
}

export function FlowMap({ label, pieces, places, wide, narrow, flows, className }: FlowMapProps) {
  const [id, setId] = useState(flows[0].id);
  const chosen = flows.find((flow) => flow.id === id) ?? flows[0];
  const board = { pieces, places, flows, chosen };
  return (
    <div className={classNames('ds-flow-map', className)}>
      <div className="ds-flow-map__choice">
        <span className="ds-flow-map__label" aria-hidden="true">
          {label}
        </span>
        <SegmentedControl label={label}>
          {flows.map((flow) => (
            <Segment key={flow.id} current={flow === chosen} onClick={() => setId(flow.id)}>
              {flow.label}
            </Segment>
          ))}
        </SegmentedControl>
      </div>
      <Board {...board} layout="wide" rows={wide} />
      <Board {...board} layout="narrow" rows={narrow} />
      {flows.map((flow) => (
        <Steps key={flow.id} flow={flow} pieces={pieces} hidden={flow !== chosen} />
      ))}
    </div>
  );
}
