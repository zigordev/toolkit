import type { Meta, StoryObj } from '@storybook/react-vite';
import { renderToString } from 'react-dom/server';
import { expect, waitFor } from 'storybook/test';
import { FlowMap, type FlowMapFlow, type FlowMapProps } from './flow-map.tsx';
import {
  type FlowMapLayout,
  frameOf,
  gridOf,
  headOf,
  lineOf,
  type Way,
  wayBetween,
} from './geometry.ts';

function box(element: Element): DOMRect {
  return element.getBoundingClientRect();
}

function one<Found extends Element = HTMLElement>(root: ParentNode, selector: string): Found {
  const element = root.querySelector<Found>(selector);
  if (!element) throw new Error(`Nothing matches ${selector}`);
  return element;
}

function every<Found extends Element = HTMLElement>(root: ParentNode, selector: string): Found[] {
  return [...root.querySelectorAll<Found>(selector)];
}

function boardOf(root: ParentNode, layout: FlowMapLayout): HTMLElement {
  return one(root, `.ds-flow-map__board[data-layout="${layout}"]`);
}

function pieceNamed(board: HTMLElement, name: string): HTMLElement {
  const piece = every(board, '.ds-flow-map__piece').find(
    (candidate) => one(candidate, '.ds-flow-map__name').textContent === name
  );
  if (!piece) throw new Error(`The map shows no ${name}`);
  return piece;
}

function litOn(board: HTMLElement): string[] {
  return every(board, '.ds-flow-map__piece[data-lit]')
    .map((piece) => [
      Number(one(piece, '.ds-flow-map__number').textContent),
      one(piece, '.ds-flow-map__name').textContent,
    ])
    .toSorted(([a], [b]) => Number(a) - Number(b))
    .map(([number, name]) => `${number} ${name}`);
}

function onScreen(path: SVGPathElement, share: number): DOMPoint {
  return path
    .getPointAtLength(path.getTotalLength() * share)
    .matrixTransform(path.getScreenCTM() ?? undefined);
}

function gapBetween({ x, y }: DOMPoint, { left, right, top, bottom }: DOMRect): number {
  return Math.hypot(Math.max(left - x, 0, x - right), Math.max(top - y, 0, y - bottom));
}

const visit: FlowMapFlow = {
  id: 'visit',
  label: 'A visit',
  title: 'How a visit is answered',
  text: 'The server has no open port. Visitors only ever meet Cloudflare.',
  steps: [
    { piece: 'browser', text: 'Opens the address.' },
    { piece: 'cloudflare', text: 'Brings the request in, over HTTPS only.' },
    { piece: 'web', text: 'Draws the page.' },
    { piece: 'api', text: 'Checks what the page asks for.' },
    { piece: 'database', text: 'Holds the data of this product alone.' },
  ],
  note: { icon: 'shield', text: 'A port scan of the server finds nothing.' },
};

const deploy: FlowMapFlow = {
  id: 'deploy',
  label: 'A deploy',
  title: 'How a change goes live',
  text: 'Every merge goes live by itself.',
  steps: [
    { piece: 'merge', text: 'A pull request joins main once its checks are green.' },
    { piece: 'image', text: 'GitHub builds one for each app.' },
    { piece: 'web', text: 'The new version starts beside the old one.' },
    { piece: 'api', after: ['image'], text: 'So does this one.' },
  ],
};

const alert: FlowMapFlow = {
  id: 'alert',
  label: 'An alert',
  title: 'How I hear that something broke',
  text: 'Nobody has to watch a screen.',
  steps: [
    { piece: 'database', text: 'Runs out of room.' },
    { piece: 'check', after: [], text: 'Asks the address from outside, every 5 minutes.' },
    { piece: 'rules', after: ['database', 'check'], text: 'Compare every answer.' },
    { piece: 'phone', text: 'Rings, with a link to what to do.' },
  ],
};

const harbour = {
  label: 'Show me',
  pieces: [
    { id: 'browser', icon: 'globe', name: 'Browser' },
    { id: 'cloudflare', icon: 'cloud', name: 'Cloudflare' },
    { id: 'web', icon: 'app-window', name: 'Web app' },
    { id: 'api', icon: 'server', name: 'API' },
    { id: 'database', icon: 'database', name: 'PostgreSQL' },
    { id: 'merge', icon: 'git-merge', name: 'Merge' },
    { id: 'image', icon: 'package', name: 'Image' },
    { id: 'check', icon: 'radar', name: 'Outside check' },
    { id: 'rules', icon: 'list-checks', name: 'Alert rules' },
    { id: 'phone', icon: 'smartphone', name: 'My phone' },
  ],
  places: [
    { id: 'visitor', name: 'Visitor', pieces: ['browser'] },
    { id: 'edge', name: 'Edge', pieces: ['cloudflare'] },
    { id: 'server', name: 'My server', pieces: ['web', 'api', 'database'] },
    { id: 'github', name: 'GitHub', pieces: ['merge', 'image'] },
    { id: 'grafana', name: 'Grafana', pieces: ['check', 'rules'] },
    { id: 'me', name: 'Me', pieces: ['phone'] },
  ],
  wide: [
    'browser cloudflare web api database check',
    'merge   image      .   .   .        rules',
    '.       .          .   .   .        phone',
  ],
  narrow: [
    'browser  cloudflare .',
    'database api        web',
    'rules    image      merge',
    'check    phone      .',
  ],
  flows: [visit, deploy, alert],
} satisfies FlowMapProps;

const ids = harbour.pieces.map(({ id }) => id);

function nameOf(id: string): string {
  const piece = harbour.pieces.find((candidate) => candidate.id === id);
  if (!piece) throw new Error(`The harbour has no ${id}`);
  return piece.name;
}

async function expectAsPlanned(root: ParentNode, layout: FlowMapLayout) {
  const board = boardOf(root, layout);
  const grid = gridOf(layout, harbour[layout], ids);
  const whole = box(board);
  const scale = whole.width / grid.width;
  await expect(getComputedStyle(boardOf(root, layout === 'wide' ? 'narrow' : 'wide')).display).toBe(
    'none'
  );
  await expect(whole.height).toBeCloseTo(grid.height, 0);
  for (const [id, planned] of grid.boxes) {
    const piece = box(pieceNamed(board, nameOf(id)));
    await expect(piece.left - whole.left).toBeCloseTo(planned.x * scale, 0);
    await expect(piece.top - whole.top).toBeCloseTo(planned.y, 0);
    await expect(piece.width).toBeCloseTo(planned.width * scale, 0);
    await expect(piece.height).toBeCloseTo(planned.height, 0);
  }
  const frames = every<SVGRectElement>(board, '.ds-flow-map__frame').map(box);
  const labels = every(board, '.ds-flow-map__place');
  await expect(frames).toHaveLength(harbour.places.length);
  for (const [index, place] of harbour.places.entries()) {
    const frame = frames[index] ?? new DOMRect();
    const label = labels.find((candidate) => candidate.textContent === place.name);
    if (!label) throw new Error(`The map does not name ${place.name}`);
    await expect(box(label).top).toBeGreaterThan(frame.top);
    await expect(box(label).left).toBeGreaterThan(frame.left);
    for (const id of place.pieces) {
      const piece = box(pieceNamed(board, nameOf(id)));
      await expect(piece.left).toBeGreaterThan(frame.left);
      await expect(piece.right).toBeLessThan(frame.right);
      await expect(piece.top).toBeGreaterThan(box(label).bottom);
      await expect(piece.bottom).toBeLessThan(frame.bottom);
    }
  }
}

async function expectArrows(
  root: ParentNode,
  layout: FlowMapLayout,
  arrows: readonly (readonly [from: string, to: string])[]
) {
  const board = boardOf(root, layout);
  const lines = every<SVGPathElement>(board, '.ds-flow-map__line');
  const heads = every<SVGPathElement>(board, '.ds-flow-map__head');
  await expect(lines).toHaveLength(arrows.length);
  await expect(heads).toHaveLength(arrows.length);
  for (const [index, [from, to]] of arrows.entries()) {
    const line = lines[index];
    const head = heads[index];
    if (!line || !head) throw new Error(`The map lacks the arrow from ${from} to ${to}`);
    await expect(gapBetween(onScreen(line, 0), box(pieceNamed(board, from)))).toBeLessThan(1);
    const gap = gapBetween(onScreen(head, 0.5), box(pieceNamed(board, to)));
    await expect(gap).toBeGreaterThan(0.5);
    await expect(gap).toBeLessThan(4);
  }
}

async function expectWholeNames(board: HTMLElement) {
  for (const name of every(board, '.ds-flow-map__name')) {
    const piece = name.closest('.ds-flow-map__piece');
    if (!piece) throw new Error(`${name.textContent} stands in no piece`);
    await expect(name.scrollWidth).toBeLessThanOrEqual(name.clientWidth + 1);
    if (name.textContent.includes(' ')) {
      await expect(box(name).left).toBeGreaterThanOrEqual(box(piece).left + 4);
      await expect(box(name).right).toBeLessThanOrEqual(box(piece).right - 4);
    }
    await expect(box(name).bottom).toBeLessThan(box(piece).bottom);
    await expect(box(one(piece, '.ds-icon')).top).toBeGreaterThan(box(piece).top);
  }
}

async function expectNoSidewaysScroll() {
  await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
}

function settle() {
  for (const animation of document.getAnimations()) animation.finish();
}

const meta = {
  title: 'Components/FlowMap',
  component: FlowMap,
  args: harbour,
  parameters: { layout: 'padded' },
  globals: { viewport: { value: 'computer', isRotated: false } },
} satisfies Meta<typeof FlowMap>;

export default meta;

type Story = StoryObj<typeof meta>;

export const OnAComputer: Story = {
  play: async ({ canvas, canvasElement }) => {
    await expectAsPlanned(canvasElement, 'wide');
    const board = boardOf(canvasElement, 'wide');
    await expect(litOn(board)).toEqual([
      '1 Browser',
      '2 Cloudflare',
      '3 Web app',
      '4 API',
      '5 PostgreSQL',
    ]);
    await expectArrows(canvasElement, 'wide', [
      ['Browser', 'Cloudflare'],
      ['Cloudflare', 'Web app'],
      ['Web app', 'API'],
      ['API', 'PostgreSQL'],
    ]);
    await expectWholeNames(board);

    await expect(canvas.getByRole('group', { name: 'Show me' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'A visit' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    await expect(canvas.getAllByRole('heading').map((title) => title.textContent)).toEqual([
      'How a visit is answered',
    ]);
    await expect(canvas.getAllByRole('listitem').map((step) => step.textContent)).toEqual([
      '1BrowserOpens the address.',
      '2CloudflareBrings the request in, over HTTPS only.',
      '3Web appDraws the page.',
      '4APIChecks what the page asks for.',
      '5PostgreSQLHolds the data of this product alone.',
    ]);
    await expect(canvas.getByText('A port scan of the server finds nothing.')).toBeVisible();
    const steps = canvas.getAllByRole('listitem').map(box);
    await expect(new Set(steps.map(({ top }) => top)).size).toBe(1);
    await expectNoSidewaysScroll();
    settle();
  },
};

export const OnAPhone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  play: async ({ canvas, canvasElement }) => {
    await expectAsPlanned(canvasElement, 'narrow');
    await expectArrows(canvasElement, 'narrow', [
      ['Browser', 'Cloudflare'],
      ['Cloudflare', 'Web app'],
      ['Web app', 'API'],
      ['API', 'PostgreSQL'],
    ]);
    await expectWholeNames(boardOf(canvasElement, 'narrow'));
    const steps = canvas.getAllByRole('listitem').map(box);
    await expect(new Set(steps.map(({ left }) => left)).size).toBe(1);
    await expectNoSidewaysScroll();
    settle();
  },
};

export const OnATablet: Story = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
  play: async ({ canvasElement }) => {
    await expectAsPlanned(canvasElement, 'wide');
    await expectWholeNames(boardOf(canvasElement, 'wide'));
    await expectNoSidewaysScroll();
    settle();
  },
};

export const InTheNarrowestColumn: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  decorators: [
    (Story) => (
      <div style={{ inlineSize: '18rem' }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    await expectAsPlanned(canvasElement, 'narrow');
    const board = boardOf(canvasElement, 'narrow');
    await expectWholeNames(board);
    const name = one(pieceNamed(board, 'Image'), '.ds-flow-map__name');
    const { height } = box(name);
    name.textContent = 'Components';
    await expect(box(name).height).toBe(height);
    name.textContent = 'Image';
    await expect(box(one(canvasElement, '.ds-flow-map__choice')).width).toBeLessThanOrEqual(288);
    const column = one(canvasElement, '.ds-flow-map').parentElement;
    if (!column) throw new Error('The map stands in no column');
    column.style.inlineSize = '20rem';
    await expectWholeNames(board);
    const wrapping = one(pieceNamed(board, 'Outside check'), '.ds-flow-map__name');
    await expect(box(wrapping).height).toBe(2 * height);
    await expect(getComputedStyle(wrapping).hyphens).toBe('manual');
    await expect(getComputedStyle(name).hyphens).toBe('auto');
    await expectNoSidewaysScroll();
    settle();
  },
};

export const ChooseAFlow: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const board = boardOf(canvasElement, 'wide');
    await userEvent.click(canvas.getByRole('button', { name: 'A deploy' }));
    await waitFor(() => expect(litOn(board)).toEqual(['1 Merge', '2 Image', '3 Web app', '4 API']));
    await expect(canvas.getAllByRole('heading').map((title) => title.textContent)).toEqual([
      'How a change goes live',
    ]);
    await expect(canvas.getByRole('button', { name: 'A visit' })).toHaveAttribute(
      'aria-pressed',
      'false'
    );
    await expect(canvas.getByText('Opens the address.')).not.toBeVisible();
    await expect(canvas.getByText('So does this one.')).toBeVisible();
    await expectArrows(canvasElement, 'wide', [
      ['Merge', 'Image'],
      ['Image', 'Web app'],
      ['Image', 'API'],
    ]);

    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'An alert' })).toHaveFocus();
    await userEvent.keyboard(' ');
    await waitFor(() =>
      expect(litOn(board)).toEqual([
        '1 PostgreSQL',
        '2 Outside check',
        '3 Alert rules',
        '4 My phone',
      ])
    );
    await expectArrows(canvasElement, 'wide', [
      ['PostgreSQL', 'Alert rules'],
      ['Outside check', 'Alert rules'],
      ['Alert rules', 'My phone'],
    ]);
    await waitFor(() => expect(document.getAnimations()).toHaveLength(0));
    for (const line of every(board, '.ds-flow-map__line')) {
      await expect(getComputedStyle(line).strokeDasharray).toBe('none');
    }
  },
};

export const BranchesOnAPhone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  args: { flows: [deploy, alert, visit] },
  play: async ({ canvas, canvasElement, userEvent }) => {
    await expectArrows(canvasElement, 'narrow', [
      ['Merge', 'Image'],
      ['Image', 'Web app'],
      ['Image', 'API'],
    ]);
    await userEvent.click(canvas.getByRole('button', { name: 'An alert' }));
    await waitFor(() =>
      expect(canvas.getByRole('heading', { name: 'How I hear that something broke' })).toBeVisible()
    );
    await expectArrows(canvasElement, 'narrow', [
      ['PostgreSQL', 'Alert rules'],
      ['Outside check', 'Alert rules'],
      ['Alert rules', 'My phone'],
    ]);
    settle();
  },
};

const lanes = ['a . . b . .', '. . c . . .', '. d . . . .'];

function wayOn(rows: readonly string[], places: readonly string[][], drawn: readonly Way[] = []) {
  const grid = gridOf('wide', rows, rows.join(' ').match(/\w+/g) ?? []);
  const frames = places.map((pieces) => frameOf(grid, pieces));
  return (from: string, to: string) => wayBetween(grid, frames, drawn, from, to);
}

export const TheWayOfAnArrow: Story = {
  play: async () => {
    const straight = wayOn(['a . b . . .'], [])('a', 'b');
    await expect(straight).toHaveLength(2);
    await expect(lineOf(straight)).toMatch(/^M \S+ 64 L \S+ 64$/);
    await expect(headOf(straight)).toMatch(/^M \S+ 68 L \S+ 64 L \S+ 60$/);

    const [start, turn, end] = wayOn(lanes, [])('d', 'b');
    await expect(turn[0]).toBe(start[0]);
    await expect(turn[1]).toBe(end?.[1]);

    const [out, around, into] = wayOn(lanes, [['a', 'c']])('d', 'b');
    await expect(around[1]).toBe(out[1]);
    await expect(around[0]).toBe(into?.[0]);

    const round = wayOn(['a . . . . .', 'c . . . . .', 'b . . . . .'], [])('a', 'b');
    await expect(round).toHaveLength(4);

    const beside = wayOn(['a . . . . .', 'b . . . . .'], [])('a', 'b');
    const [first] = beside;
    const [apart] = wayOn(['a . . . . .', 'b . . . . .'], [], [[[0, 0], first]])('a', 'b');
    await expect(apart).not.toEqual(first);
  },
};

export const RefusesAWrongMap: Story = {
  play: async () => {
    const drawing = (change: Partial<FlowMapProps>) => () =>
      renderToString(<FlowMap {...harbour} {...change} />);
    const [firstRow = '', secondRow = '', lastRow = ''] = harbour.wide;
    await expect(drawing({})).not.toThrow();
    await expect(drawing({ wide: ['browser cloudflare'] })).toThrow(
      'A row of the wide map has 6 cells, unlike "browser cloudflare"'
    );
    await expect(drawing({ wide: [firstRow, secondRow] })).toThrow(
      '"phone" stands on the wide map 0 times'
    );
    await expect(drawing({ wide: [firstRow, secondRow, lastRow, lastRow] })).toThrow(
      '"phone" stands on the wide map 2 times'
    );
    await expect(drawing({ narrow: [...harbour.narrow, 'crane . .'] })).toThrow(
      '"crane" on the narrow map is no piece'
    );
    await expect(
      drawing({ places: [{ id: 'far', name: 'Far', pieces: ['browser', 'web'] }] })
    ).toThrow('"cloudflare" stands among browser, web on the wide map');
    await expect(drawing({ places: [{ id: 'far', name: 'Far', pieces: ['crane'] }] })).toThrow(
      '"crane" does not stand on the wide map'
    );
    await expect(
      drawing({ flows: [{ ...visit, steps: [...visit.steps, ...visit.steps] }] })
    ).toThrow('The flow "visit" stops at one piece twice');
    await expect(
      drawing({
        pieces: [...'abcdefghi'].map((id) => ({ id, icon: 'globe', name: id })),
        places: [],
        wide: ['a b c d e f', 'g h i . . .'],
        narrow: ['a b c', 'd e f', 'g h i'],
        flows: [
          {
            ...visit,
            steps: [
              { piece: 'a', text: 'Starts.' },
              { piece: 'i', text: 'Ends.' },
            ],
          },
        ],
      })
    ).toThrow('No free way leads from "a" to "i" on the narrow map');
  },
};

export const ServerMarkup: Story = {
  play: async () => {
    const html = renderToString(<FlowMap {...harbour} className="harbour" />);
    await expect(html).toMatch(/^<div class="ds-flow-map harbour">/);
    await expect(html).not.toContain('style=');
    await expect(html.match(/ data-layout="(?:wide|narrow)" aria-hidden="true"/g)).toHaveLength(2);
    await expect(html.match(/<div class="ds-flow-map__flow">/g)).toHaveLength(1);
    await expect(html.match(/<div class="ds-flow-map__flow" hidden="">/g)).toHaveLength(2);
    for (const { title, steps } of harbour.flows) {
      await expect(html).toContain(`<h3 class="ds-flow-map__title">${title}</h3>`);
      for (const { text } of steps) await expect(html).toContain(String(text));
    }
  },
};
