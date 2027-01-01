'use client';

import {
  type AnchorHTMLAttributes,
  cloneElement,
  createElement,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  useEffectEvent,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react';
import { classNames } from '../internal/class-names.ts';
import { around, climbingAt, lyingAt, type Slab, sideOf, topOf } from '../internal/isometry.ts';
import {
  frameOf,
  type LayerStackLayer,
  levelOf,
  middleOf,
  onTile,
  plateAt,
  plateNameOn,
  plateNoteOn,
  postsOn,
  stackOf,
  thicknessAt,
  tileAt,
} from './stack.ts';

export interface LayerStackProps {
  readonly label: string;
  readonly layers: readonly LayerStackLayer[];
  readonly chosen: string;
  readonly onChoose: (id: string) => void;
  readonly onOpen?: ((event: MouseEvent, id: string) => void) | undefined;
  readonly marked?: readonly string[] | undefined;
  readonly leaving?: boolean;
  readonly landing?: number;
  readonly onGone?: (() => void) | undefined;
  readonly renderLink?: (layer: LayerStackLayer) => ReactElement;
  readonly className?: string | undefined;
}

type LinkElementProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  readonly [mark: `data-${string}`]: string | number | undefined;
};

const focusRoom = 5;

function flag(is: boolean): '' | undefined {
  return is ? '' : undefined;
}

function isPlain({ metaKey, ctrlKey, shiftKey, altKey }: MouseEvent): boolean {
  return !(metaKey || ctrlKey || shiftKey || altKey);
}

function nativeLink({ href }: LayerStackLayer): ReactElement {
  return createElement('a', { href });
}

function Faces({ slab, thickness }: { readonly slab: Slab; readonly thickness: number }) {
  return (
    <>
      <path className="ds-layer-stack__side" d={sideOf(slab, thickness)} />
      <path className="ds-layer-stack__top" d={topOf(slab)} />
      <path className="ds-layer-stack__ring" d={topOf(around(slab, focusRoom))} />
    </>
  );
}

export function LayerStack({
  label,
  layers,
  chosen,
  onChoose,
  onOpen,
  marked,
  leaving = false,
  landing = 600,
  onGone,
  renderLink = nativeLink,
  className,
}: LayerStackProps) {
  const svg = useRef<SVGSVGElement>(null);
  const wasChosen = useRef(true);
  const gone = useEffectEvent(() => onGone?.());
  const stack = useMemo(() => stackOf(layers), [layers]);
  const { plates, tiles, floor } = stack;
  const top = plates.length;
  const openAt = levelOf(stack, chosen);
  const frame = frameOf(stack);

  useLayoutEffect(() => {
    const drawing = svg.current;
    if (!leaving || drawing === null) return;
    const { left, top: above, width } = drawing.getBoundingClientRect();
    const { x, y, width: across } = frameOf(stack);
    const [middle, height] = middleOf(stack, chosen);
    const scale = width / across;
    const away = {
      x: (window.innerWidth / 2 - left) / scale + x - middle,
      y: (landing - above) / scale + y - height,
    };
    drawing.style.setProperty('--_away-x', `${away.x}px`);
    drawing.style.setProperty('--_away-y', `${away.y}px`);
    let stopped = false;
    const moves = drawing
      .getAnimations({ subtree: true })
      .filter((animation) => animation instanceof CSSTransition);
    void Promise.allSettled(moves.map(({ finished }) => finished)).then(() => {
      if (!stopped) gone();
    });
    return () => {
      stopped = true;
    };
  }, [leaving, landing, chosen, stack]);

  function press(event: MouseEvent, { id, planned }: LayerStackLayer): void {
    const known = wasChosen.current;
    wasChosen.current = true;
    if (!isPlain(event)) return;
    if (known && !planned) {
      onOpen?.(event, id);
      return;
    }
    event.preventDefault();
    onChoose(id);
  }

  function link(layer: LayerStackLayer, level: number, kind: 'plate' | 'tile', drawn: ReactNode) {
    const { id, name, note, planned = false } = layer;
    const lit = marked === undefined ? id === chosen : marked.includes(id);
    const element = renderLink(layer) as ReactElement<LinkElementProps>;
    return cloneElement(
      element,
      {
        key: id,
        className: classNames(element.props.className, 'ds-layer-stack__layer'),
        'aria-label': `${name}, ${note}`,
        'aria-current': id === chosen ? 'true' : undefined,
        'data-kind': kind,
        'data-level': level,
        'data-planned': flag(planned),
        'data-lit': flag(lit),
        'data-under': flag(marked === undefined && openAt === top && level < top),
        'data-raised': flag(marked === undefined && level > openAt),
        'data-sunk': flag(level < openAt),
        onPointerDown: ({ pointerType }) => {
          wasChosen.current = marked === undefined && (pointerType !== 'touch' || id === chosen);
        },
        onPointerEnter: ({ pointerType }) => {
          if (!leaving && marked === undefined && pointerType !== 'touch') onChoose(id);
        },
        onFocus: ({ currentTarget }) => {
          if (!leaving && currentTarget.matches(':focus-visible')) onChoose(id);
        },
        onClick: (event) => press(event, layer),
      },
      <g className="ds-layer-stack__lift">{drawn}</g>
    );
  }

  return (
    <nav aria-label={label} className={classNames('ds-layer-stack', className)}>
      <svg
        ref={svg}
        className="ds-layer-stack__drawing"
        viewBox={`${frame.x} ${frame.y} ${frame.width} ${frame.height}`}
        role="presentation"
        data-across={floor.across}
        data-leaving={flag(leaving)}
      >
        {plates.map((plate, level) => {
          const slab = plateAt(level);
          return [
            link(
              plate,
              level,
              'plate',
              <>
                <Faces slab={slab} thickness={thicknessAt(level)} />
                <text className="ds-layer-stack__name" transform={lyingAt(...plateNameOn(slab))}>
                  {plate.name}
                </text>{' '}
                <text className="ds-layer-stack__note" transform={climbingAt(...plateNoteOn(slab))}>
                  {plate.note}
                </text>
              </>
            ),
            <g
              key={`${plate.id}-posts`}
              className="ds-layer-stack__posts"
              data-stretched={flag(marked === undefined && level === openAt)}
              data-raised={flag(marked === undefined && level > openAt)}
            >
              {postsOn(slab).map((post) => (
                <path key={post} className="ds-layer-stack__post" d={post} />
              ))}
            </g>,
          ];
        })}
        {tiles
          .map((tile, index) => {
            const slab = tileAt(floor, index, top);
            return link(
              tile,
              top,
              'tile',
              <>
                <Faces slab={slab} thickness={thicknessAt(top)} />
                <g transform={lyingAt(...onTile(slab, floor.logo), floor.logo.scale)}>
                  <path
                    className="ds-layer-stack__logo"
                    transform="translate(-4 -4)"
                    d={tile.logo.path}
                    fillRule={tile.logo.fillRule}
                  />
                </g>
                {floor.name === undefined ? null : (
                  <text
                    className="ds-layer-stack__name"
                    fontSize={floor.name.size}
                    transform={lyingAt(...onTile(slab, floor.name))}
                  >
                    {tile.name}
                  </text>
                )}
              </>
            );
          })
          .toReversed()}
      </svg>
    </nav>
  );
}
