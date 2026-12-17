import type { Meta, StoryObj } from '@storybook/react-vite';
import { renderToString } from 'react-dom/server';
import { expect } from 'storybook/test';
import { Card } from '../card/card.tsx';
import { DescriptionItem, DescriptionList } from './description-list.tsx';

function tokenValue(property: string, token: string): string {
  const probe = document.createElement('span');
  probe.style.setProperty(property, `var(${token})`);
  document.body.append(probe);
  const value = getComputedStyle(probe).getPropertyValue(property);
  probe.remove();
  return value;
}

function hairline(): string {
  const probe = document.createElement('span');
  probe.style.setProperty('border-block-start', 'var(--ds-border-width-hairline) solid');
  document.body.append(probe);
  const width = getComputedStyle(probe).borderTopWidth;
  probe.remove();
  return width;
}

function box(element: Element): DOMRect {
  return element.getBoundingClientRect();
}

function one(root: ParentNode, selector: string): HTMLElement {
  const element = root.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`Nothing matches ${selector}`);
  return element;
}

function itemOf(canvasElement: HTMLElement, label: string) {
  const item = [...canvasElement.querySelectorAll<HTMLElement>('.ds-description-list__item')].find(
    (candidate) => one(candidate, 'dt').textContent === label
  );
  if (!item) throw new Error(`No item is labelled ${label}`);
  return { item, label: one(item, 'dt'), value: one(item, 'dd') };
}

async function expectBeside(canvasElement: HTMLElement, label: string) {
  const list = box(one(canvasElement, '.ds-description-list'));
  const parts = itemOf(canvasElement, label);
  await expect(box(parts.label).left).toBeCloseTo(list.left, 0);
  await expect(box(parts.value).right).toBeCloseTo(list.right, 0);
  await expect(box(parts.value).top).toBeLessThan(box(parts.label).bottom);
}

async function expectUnder(canvasElement: HTMLElement, label: string) {
  const list = box(one(canvasElement, '.ds-description-list'));
  const parts = itemOf(canvasElement, label);
  await expect(box(parts.value).top).toBeGreaterThanOrEqual(box(parts.label).bottom);
  await expect(box(parts.value).left).toBeCloseTo(list.left, 0);
  await expect(box(parts.value).right).toBeLessThanOrEqual(list.right + 0.5);
  return parts;
}

async function expectPlaced(canvasElement: HTMLElement, label: string) {
  const parts = itemOf(canvasElement, label);
  if (box(parts.value).top < box(parts.label).bottom) {
    await expectBeside(canvasElement, label);
  } else {
    await expectUnder(canvasElement, label);
  }
}

async function expectNoSidewaysScroll() {
  await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
}

const meta = {
  title: 'Components/DescriptionList',
  component: DescriptionItem,
  args: { label: 'Round', value: '31' },
  parameters: { layout: 'padded' },
  globals: { viewport: { value: 'phone', isRotated: false } },
  render: (args) => (
    <Card title="The round">
      <DescriptionList>
        <DescriptionItem {...args} />
        <DescriptionItem label="Official close" value="Sat 19 Dec, 14:00" />
        <DescriptionItem label="Team deadline" value="Sat 13:00" />
      </DescriptionList>
    </Card>
  ),
} satisfies Meta<typeof DescriptionItem>;

export default meta;

type Story = StoryObj<typeof meta>;

export const InACard: Story = {
  play: async ({ canvas, canvasElement }) => {
    const terms = canvas.getAllByRole('term');
    const definitions = canvas.getAllByRole('definition');
    await expect(terms.map((term) => term.textContent)).toEqual([
      'Round',
      'Official close',
      'Team deadline',
    ]);
    await expect(definitions.map((definition) => definition.textContent)).toEqual([
      '31',
      'Sat 19 Dec, 14:00',
      'Sat 13:00',
    ]);
    await expect(terms[0]?.closest('dl')).toHaveClass('ds-description-list');

    for (const label of ['Round', 'Official close', 'Team deadline']) {
      await expectBeside(canvasElement, label);
    }

    const first = itemOf(canvasElement, 'Round');
    const second = itemOf(canvasElement, 'Official close');
    const last = itemOf(canvasElement, 'Team deadline');
    await expect(getComputedStyle(first.item).borderTopWidth).toBe('0px');
    await expect(getComputedStyle(first.item).paddingTop).toBe('0px');
    await expect(getComputedStyle(second.item).borderTopWidth).toBe(hairline());
    await expect(getComputedStyle(second.item).borderTopColor).toBe(
      tokenValue('color', '--ds-color-border-subtle')
    );
    await expect(getComputedStyle(second.item).paddingTop).toBe(
      tokenValue('padding-top', '--ds-space-2')
    );
    await expect(getComputedStyle(second.item).paddingBottom).toBe(
      tokenValue('padding-bottom', '--ds-space-2')
    );
    await expect(getComputedStyle(last.item).paddingBottom).toBe('0px');

    const label = getComputedStyle(first.label);
    await expect(label.color).toBe(tokenValue('color', '--ds-color-fg-muted'));
    await expect(label.fontSize).toBe(tokenValue('font-size', '--ds-font-size-sm'));
    const value = getComputedStyle(first.value);
    await expect(value.color).toBe(tokenValue('color', '--ds-color-fg-default'));
    await expect(value.fontSize).toBe(tokenValue('font-size', '--ds-font-size-md'));
    await expect(value.fontWeight).toBe('400');
    await expect(value.fontVariantNumeric).toBe('tabular-nums');
    await expectNoSidewaysScroll();
  },
};

export const LongValues: Story = {
  render: () => (
    <Card title="How it chooses">
      <DescriptionList>
        <DescriptionItem label="State" value="On: it starts and replaces runs by itself" />
        <DescriptionItem label="Deepest drop allowed" value="15% below the run's best value" />
        <DescriptionItem
          label="Rank results by"
          value="Score: the profit, minus penalties for the deepest drop and for flips"
        />
        <DescriptionItem label="Fewest trades" value="30" />
      </DescriptionList>
    </Card>
  ),
  play: async ({ canvasElement }) => {
    const list = box(one(canvasElement, '.ds-description-list'));
    const medium = await expectUnder(canvasElement, 'Deepest drop allowed');
    await expect(box(medium.value).height).toBeLessThan(box(medium.label).height * 1.8);
    await expect(box(medium.value).right).toBeLessThan(list.right - 8);
    const long = await expectUnder(canvasElement, 'Rank results by');
    await expect(box(long.value).height).toBeGreaterThan(box(long.label).height * 1.5);
    await expect(getComputedStyle(long.item).rowGap).toBe(tokenValue('row-gap', '--ds-space-1'));
    await expectPlaced(canvasElement, 'State');
    await expectBeside(canvasElement, 'Fewest trades');
    await expectNoSidewaysScroll();
  },
};

export const OnAComputer: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  render: () => (
    <Card title="Open position">
      <DescriptionList>
        <DescriptionItem label="Pair" value="BTC/USDT" />
        <DescriptionItem label="Size" value="0.0161 BTC" />
        <DescriptionItem label="Entry" value="61,840.20 USDT" />
        <DescriptionItem label="Stop-loss" value="60,603.40 USDT (−2%)" />
        <DescriptionItem
          label="Rank results by"
          value="Score: the profit, minus penalties for the deepest drop and for flips"
        />
      </DescriptionList>
    </Card>
  ),
  play: async ({ canvasElement }) => {
    for (const label of ['Pair', 'Size', 'Entry', 'Stop-loss', 'Rank results by']) {
      await expectBeside(canvasElement, label);
    }
    const entry = itemOf(canvasElement, 'Entry');
    const stop = itemOf(canvasElement, 'Stop-loss');
    await expect(box(stop.value).right).toBeCloseTo(box(entry.value).right, 0);
    await expectNoSidewaysScroll();
  },
};

export const WithATotal: Story = {
  render: () => (
    <Card title="Your points">
      <DescriptionList>
        <DescriptionItem label="Your pick" value="0–2" />
        <DescriptionItem label="Exact score" value="+5" />
        <DescriptionItem label="Total" value="+5" total />
      </DescriptionList>
    </Card>
  ),
  play: async ({ canvasElement }) => {
    const total = itemOf(canvasElement, 'Total');
    await expect(total.item).toHaveAttribute('data-total', '');
    for (const part of [total.label, total.value]) {
      await expect(getComputedStyle(part).color).toBe(tokenValue('color', '--ds-color-fg-default'));
      await expect(getComputedStyle(part).fontWeight).toBe('600');
    }
    const score = itemOf(canvasElement, 'Exact score');
    await expect(score.item).not.toHaveAttribute('data-total');
    await expect(getComputedStyle(score.label).color).toBe(
      tokenValue('color', '--ds-color-fg-muted')
    );
    await expect(getComputedStyle(score.value).fontWeight).toBe('400');
    await expectBeside(canvasElement, 'Total');
  },
};

export const ServerMarkup: Story = {
  play: async () => {
    await expect(
      renderToString(
        <DescriptionList className="facts">
          <DescriptionItem label="Round" value="31" className="first" />
          <DescriptionItem label="Total" value="+5" total />
        </DescriptionList>
      )
    ).toBe(
      '<dl class="ds-description-list facts"><div class="ds-description-list__item first"><dt class="ds-description-list__label">Round</dt><dd class="ds-description-list__value">31</dd></div><div class="ds-description-list__item" data-total=""><dt class="ds-description-list__label">Total</dt><dd class="ds-description-list__value">+5</dd></div></dl>'
    );
  },
};
