import type { Meta, StoryObj } from '@storybook/react-vite';
import { products } from '@zigordev/tokens';
import { nativeTheme } from '@zigordev/tokens/native';
import { type MouseEvent, useState } from 'react';
import { renderToString } from 'react-dom/server';
import { expect, fireEvent, fn, waitFor } from 'storybook/test';
import { Button } from '../button/button.tsx';
import { LayerStack, type LayerStackProps } from './layer-stack.tsx';
import { LayerStackPicture } from './layer-stack-picture.tsx';
import {
  frameOf,
  type LayerStackLayer,
  type LayerStackLogo,
  levelOf,
  middleOf,
  plateAt,
  rise,
  stackOf,
  tileAt,
} from './stack.ts';

const square: LayerStackLogo = { path: 'M9 9H39V39H9Z', fillRule: 'nonzero' };
const ring: LayerStackLogo = {
  path: 'M24 7A17 17 0 1 0 24.01 7ZM24 16A8 8 0 1 0 24.01 16Z',
  fillRule: 'evenodd',
};
const kite: LayerStackLogo = { path: 'M24 6L42 24L24 42L6 24Z', fillRule: 'nonzero' };

const system: readonly LayerStackLayer[] = [
  { id: 'harbour', name: 'Harbour', note: 'Servers and delivery', href: '#harbour' },
  { id: 'crane', name: 'Crane', note: 'Shared tools', href: '#crane' },
  { id: 'notes', name: 'Notes', note: 'Product', href: '#notes', logo: square },
  { id: 'signals', name: 'Signals', note: 'Shared service', href: '#signals' },
  { id: 'charts', name: 'Charts', note: 'Product', href: '#charts', logo: ring },
  { id: 'tides', name: 'Tides', note: 'Planned', href: '#tides', planned: true, logo: kite },
];

function systemWith(tiles: number): readonly LayerStackLayer[] {
  return [
    ...system.filter(({ logo }) => logo === undefined),
    ...Array.from({ length: tiles }, (_, index) => ({
      id: `boat-${index + 1}`,
      name: `Boat ${index + 1}`,
      note: 'Product',
      href: `#boat-${index + 1}`,
      logo: [square, ring, kite][index % 3] ?? square,
    })),
  ];
}

function one<Found extends Element = HTMLElement>(root: ParentNode, selector: string): Found {
  const element = root.querySelector<Found>(selector);
  if (!element) throw new Error(`Nothing matches ${selector}`);
  return element;
}

function every<Found extends Element = SVGElement>(root: ParentNode, selector: string): Found[] {
  return [...root.querySelectorAll<Found>(selector)];
}

function layerOf(root: ParentNode, name: string): SVGAElement {
  return one<SVGAElement>(root, `.ds-layer-stack__layer[aria-label^="${name},"]`);
}

function namesWith(root: ParentNode, mark: string): string[] {
  return every(root, `.ds-layer-stack__layer[${mark}]`)
    .map((layer) => layer.getAttribute('aria-label')?.split(',')[0] ?? '')
    .toSorted();
}

function namesOn(root: ParentNode, kind: 'plate' | 'tile'): (string | null)[] {
  return every(root, `[data-kind="${kind}"] .ds-layer-stack__name`)
    .filter((name) => name.checkVisibility())
    .map((name) => name.textContent)
    .toSorted();
}

function columnOf(root: ParentNode): HTMLElement {
  return one(root, '[data-column]');
}

async function atRest() {
  await waitFor(() =>
    expect(document.getAnimations().filter(({ playState }) => playState === 'running')).toEqual([])
  );
}

function settle() {
  for (const animation of document.getAnimations()) animation.finish();
}

function pointAt(layer: SVGElement, pointerType = 'mouse') {
  return fireEvent(layer, new PointerEvent('pointerover', { bubbles: true, pointerType }));
}

async function press(layer: SVGElement, pointerType = 'mouse', held: MouseEventInit = {}) {
  await fireEvent(layer, new PointerEvent('pointerdown', { bubbles: true, pointerType }));
  await pointAt(layer, pointerType);
  await fireEvent.click(layer, held);
}

async function expectOpened(onOpen: LayerStackProps['onOpen'], ...ids: readonly string[]) {
  await expect(onOpen).toHaveBeenCalledTimes(ids.length);
  for (const [index, id] of ids.entries()) {
    await expect(onOpen).toHaveBeenNthCalledWith(index + 1, expect.anything(), id);
  }
}

function paint(color: string): readonly number[] {
  const context = document.createElement('canvas').getContext('2d');
  if (!context) throw new Error('The browser paints nothing');
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  return [...context.getImageData(0, 0, 1, 1).data];
}

async function expectSameColor(one: string, other: string) {
  if (one === 'none' || other === 'none') {
    await expect(one).toBe(other);
    return;
  }
  const [a, b] = [paint(one), paint(other)];
  await expect(
    Math.max(...a.map((value, index) => Math.abs(value - (b[index] ?? 0))))
  ).toBeLessThan(2);
}

function Stage({ chosen: first, onChoose, ...props }: LayerStackProps) {
  const [chosen, choose] = useState(first);
  return (
    <LayerStack
      {...props}
      chosen={chosen}
      onChoose={(id) => {
        onChoose(id);
        choose(id);
      }}
    />
  );
}

const meta = {
  title: 'Components/LayerStack',
  component: LayerStack,
  args: {
    label: 'The system',
    layers: system,
    chosen: 'harbour',
    onChoose: fn(),
    onOpen: fn((event: MouseEvent) => event.preventDefault()),
    onGone: fn(),
  },
  render: (args) => <Stage {...args} />,
  decorators: [
    (Story) => (
      <div data-column="" style={{ inlineSize: '35rem', maxInlineSize: '100%' }}>
        <Story />
      </div>
    ),
  ],
  globals: { viewport: { value: 'computer', isRotated: false } },
} satisfies Meta<typeof LayerStack>;

export default meta;

type Story = StoryObj<typeof meta>;

export const OnAComputer: Story = {
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByRole('navigation', { name: 'The system' })).toBeVisible();
    await expect(canvas.getAllByRole('link')).toHaveLength(system.length);
    const crane = canvas.getByRole('link', { name: 'Crane, Shared tools' });
    await expect(crane).toHaveAttribute('href', '#crane');
    await expect(crane).toHaveTextContent('Crane Shared tools');
    await expect(namesWith(canvasElement, 'aria-current="true"')).toEqual(['Harbour']);
    await expect(namesWith(canvasElement, 'data-lit')).toEqual(['Harbour']);
    await expect(namesWith(canvasElement, 'data-planned')).toEqual(['Tides']);
    await expect(namesOn(canvasElement, 'plate')).toEqual(['Crane', 'Harbour', 'Signals']);
    await expect(namesOn(canvasElement, 'tile')).toEqual(['Charts', 'Notes', 'Tides']);

    await userEvent.hover(one(crane, 'text'));
    await waitFor(() => expect(namesWith(canvasElement, 'data-lit')).toEqual(['Crane']));
    await expect(namesWith(canvasElement, 'data-raised')).toEqual([
      'Charts',
      'Notes',
      'Signals',
      'Tides',
    ]);
    await expect(namesWith(canvasElement, 'data-sunk')).toEqual(['Harbour']);
    await expect(namesWith(canvasElement, 'data-under')).toEqual([]);

    await userEvent.hover(one(layerOf(canvasElement, 'Notes'), 'text'));
    await waitFor(() => expect(namesWith(canvasElement, 'aria-current')).toEqual(['Notes']));
    await expect(namesWith(canvasElement, 'data-under')).toEqual(['Crane', 'Harbour', 'Signals']);
    await expect(args.onOpen).not.toHaveBeenCalled();

    await press(layerOf(canvasElement, 'Notes'));
    await expectOpened(args.onOpen, 'notes');
    await press(layerOf(canvasElement, 'Signals'));
    await expectOpened(args.onOpen, 'notes', 'signals');
    settle();
  },
};

export const OnAPhone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  play: async ({ args, canvasElement }) => {
    columnOf(canvasElement).style.inlineSize = '20rem';
    await expect(namesOn(canvasElement, 'plate')).toEqual(['Crane', 'Harbour', 'Signals']);
    await expect(namesOn(canvasElement, 'tile')).toEqual(['Charts', 'Notes', 'Tides']);
    for (const note of every(canvasElement, '.ds-layer-stack__note')) {
      await expect(note).not.toBeVisible();
    }
    for (const face of every(canvasElement, '[data-kind="tile"] .ds-layer-stack__top')) {
      await expect(face.getBoundingClientRect().height).toBeGreaterThan(44);
    }

    const crane = layerOf(canvasElement, 'Crane');
    await press(crane, 'touch');
    await waitFor(() => expect(namesWith(canvasElement, 'data-lit')).toEqual(['Crane']));
    await expectOpened(args.onOpen);
    await press(crane, 'touch');
    await expectOpened(args.onOpen, 'crane');
    settle();
  },
};

export const WithMoreProducts: Story = {
  args: { layers: systemWith(6), chosen: 'boat-1' },
  play: async ({ canvasElement }) => {
    await expect(namesOn(canvasElement, 'tile')).toHaveLength(6);
    columnOf(canvasElement).style.inlineSize = '20rem';
    await expect(namesOn(canvasElement, 'tile')).toEqual([]);
    await expect(namesOn(canvasElement, 'plate')).toHaveLength(3);
    for (const logo of every(canvasElement, '.ds-layer-stack__logo')) {
      const { width, height } = logo.getBoundingClientRect();
      await expect(Math.min(width, height)).toBeGreaterThan(12);
    }
    columnOf(canvasElement).style.inlineSize = '35rem';
    settle();
  },
};

export const WithTheMostProducts: Story = {
  args: { layers: systemWith(16), chosen: 'crane' },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getAllByRole('link')).toHaveLength(19);
    await expect(every(canvasElement, '[data-kind="tile"] text')).toEqual([]);
    settle();
  },
};

export const WithTheKeyboard: Story = {
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const strokeOf = (name: string) =>
      getComputedStyle(one(layerOf(canvasElement, name), '.ds-layer-stack__ring')).stroke;
    await expect(strokeOf('Harbour')).toBe('none');
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: /^Harbour/ })).toHaveFocus();
    await expect(strokeOf('Harbour')).not.toBe('none');
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: /^Crane/ })).toHaveFocus();
    await waitFor(() => expect(namesWith(canvasElement, 'data-lit')).toEqual(['Crane']));
    await expect(strokeOf('Harbour')).toBe('none');
    await expect(strokeOf('Crane')).not.toBe('none');
    await expectOpened(args.onOpen);
    await fireEvent.click(layerOf(canvasElement, 'Crane'));
    await expectOpened(args.onOpen, 'crane');
    settle();
  },
};

export const APlannedLayer: Story = {
  play: async ({ args, canvasElement }) => {
    const tides = layerOf(canvasElement, 'Tides');
    await expect(getComputedStyle(one(tides, '.ds-layer-stack__top')).strokeDasharray).not.toBe(
      'none'
    );
    await press(tides);
    await press(tides);
    await waitFor(() => expect(namesWith(canvasElement, 'data-lit')).toEqual(['Tides']));
    await expectOpened(args.onOpen);
    await expect(getComputedStyle(one(tides, '.ds-layer-stack__top')).strokeDasharray).toBe('none');
    settle();
  },
};

export const APressWithAKeyHeld: Story = {
  play: async ({ args, canvasElement }) => {
    const handled: boolean[] = [];
    const stop = (event: Event) => {
      handled.push(event.defaultPrevented);
      event.preventDefault();
    };
    window.addEventListener('click', stop);
    await press(layerOf(canvasElement, 'Crane'), 'mouse', { metaKey: true });
    await press(layerOf(canvasElement, 'Crane'));
    window.removeEventListener('click', stop);
    await expect(handled).toEqual([false, true]);
    await expectOpened(args.onOpen, 'crane');
    settle();
  },
};

export const MarkedLayers: Story = {
  args: { marked: ['crane', 'notes'] },
  play: async ({ args, canvasElement, userEvent }) => {
    await expect(namesWith(canvasElement, 'data-lit')).toEqual(['Crane', 'Notes']);
    await expect(namesWith(canvasElement, 'data-raised')).toEqual([]);
    await expect(namesWith(canvasElement, 'data-under')).toEqual([]);
    await userEvent.hover(one(layerOf(canvasElement, 'Signals'), 'text'));
    await expect(args.onChoose).not.toHaveBeenCalled();
    await expect(namesWith(canvasElement, 'aria-current')).toEqual(['Harbour']);
    await press(layerOf(canvasElement, 'Signals'));
    await expect(args.onChoose).toHaveBeenCalledWith('signals');
    await expectOpened(args.onOpen);
    settle();
  },
};

function Departure(props: LayerStackProps) {
  const [step, setStep] = useState<'stays' | 'leaves' | 'left'>('stays');
  return (
    <>
      <Button onClick={() => setStep('leaves')}>Leave</Button>
      <Button onClick={() => setStep('left')}>Take away</Button>
      {step === 'left' ? null : <Stage {...props} leaving={step === 'leaves'} />}
    </>
  );
}

export const OnItsWay: Story = {
  args: { chosen: 'crane', landing: 420 },
  parameters: { layout: 'fullscreen' },
  render: (args) => <Departure {...args} />,
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    await atRest();
    await userEvent.click(canvas.getByRole('button', { name: 'Leave' }));
    await pointAt(layerOf(canvasElement, 'Signals'));
    layerOf(canvasElement, 'Harbour').focus();
    await expect(args.onGone).not.toHaveBeenCalled();
    await waitFor(() => expect(args.onGone).toHaveBeenCalledOnce());
    await expect(namesWith(canvasElement, 'data-lit')).toEqual(['Crane']);

    const face = one(layerOf(canvasElement, 'Crane'), '.ds-layer-stack__top');
    const { left, top, width, height } = face.getBoundingClientRect();
    await expect(left + width / 2).toBeCloseTo(window.innerWidth / 2, 0);
    await expect(Math.abs(top + height / 2 - 420)).toBeLessThan(8);
    for (const other of ['Harbour', 'Signals', 'Notes']) {
      await expect(getComputedStyle(layerOf(canvasElement, other)).opacity).toBe('0');
    }
  },
};

export const GoneBeforeItLands: Story = {
  parameters: { layout: 'fullscreen' },
  render: (args) => <Departure {...args} />,
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    await atRest();
    await userEvent.click(canvas.getByRole('button', { name: 'Leave' }));
    const moves = layerOf(canvasElement, 'Harbour')
      .getAnimations()
      .map(({ finished }) => finished);
    await expect(moves).not.toHaveLength(0);
    await userEvent.click(canvas.getByRole('button', { name: 'Take away' }));
    await Promise.allSettled(moves);
    await expect(canvas.queryByRole('navigation')).toBeNull();
    await expect(args.onGone).not.toHaveBeenCalled();
  },
};

export const AsAPicture: Story = {
  parameters: { layout: 'padded' },
  render: (args, { globals }) => (
    <div style={{ display: 'grid', gap: 'var(--ds-space-10)' }}>
      {['crane', 'notes'].map((chosen) => (
        <div
          key={chosen}
          data-pair={chosen}
          style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--ds-space-10)' }}
        >
          <LayerStack {...args} label={chosen} chosen={chosen} />
          <LayerStackPicture
            layers={args.layers}
            chosen={chosen}
            width={560}
            theme={nativeTheme({
              mode: globals.mode,
              product: products.find((product) => product === globals.product),
            })}
            style={{ position: 'relative' }}
          />
        </div>
      ))}
    </div>
  ),
  decorators: [(Story) => <div style={{ inlineSize: '72.5rem' }}>{Story()}</div>],
  play: async ({ canvasElement }) => {
    await atRest();
    for (const pair of every<HTMLElement>(canvasElement, '[data-pair]')) {
      const [stack, picture] = every<SVGSVGElement>(pair, 'svg');
      if (!stack || !picture) throw new Error('A pair lacks its stack or its picture');
      const from = stack.getBoundingClientRect();
      const to = picture.getBoundingClientRect();
      await expect(to.width).toBe(from.width);
      await expect(to.height).toBeCloseTo(from.height, 0);
      const drawn = every(stack, 'path:not(.ds-layer-stack__ring)');
      const pictured = every(picture, 'path');
      await expect(pictured).toHaveLength(drawn.length);
      for (const [index, path] of drawn.entries()) {
        const same = pictured[index];
        if (!same) throw new Error('The picture lacks a shape');
        const a = path.getBoundingClientRect();
        const b = same.getBoundingClientRect();
        await expect(Math.abs(b.left - to.left - (a.left - from.left))).toBeLessThan(0.6);
        await expect(Math.abs(b.top - to.top - (a.top - from.top))).toBeLessThan(0.6);
        await expect(Math.abs(b.width - a.width)).toBeLessThan(0.6);
        await expect(Math.abs(b.height - a.height)).toBeLessThan(0.6);
        const look = getComputedStyle(path);
        const sameLook = getComputedStyle(same);
        await expectSameColor(sameLook.fill, look.fill);
        await expectSameColor(sameLook.stroke, look.stroke);
        await expect(sameLook.strokeDasharray).toBe(look.strokeDasharray);
      }
      for (const text of every(stack, 'text')) {
        const words = every<HTMLElement>(pair, 'div > div').find(
          (candidate) => candidate.textContent === text.textContent && !candidate.children.length
        );
        if (!words) throw new Error(`The picture does not say ${text.textContent}`);
        const a = text.getBoundingClientRect();
        const b = words.getBoundingClientRect();
        const across = b.left + b.width / 2 - to.left - (a.left + a.width / 2 - from.left);
        const down = b.top + b.height / 2 - to.top - (a.top + a.height / 2 - from.top);
        await expect(Math.hypot(across, down)).toBeLessThan(4);
        await expectSameColor(getComputedStyle(words).color, getComputedStyle(text).fill);
      }
    }
  },
};

export const ThePlansOfAStack: Story = {
  play: async () => {
    const stack = stackOf(system);
    await expect(stack.plates.map(({ id }) => id)).toEqual(['harbour', 'crane', 'signals']);
    await expect(stack.tiles.map(({ id }) => id)).toEqual(['notes', 'charts', 'tides']);
    await expect(['harbour', 'signals', 'charts'].map((id) => levelOf(stack, id))).toEqual([
      0, 2, 3,
    ]);
    await expect(middleOf(stack, 'harbour')).toEqual([0, 150]);
    await expect(middleOf(stack, 'notes')[1]).toBe(228 - plateAt(3).level);
    await expect(-frameOf(stack).y).toBeGreaterThan(plateAt(3).level + rise);

    const across = (tiles: number) => stackOf(systemWith(tiles)).floor.across;
    await expect([1, 4, 5, 9, 10, 16].map(across)).toEqual([2, 2, 3, 3, 4, 4]);
    for (const count of [4, 9, 16]) {
      const { floor, tiles } = stackOf(systemWith(count));
      const slabs = tiles.map((_, index) => tileAt(floor, index, 1));
      await expect(new Set(slabs.map(({ x, y }) => `${x} ${y}`)).size).toBe(count);
      await expect(Math.max(...slabs.map(({ x, width }) => x + width))).toBe(plateAt(0).width);
      await expect(Math.min(...slabs.map(({ y }) => y))).toBe(0);
    }
    const { floor } = stackOf(systemWith(6));
    await expect(
      Array.from({ length: 6 }, (_, index) => {
        const { x, y } = tileAt(floor, index, 0);
        return `${x} ${y}`;
      })
    ).toEqual(['208 208', '104 208', '208 104', '0 208', '208 0', '104 104']);

    await expect(() => stackOf(systemWith(17))).toThrow(
      'A layer stack holds up to 5 plates and 16 tiles, not 3 and 17'
    );
    const plates = Array.from({ length: 6 }, (_, index) => ({
      id: `deck-${index}`,
      name: `Deck ${index}`,
      note: 'Deck',
      href: '#deck',
    }));
    await expect(() => stackOf(plates)).toThrow(
      'A layer stack holds up to 5 plates and 16 tiles, not 6 and 0'
    );
  },
};

export const ServerMarkup: Story = {
  play: async ({ args }) => {
    const html = renderToString(
      <LayerStack
        {...args}
        className="fleet"
        renderLink={({ id, href }) => (
          <a href={`/fleet${href}`} className="line">
            {id}
          </a>
        )}
      />
    );
    await expect(html).toMatch(/^<nav aria-label="The system" class="ds-layer-stack fleet">/);
    await expect(html).not.toContain('style=');
    await expect(html.match(/<a href="\/fleet#/g)).toHaveLength(system.length);
    await expect(html.match(/ class="line ds-layer-stack__layer"/g)).toHaveLength(system.length);
    await expect(html.match(/ aria-current="true"/g)).toHaveLength(1);
  },
};
