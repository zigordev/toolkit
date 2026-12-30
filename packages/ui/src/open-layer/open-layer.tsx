'use client';

import { type ReactNode, useMemo, useState } from 'react';
import { Button } from '../button/button.tsx';
import type { FlowMapFlow, FlowMapPiece, FlowMapPlace } from '../flow-map/flow-map.tsx';
import { boxOf, headOf, lineOf, type Way } from '../flow-map/geometry.ts';
import { Icon } from '../icon/icon.tsx';
import { classNames } from '../internal/class-names.ts';
import { climbingAt, short, sideOf, topOf, widthOf } from '../internal/isometry.ts';
import { depthOf, penFor, pieceHeight, planOf, slabOf } from './plan.ts';
import { StepPlate } from './step-plate.tsx';

export interface OpenLayerProps {
  readonly label: string;
  readonly pieces: readonly FlowMapPiece[];
  readonly places: readonly FlowMapPlace[];
  readonly rows: readonly string[];
  readonly flows: readonly [FlowMapFlow, ...FlowMapFlow[]];
  readonly children: ReactNode;
  readonly className?: string | undefined;
}

interface Pointing {
  readonly pointed: string | undefined;
  readonly onPoint: (piece: string | undefined) => void;
}

interface DrawingProps
  extends Pointing,
    Pick<OpenLayerProps, 'pieces' | 'places' | 'rows' | 'flows'> {
  readonly chosen: FlowMapFlow;
}

interface FlowProps extends Pointing, Pick<OpenLayerProps, 'pieces'> {
  readonly flow: FlowMapFlow;
  readonly hidden: boolean;
}

const longName = 13;

function flag(is: boolean): '' | undefined {
  return is ? '' : undefined;
}

function Drawing({ pieces, places, rows, flows, chosen, pointed, onPoint }: DrawingProps) {
  const { grid, islands, arrows } = useMemo(
    () => planOf({ pieces, places, rows, flows }),
    [pieces, places, rows, flows]
  );
  const steps = arrows.get(chosen.id) ?? [];
  const lineFor = (way: Way) => lineOf(way, penFor(way, grid));
  const left = widthOf(grid.width, 0);
  const width = widthOf(grid.width, grid.height);
  const height = (grid.width + grid.height) / 2;
  return (
    <svg
      className="ds-open-layer__drawing"
      viewBox={`${short(-left - 1)} ${-pieceHeight - 6} ${short(width + 2)} ${short(height + pieceHeight + 19)}`}
      aria-hidden="true"
    >
      {islands
        .toSorted((a, b) => depthOf(a.box) - depthOf(b.box))
        .map(({ name, box, signAt }) => {
          const slab = slabOf(box, grid, 14, 0);
          return (
            <g key={name}>
              <path className="ds-open-layer__ground-side" d={sideOf(slab, 11)} />
              <path className="ds-open-layer__ground" d={topOf(slab)} />
              <text
                className="ds-open-layer__sign"
                transform={climbingAt(box.y + box.height - 12, grid.width - signAt, 0)}
              >
                {name}
              </text>
            </g>
          );
        })}
      <g key={chosen.id} className="ds-open-layer__route">
        {steps.flatMap(({ ways }) =>
          ways.map((way) => (
            <path key={lineFor(way)} className="ds-open-layer__casing" d={lineFor(way)} />
          ))
        )}
        <g>
          {steps.map(({ piece, ways }) => (
            <g key={piece} className="ds-open-layer__arrows">
              {ways.map((way) => (
                <g key={lineFor(way)}>
                  <path className="ds-open-layer__line" pathLength="1" d={lineFor(way)} />
                  <path className="ds-open-layer__head" d={headOf(way, penFor(way, grid))} />
                  <path className="ds-open-layer__pulse" pathLength="1" d={lineFor(way)} />
                </g>
              ))}
            </g>
          ))}
        </g>
      </g>
      {pieces
        .map((piece) => ({ ...piece, box: boxOf(grid, piece.id) }))
        .sort((a, b) => depthOf(a.box) - depthOf(b.box))
        .map(({ id, icon, name, box }) => {
          const slab = slabOf(box, grid, 11, pieceHeight);
          const at = (x: number, y: number) =>
            climbingAt(box.y + y, grid.width - box.x - x, pieceHeight);
          const number = steps.findIndex(({ piece }) => piece === id) + 1;
          return (
            <g
              key={id}
              className="ds-open-layer__piece"
              data-piece={id}
              data-lit={flag(number > 0)}
              data-now={flag(id === pointed)}
              onPointerEnter={() => onPoint(id)}
              onPointerLeave={() => onPoint(undefined)}
            >
              <g className="ds-open-layer__lift">
                <path className="ds-open-layer__piece-side" d={sideOf(slab, pieceHeight)} />
                <path className="ds-open-layer__piece-top" d={topOf(slab)} />
                <g transform={at(12, 10)}>
                  <Icon name={icon} />
                </g>
                <text
                  className="ds-open-layer__name"
                  data-long={flag(name.length > longName)}
                  transform={at(13, box.height - 15)}
                >
                  {name}
                </text>
                {number > 0 ? (
                  <text
                    className="ds-open-layer__number"
                    textAnchor="end"
                    transform={at(box.width - 13, 27)}
                  >
                    {number}
                  </text>
                ) : null}
              </g>
            </g>
          );
        })}
    </svg>
  );
}

function Flow({ flow, pieces, hidden, pointed, onPoint }: FlowProps) {
  return (
    <section className="ds-open-layer__flow" aria-label={flow.title} hidden={hidden}>
      <div className="ds-open-layer__says">
        <h2 className="ds-open-layer__title">{flow.title}</h2>
        <div className="ds-open-layer__text">{flow.text}</div>
      </div>
      <div className="ds-open-layer__below">
        <ol className="ds-open-layer__steps">
          {flow.steps.map(({ piece: id, text }, index) => {
            const piece = pieces.find((candidate) => candidate.id === id);
            return piece === undefined ? null : (
              <li
                key={id}
                className="ds-open-layer__step"
                data-now={flag(id === pointed)}
                onPointerEnter={() => onPoint(id)}
                onPointerLeave={() => onPoint(undefined)}
              >
                <StepPlate icon={piece.icon} />
                <div className="ds-open-layer__words">
                  <h3 className="ds-open-layer__step-name">
                    <span className="ds-open-layer__step-number">{index + 1}</span> {piece.name}
                  </h3>
                  <div className="ds-open-layer__step-text">{text}</div>
                </div>
              </li>
            );
          })}
        </ol>
        {flow.note ? (
          <div className="ds-open-layer__note">
            <Icon name={flow.note.icon} />
            <div>{flow.note.text}</div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export function OpenLayer({
  label,
  pieces,
  places,
  rows,
  flows,
  children,
  className,
}: OpenLayerProps) {
  const [id, setId] = useState(flows[0].id);
  const [pointed, setPointed] = useState<string>();
  const chosen = flows.find((flow) => flow.id === id) ?? flows[0];
  const pointing: Pointing = { pointed, onPoint: setPointed };
  return (
    <div className={classNames('ds-open-layer', className)}>
      <div className="ds-open-layer__body">
        <div className="ds-open-layer__heading">{children}</div>
        <Drawing
          pieces={pieces}
          places={places}
          rows={rows}
          flows={flows}
          chosen={chosen}
          {...pointing}
        />
        <fieldset className="ds-open-layer__choice" aria-label={label}>
          {flows.map((flow) => (
            <Button
              key={flow.id}
              className="ds-open-layer__option"
              variant={flow === chosen ? 'solid' : 'ghost'}
              tone={flow === chosen ? 'accent' : 'neutral'}
              aria-pressed={flow === chosen}
              onClick={() => setId(flow.id)}
            >
              {flow.label}
            </Button>
          ))}
        </fieldset>
        {flows.map((flow) => (
          <Flow key={flow.id} flow={flow} pieces={pieces} hidden={flow !== chosen} {...pointing} />
        ))}
      </div>
    </div>
  );
}
