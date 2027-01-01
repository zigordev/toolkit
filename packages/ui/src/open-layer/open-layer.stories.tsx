import type { Meta, StoryObj } from '@storybook/react-vite';
import { renderToString } from 'react-dom/server';
import { expect, waitFor } from 'storybook/test';
import type { FlowMapFlow } from '../flow-map/flow-map.tsx';
import { boxOf, endOf, headOf, lineOf, passes, type Way } from '../flow-map/geometry.ts';
import { OpenLayer, type OpenLayerProps } from './open-layer.tsx';
import { type Plan, penFor, planOf, signBoxOf } from './plan.ts';

const visit: FlowMapFlow = {
  id: 'visit',
  label: 'A visit',
  title: 'How a visit is answered',
  text: 'The server has no open port. Visitors only ever meet Cloudflare.',
  steps: [
    { piece: 'browser', text: 'Opens the address.' },
    { piece: 'cloudflare', text: 'Brings the request in, over HTTPS only.' },
    { piece: 'proxy', text: 'Knows which product answers to the name.' },
    { piece: 'web', text: 'Draws the page.' },
    { piece: 'api', text: 'Checks what the page asks for.' },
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
    { piece: 'commands', text: 'Tells the server which image to run.' },
    { piece: 'version', text: 'Starts beside the old one.' },
    { piece: 'api', text: 'Moves over once the new version answers.' },
  ],
};

const alert: FlowMapFlow = {
  id: 'alert',
  label: 'An alert',
  title: 'How I hear that something broke',
  text: 'Nobody has to watch a screen.',
  steps: [
    { piece: 'api', text: 'Counts its own errors.' },
    { piece: 'collector', text: 'Sends the numbers on.' },
    { piece: 'check', after: [], text: 'Asks the address from outside, every 5 minutes.' },
    { piece: 'rules', after: ['collector', 'check'], text: 'Compare every answer.' },
    { piece: 'phone', text: 'Rings, with a link to what to do.' },
  ],
};

const harbour = {
  label: 'Show me',
  pieces: [
    { id: 'browser', icon: 'globe', name: 'Browser' },
    { id: 'cloudflare', icon: 'cloud', name: 'Cloudflare' },
    { id: 'proxy', icon: 'waypoints', name: 'Proxy' },
    { id: 'web', icon: 'app-window', name: 'Web app' },
    { id: 'collector', icon: 'activity', name: 'Collector' },
    { id: 'dashboards', icon: 'chart-column', name: 'Dashboards' },
    { id: 'version', icon: 'layers', name: 'New version' },
    { id: 'api', icon: 'server', name: 'API' },
    { id: 'queue', icon: 'arrow-left-right', name: 'Queue' },
    { id: 'rules', icon: 'list-checks', name: 'Alert rules' },
    { id: 'merge', icon: 'git-merge', name: 'Merge' },
    { id: 'image', icon: 'package', name: 'Image' },
    { id: 'database', icon: 'database', name: 'PostgreSQL' },
    { id: 'restore', icon: 'archive-restore', name: 'Restore test' },
    { id: 'check', icon: 'radar', name: 'Outside check' },
    { id: 'commands', icon: 'terminal', name: 'Remote terminal' },
    { id: 'copies', icon: 'lock', name: 'Copies' },
    { id: 'phone', icon: 'smartphone', name: 'My phone' },
  ],
  places: [
    { id: 'visitor', name: 'Visitor', pieces: ['browser'] },
    { id: 'edge', name: 'Edge', pieces: ['cloudflare'] },
    {
      id: 'server',
      name: 'My server',
      pieces: ['proxy', 'web', 'collector', 'version', 'api', 'queue', 'database', 'restore'],
    },
    { id: 'github', name: 'GitHub', pieces: ['merge', 'image'] },
    { id: 'cloud', name: 'Cloud', pieces: ['commands', 'copies'] },
    { id: 'grafana', name: 'Grafana', pieces: ['dashboards', 'rules', 'check'] },
    { id: 'me', name: 'Me', pieces: ['phone'] },
  ],
  rows: [
    'browser cloudflare proxy web collector dashboards',
    '. . version api queue rules',
    'merge image . database restore check',
    '. . commands copies . phone',
  ],
  flows: [visit, deploy, alert],
  children: (
    <>
      <h1>Harbour</h1>
      <p>One small server that every product of the harbour runs on.</p>
    </>
  ),
} satisfies OpenLayerProps;

function one<Found extends Element = HTMLElement>(root: ParentNode, selector: string): Found {
  const element = root.querySelector<Found>(selector);
  if (!element) throw new Error(`Nothing matches ${selector}`);
  return element;
}

function every<Found extends Element = HTMLElement>(root: ParentNode, selector: string): Found[] {
  return [...root.querySelectorAll<Found>(selector)];
}

function box(element: Element): DOMRect {
  return element.getBoundingClientRect();
}

function pieceNamed(root: ParentNode, name: string): SVGGElement {
  const piece = every<SVGGElement>(root, '.ds-open-layer__piece').find(
    (candidate) => one(candidate, '.ds-open-layer__name').textContent === name
  );
  if (!piece) throw new Error(`The layer shows no ${name}`);
  return piece;
}

function namesWith(root: ParentNode, mark: string): (string | null)[] {
  return every(root, `.ds-open-layer__piece[${mark}]`).map(
    (piece) => one(piece, '.ds-open-layer__name').textContent
  );
}

function litOn(root: ParentNode): string[] {
  return every(root, '.ds-open-layer__piece[data-lit]')
    .map((piece) => [
      Number(one(piece, '.ds-open-layer__number').textContent),
      one(piece, '.ds-open-layer__name').textContent,
    ])
    .toSorted(([a], [b]) => Number(a) - Number(b))
    .map(([number, name]) => `${number} ${name}`);
}

function covers(piece: SVGGElement, { x, y }: DOMPoint): boolean {
  return every<SVGRectElement>(piece, '.ds-open-layer__lift > rect').some((face) =>
    face.isPointInFill(new DOMPoint(x, y))
  );
}

function ways(root: ParentNode, name: 'line' | 'head'): SVGPathElement[] {
  return every<SVGPathElement>(root, `.ds-open-layer__${name}`);
}

async function expectArrows(
  root: ParentNode,
  arrows: readonly (readonly [from: string, to: string])[]
) {
  const lines = ways(root, 'line');
  const heads = ways(root, 'head');
  await expect(lines).toHaveLength(arrows.length);
  await expect(heads).toHaveLength(arrows.length);
  for (const [index, [from, to]] of arrows.entries()) {
    const line = lines[index];
    const head = heads[index];
    if (!line || !head) throw new Error(`The layer lacks the arrow from ${from} to ${to}`);
    const { x, y } = line.getPointAtLength(0);
    const top = one<SVGRectElement>(pieceNamed(root, from), '.ds-open-layer__piece-top');
    await expect(top.isPointInStroke(new DOMPoint(x, y))).toBe(true);
    const tip = head.getPointAtLength(head.getTotalLength() / 2);
    const before = line.getPointAtLength(line.getTotalLength() - 1);
    const end = line.getPointAtLength(line.getTotalLength());
    const further = (distance: number) =>
      new DOMPoint(tip.x + (end.x - before.x) * distance, tip.y + (end.y - before.y) * distance);
    await expect(covers(pieceNamed(root, to), tip)).toBe(false);
    await expect(covers(pieceNamed(root, to), further(8))).toBe(true);
  }
}

async function expectWholeNames(root: ParentNode, { grid }: Plan) {
  await document.fonts.ready;
  for (const { id, name } of harbour.pieces) {
    const text = one<SVGTextElement>(pieceNamed(root, name), '.ds-open-layer__name');
    await expect(text.getComputedTextLength()).toBeLessThanOrEqual(boxOf(grid, id).width - 26);
  }
}

async function expectClear(element: HTMLElement) {
  await document.fonts.ready;
  element.scrollIntoView({ block: 'center' });
  const { left, top, width, height } = box(element);
  const shares = [0, 0.25, 0.5, 0.75, 1];
  const covered = shares.flatMap((across) =>
    shares.flatMap((down) =>
      document
        .elementsFromPoint(left + width * across, top + height * down)
        .filter((shape) => shape.matches('.ds-open-layer__drawing *'))
        .map((shape) => shape.getAttribute('class'))
    )
  );
  await expect(covered).toEqual([]);
}

async function expectNoSidewaysScroll() {
  await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
}

function settle() {
  for (const animation of document.getAnimations()) animation.finish();
  window.scrollTo(0, 0);
}

const meta = {
  title: 'Components/OpenLayer',
  component: OpenLayer,
  args: harbour,
  parameters: { layout: 'padded' },
  globals: { viewport: { value: 'computer', isRotated: false } },
} satisfies Meta<typeof OpenLayer>;

export default meta;

type Story = StoryObj<typeof meta>;

export const OnAComputer: Story = {
  play: async ({ canvas, canvasElement }) => {
    settle();
    await expect(one(canvasElement, '.ds-open-layer__drawing')).toBeVisible();
    await expect(litOn(canvasElement)).toEqual([
      '1 Browser',
      '2 Cloudflare',
      '3 Proxy',
      '4 Web app',
      '5 API',
    ]);
    await expectArrows(canvasElement, [
      ['Browser', 'Cloudflare'],
      ['Cloudflare', 'Proxy'],
      ['Proxy', 'Web app'],
      ['Web app', 'API'],
    ]);
    await expectWholeNames(canvasElement, planOf(harbour));
    await expect(
      every(canvasElement, '.ds-open-layer__sign')
        .map((sign) => sign.textContent)
        .toSorted()
    ).toEqual(harbour.places.map(({ name }) => name).toSorted());

    await expect(canvas.getByRole('group', { name: 'Show me' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'A visit' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    await expect(canvas.getByRole('region', { name: 'How a visit is answered' })).toBeVisible();
    await expect(
      canvas.getAllByRole('heading', { level: 2 }).map((title) => title.textContent)
    ).toEqual(['How a visit is answered']);
    await expect(canvas.getAllByRole('listitem').map((step) => step.textContent)).toEqual([
      '1 BrowserOpens the address.',
      '2 CloudflareBrings the request in, over HTTPS only.',
      '3 ProxyKnows which product answers to the name.',
      '4 Web appDraws the page.',
      '5 APIChecks what the page asks for.',
    ]);
    await expect(canvas.getByText('A port scan of the server finds nothing.')).toBeVisible();
    const steps = canvas.getAllByRole('listitem').map(box);
    await expect(new Set(steps.map(({ top }) => top)).size).toBe(1);
    for (const plate of every(canvasElement, '.ds-open-layer__plate')) {
      await expect(plate).not.toBeVisible();
    }
    await expectNoSidewaysScroll();
  },
};

export const OnAPhone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  play: async ({ canvas, canvasElement }) => {
    settle();
    await expect(one(canvasElement, '.ds-open-layer__drawing')).not.toBeVisible();
    const steps = canvas.getAllByRole('listitem');
    await expect(new Set(steps.map((step) => box(step).left)).size).toBe(1);
    const plates = steps.map((step) => box(one(step, '.ds-open-layer__plate')));
    for (const [index, plate] of plates.entries()) {
      const words = box(one(steps[index] ?? canvasElement, '.ds-open-layer__words'));
      await expect(plate.right).toBeLessThan(words.left);
      await expect(plate.top).toBeGreaterThan(plates[index - 1]?.bottom ?? 0);
    }
    const choice = box(canvas.getByRole('group', { name: 'Show me' }));
    await expect(choice.bottom).toBeLessThan(
      box(canvas.getByRole('heading', { name: 'How a visit is answered' })).top
    );
    await expectNoSidewaysScroll();
  },
};

export const InEveryWidth: Story = {
  args: {
    children: (
      <>
        <h1>A harbour with a long name</h1>
        <p>
          One small server that every product of the harbour runs on, with the watch that says when
          one of them stops, and the way back to the version before.
        </p>
      </>
    ),
  },
  decorators: [
    (Story) => (
      <div data-column="">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas, canvasElement, userEvent }) => {
    settle();
    const column = one(canvasElement, '[data-column]');
    const whole = one(canvasElement, '.ds-open-layer');
    const drawing = one(canvasElement, '.ds-open-layer__drawing');
    column.style.inlineSize = '54.9rem';
    await expect(drawing).not.toBeVisible();
    for (const [index, width] of ['55rem', '64rem', '72rem', '78rem'].entries()) {
      column.style.inlineSize = width;
      const flow = harbour.flows[index % harbour.flows.length] ?? visit;
      await userEvent.click(canvas.getByRole('button', { name: flow.label }));
      settle();
      await expect(drawing).toBeVisible();
      const heading = one(canvasElement, '.ds-open-layer__heading');
      const choice = one(canvasElement, '.ds-open-layer__choice');
      await expect(box(choice).left).toBeGreaterThan(box(heading).right);
      await expectClear(heading);
      await expectClear(choice);
      await expectClear(canvas.getByRole('heading', { name: flow.title }));
      await expectClear(canvas.getByText(String(flow.text)));
      await expectClear(canvas.getByRole('list'));
      const grounds = every(canvasElement, '.ds-open-layer__ground, .ds-open-layer__ground-side');
      await expect(Math.min(...grounds.map((ground) => box(ground).top))).toBeGreaterThan(
        box(whole).top
      );
      await expect(Math.min(...grounds.map((ground) => box(ground).left))).toBeGreaterThan(
        box(whole).left - 1
      );
      await expect(Math.max(...grounds.map((ground) => box(ground).right))).toBeLessThan(
        box(whole).right + 1
      );
    }
    column.style.removeProperty('inline-size');
    settle();
  },
};

export const ChooseAFlow: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'A deploy' }));
    await waitFor(() =>
      expect(litOn(canvasElement)).toEqual([
        '1 Merge',
        '2 Image',
        '3 Remote terminal',
        '4 New version',
        '5 API',
      ])
    );
    settle();
    await expectArrows(canvasElement, [
      ['Merge', 'Image'],
      ['Image', 'Remote terminal'],
      ['Remote terminal', 'New version'],
      ['New version', 'API'],
    ]);
    await expect(canvas.getByRole('heading', { name: 'How a change goes live' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'A visit' })).toHaveAttribute(
      'aria-pressed',
      'false'
    );
    await expect(canvas.getByText('How a visit is answered')).not.toBeVisible();
    await expect(canvas.getByText('Opens the address.')).not.toBeVisible();
    await expect(canvas.getByText('A port scan of the server finds nothing.')).not.toBeVisible();

    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'An alert' })).toHaveFocus();
    await userEvent.keyboard(' ');
    await waitFor(() =>
      expect(litOn(canvasElement)).toEqual([
        '1 API',
        '2 Collector',
        '3 Outside check',
        '4 Alert rules',
        '5 My phone',
      ])
    );
    settle();
    await expectArrows(canvasElement, [
      ['API', 'Collector'],
      ['Collector', 'Alert rules'],
      ['Outside check', 'Alert rules'],
      ['Alert rules', 'My phone'],
    ]);
  },
};

export const ButtonsStayInPlace: Story = {
  args: {
    flows: [
      { ...visit, text: 'Cloudflare first.' },
      deploy,
      {
        ...alert,
        title: 'How I hear that something broke while nobody was watching the harbour',
        text: 'Nobody has to watch a screen. The alert reaches my phone, even in silent mode, with a link to the page that says what to do.',
      },
    ],
  },
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const shown = (selector: string) =>
      every(canvasElement, selector).filter((part) =>
        part.checkVisibility({ visibilityProperty: true })
      );
    const places = new Set<string>();
    for (const { label, title } of args.flows) {
      await userEvent.click(canvas.getByRole('button', { name: label }));
      settle();
      const choice = box(canvas.getByRole('group', { name: 'Show me' }));
      const drawing = box(one(canvasElement, '.ds-open-layer__drawing'));
      places.add([choice.left, choice.top, drawing.top].join(' '));
      await expect(shown('.ds-open-layer__title').map((heading) => heading.textContent)).toEqual([
        title,
      ]);
      await expect(shown('.ds-open-layer__below')).toHaveLength(1);
    }
    await expect(places.size).toBe(1);
  },
};

export const PointAtAPiece: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    settle();
    const steps = canvas.getAllByRole('listitem');
    const [, , proxy, web] = steps;
    if (!proxy || !web) throw new Error('The visit has no fourth step');

    await userEvent.hover(pieceNamed(canvasElement, 'Proxy'));
    await waitFor(() => expect(proxy).toHaveAttribute('data-now'));
    await expect(namesWith(canvasElement, 'data-now')).toEqual(['Proxy']);

    await userEvent.hover(web);
    await waitFor(() => expect(namesWith(canvasElement, 'data-now')).toEqual(['Web app']));
    await expect(proxy).not.toHaveAttribute('data-now');
    settle();
    const look = (name: string, part: string) =>
      getComputedStyle(one(pieceNamed(canvasElement, name), `.ds-open-layer__${part}`));
    const lift = (name: string) => new DOMMatrix(look(name, 'lift').transform).f;
    await expect(lift('Web app')).toBeLessThan(0);
    await expect(lift('Proxy')).toBe(0);
    await expect(look('Proxy', 'piece-side').opacity).toBe('1');
    await expect(look('Queue', 'piece-side').opacity).toBe('0');

    await userEvent.hover(pieceNamed(canvasElement, 'Queue'));
    await waitFor(() => expect(namesWith(canvasElement, 'data-now')).toEqual(['Queue']));
    await expect(steps.filter((step) => step.matches('[data-now]'))).toEqual([]);
    settle();
    await expect(lift('Queue')).toBe(0);

    await userEvent.unhover(pieceNamed(canvasElement, 'Queue'));
    await waitFor(() => expect(namesWith(canvasElement, 'data-now')).toEqual([]));
  },
};

export const LongNames: Story = {
  play: async ({ canvasElement }) => {
    settle();
    const long = one(pieceNamed(canvasElement, 'Remote terminal'), '.ds-open-layer__name');
    const short = one(pieceNamed(canvasElement, 'Outside check'), '.ds-open-layer__name');
    await expect(long).toHaveAttribute('data-long');
    await expect(short).not.toHaveAttribute('data-long');
    await expect(getComputedStyle(long).fontStretch).toBe('94%');
    await expect(getComputedStyle(short).fontStretch).toBe('100%');
  },
};

type Texts = Parameters<typeof planOf>[0];

function planWith(rows: readonly string[], change: Partial<Texts> = {}): Plan {
  const ids = rows.join(' ').match(/\w+/g) ?? [];
  return planOf({
    pieces: ids.map((id) => ({ id, icon: 'globe', name: id })),
    places: [],
    flows: [],
    rows,
    ...change,
  });
}

function flowThrough(id: string, ...pieces: readonly string[]): FlowMapFlow {
  return {
    id,
    label: id,
    title: id,
    text: id,
    steps: pieces.map((piece) => ({ piece, text: piece })),
  };
}

function waysThrough(plan: Plan, id: string): readonly Way[] {
  return (plan.arrows.get(id) ?? []).flatMap((arrival) => arrival.ways);
}

export const ArrowsStopBeforeAPiece: Story = {
  play: async () => {
    const right: Way = [
      [0, 0],
      [100, 0],
    ];
    const turned: Way = [...right, [100, 100]];
    await expect(lineOf(turned, penFor(turned))).toBe('M 0 0 L 89 0 Q 100 0 100 11 L 100 95');
    await expect(headOf(right, penFor(right))).toContain('L 96 0 L');
    const up: Way = [
      [0, 100],
      [0, 0],
    ];
    await expect(headOf(up, penFor(up))).toContain('L 0 10 L');
  },
};

export const ArrowsBetweenTwoPlaces: Story = {
  play: async () => {
    const plan = planWith(['. a . b c .', '. d e . . .'], {
      places: [
        { id: 'left', name: 'Left', pieces: ['a'] },
        { id: 'right', name: 'Right', pieces: ['b', 'c'] },
        { id: 'below', name: 'Below', pieces: ['d', 'e'] },
      ],
      flows: [flowThrough('round', 'd', 'c')],
    });
    const [way] = waysThrough(plan, 'round');
    if (!way) throw new Error('The plan lacks its arrow');
    const [, [, along], next] = way;
    await expect(next?.[1]).toBe(along);
    for (const { box: ground } of plan.islands) {
      const away = Math.max(ground.y - along, along - ground.y - ground.height);
      await expect(away).toBeGreaterThan(5);
    }
  },
};

export const SignsAndArrows: Story = {
  play: async () => {
    const rows = ['. a b c . .', '. d . e . .'];
    const named = (name: string) => {
      const plan = planWith(rows, {
        places: [{ id: 'top', name, pieces: ['a'] }],
        flows: [flowThrough('up', 'd', 'a')],
      });
      const [way] = waysThrough(plan, 'up');
      const [island] = plan.islands;
      if (!way || !island) throw new Error('The plan lacks its arrow or its place');
      const { x, width } = boxOf(plan.grid, 'a');
      return { crossed: passes(way, signBoxOf(island)), at: (endOf(way)[1][0] - x) / width };
    };
    await expect(named('Short')).toEqual({ crossed: false, at: 0.5 });
    const beside = named('Longer name');
    await expect(beside.crossed).toBe(false);
    await expect(beside.at).toBeGreaterThan(0.6);
    await expect(beside.at).toBeLessThan(0.9);
    await expect(named('A name with no room beside it')).toEqual({ crossed: true, at: 0.5 });

    const wide = planWith(['a b c . . .', 'd e f . . .'], {
      places: [{ id: 'wide', name: 'A long name here', pieces: ['a', 'b', 'c'] }],
      flows: [flowThrough('1', 'a', 'd'), flowThrough('2', 'b', 'e'), flowThrough('3', 'c', 'f')],
    });
    const [sign] = wide.islands.map(signBoxOf);
    if (!sign) throw new Error('The plan lacks its place');
    const crossing = ['1', '2', '3']
      .flatMap((id) => waysThrough(wide, id))
      .filter((way) => passes(way, sign));
    await expect(crossing).toEqual([]);
  },
};

export const RefusesAWrongPlan: Story = {
  play: async () => {
    const drawing = (change: Partial<OpenLayerProps>) => () =>
      renderToString(<OpenLayer {...harbour} {...change} />);
    await expect(drawing({})).not.toThrow();
    await expect(drawing({ rows: [...harbour.rows, '. . . . . .'] })).toThrow(
      'An opened layer holds up to 4 rows, not 5'
    );
    await expect(drawing({ rows: ['browser cloudflare'] })).toThrow(
      'A row of the layer map has 6 cells, unlike "browser cloudflare"'
    );
    await expect(
      drawing({ places: [{ id: 'far', name: 'Far', pieces: ['browser', 'proxy'] }] })
    ).toThrow('"cloudflare" stands among browser, proxy on the layer map');
  },
};

export const ServerMarkup: Story = {
  play: async () => {
    const html = renderToString(<OpenLayer {...harbour} className="harbour" />);
    await expect(html).toMatch(/^<div class="ds-open-layer harbour">/);
    await expect(html).not.toContain('style=');
    await expect(html).toMatch(/<svg class="ds-open-layer__drawing"[^>]* aria-hidden="true">/);
    await expect(html.match(/<section class="ds-open-layer__flow"[^>]* hidden="">/g)).toHaveLength(
      harbour.flows.length - 1
    );
    for (const { title, steps } of harbour.flows) {
      await expect(html).toContain(`<h2 class="ds-open-layer__title">${title}</h2>`);
      for (const { text } of steps) await expect(html).toContain(String(text));
    }
  },
};
