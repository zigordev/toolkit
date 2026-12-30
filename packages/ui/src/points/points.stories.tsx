import type { Meta, StoryObj } from '@storybook/react-vite';
import { renderToString } from 'react-dom/server';
import { expect } from 'storybook/test';
import { Point, Points } from './points.tsx';

function length(token: string): number {
  const probe = document.createElement('span');
  probe.style.setProperty('margin-left', `var(${token})`);
  document.body.append(probe);
  const value = Number.parseFloat(getComputedStyle(probe).marginLeft);
  probe.remove();
  return value;
}

function box(element: Element): DOMRect {
  return element.getBoundingClientRect();
}

function one(root: ParentNode, selector: string): Element {
  const element = root.querySelector(selector);
  if (!element) throw new Error(`Nothing matches ${selector}`);
  return element;
}

const three = [
  <Point key="pick" icon="list-checks" title="Pick each match">
    Choose the scores from your phone, up to kick-off.
  </Point>,
  <Point key="follow" icon="trophy" title="Follow the standings">
    The points count themselves after every match.
  </Point>,
  <Point key="rules" icon="sliders-horizontal" title="Play by your rules">
    Each pool chooses what a good pick is worth.
  </Point>,
];

const meta = {
  title: 'Components/Points',
  component: Points,
  args: { children: three },
  parameters: { layout: 'padded' },
} satisfies Meta<typeof Points>;

export default meta;

type Story = StoryObj<typeof meta>;

export const OnAPhone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  play: async ({ canvas, canvasElement }) => {
    const [first, second, third] = canvas.getAllByRole('listitem');
    if (!first || !second || !third) throw new Error('A point is missing');
    const tile = one(first, '.ds-icon-tile');
    const title = canvas.getByRole('heading', { level: 2, name: 'Pick each match' });
    await expect(tile).toHaveAttribute('aria-hidden', 'true');
    await expect(box(title).left - box(tile).right).toBeCloseTo(length('--ds-space-4'), 0);
    await expect(box(title).top).toBeCloseTo(box(tile).top, 0);
    await expect(box(second).left).toBeCloseTo(box(first).left, 0);
    await expect(box(second).top - box(first).bottom).toBeCloseTo(length('--ds-space-6'), 0);
    await expect(box(third).top - box(second).bottom).toBeCloseTo(length('--ds-space-6'), 0);
    await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  },
};

export const OnAComputer: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  play: async ({ canvas }) => {
    const [first, second, third] = canvas.getAllByRole('listitem');
    if (!first || !second || !third) throw new Error('A point is missing');
    const tile = one(first, '.ds-icon-tile');
    const title = canvas.getByRole('heading', { level: 2, name: 'Pick each match' });
    await expect(box(title).top - box(tile).bottom).toBeCloseTo(length('--ds-space-4'), 0);
    await expect(box(title).left).toBeCloseTo(box(tile).left, 0);
    await expect(box(second).top).toBeCloseTo(box(first).top, 0);
    await expect(box(second).left - box(first).right).toBeCloseTo(length('--ds-space-8'), 0);
    await expect(box(second).width).toBeCloseTo(box(first).width, 0);
    await expect(box(third).width).toBeCloseTo(box(first).width, 0);
  },
};

export const Two: Story = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
  args: { children: three.slice(0, 2) },
  play: async ({ canvas }) => {
    const [first, second] = canvas.getAllByRole('listitem');
    if (!first || !second) throw new Error('A point is missing');
    const list = canvas.getByRole('list');
    await expect(box(second).left - box(first).right).toBeCloseTo(length('--ds-space-8'), 0);
    await expect(box(second).right).toBeCloseTo(box(list).right, 0);
  },
};

export const ServerMarkup: Story = {
  play: async () => {
    const markup = renderToString(
      <Points className="points">
        <Point icon="trophy" title="Follow the standings" className="point">
          After every match.
        </Point>
      </Points>
    );
    await expect(markup).toContain('<ul class="ds-points points"><li class="ds-point point">');
    await expect(markup).toContain(
      '<div class="ds-point__main"><h2 class="ds-point__title">Follow the standings</h2><p class="ds-point__text">After every match.</p></div>'
    );
    await expect(markup).not.toContain('style=');
  },
};
