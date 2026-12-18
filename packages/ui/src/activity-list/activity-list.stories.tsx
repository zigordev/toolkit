import type { Meta, StoryObj } from '@storybook/react-vite';
import { renderToString } from 'react-dom/server';
import { expect } from 'storybook/test';
import { Card } from '../card/card.tsx';
import { Pill, type PillTone } from '../pill/pill.tsx';
import { ActivityItem, ActivityList } from './activity-list.tsx';

function tokenValue(property: string, token: string): string {
  const probe = document.createElement('span');
  probe.style.setProperty(property, `var(${token})`);
  document.body.append(probe);
  const value = getComputedStyle(probe).getPropertyValue(property);
  probe.remove();
  return value;
}

function space(token: string): number {
  return Number.parseFloat(tokenValue('margin-left', token));
}

function hairline(): number {
  const probe = document.createElement('span');
  probe.style.setProperty('border-block-start', 'var(--ds-border-width-hairline) solid');
  document.body.append(probe);
  const width = Number.parseFloat(getComputedStyle(probe).borderTopWidth);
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

function all(root: ParentNode, selector: string): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(selector)];
}

function lefts(elements: HTMLElement[]): number[] {
  return [...new Set(elements.map((element) => Math.round(box(element).left)))];
}

function widest(elements: HTMLElement[]): number {
  return Math.max(...elements.map((element) => box(element).right));
}

function wordsWidth(element: HTMLElement): number {
  const range = document.createRange();
  range.selectNodeContents(element);
  return range.getBoundingClientRect().width;
}

async function expectNoSidewaysScroll() {
  await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
}

async function expectRows(items: HTMLElement[]) {
  const first = items[0];
  const last = items.at(-1);
  if (!first || !last) throw new Error('Rows expected');
  await expect(getComputedStyle(first).paddingTop).toBe('0px');
  await expect(getComputedStyle(first).borderTopWidth).toBe('0px');
  await expect(getComputedStyle(last).paddingBottom).toBe('0px');
  for (const item of items.slice(1)) {
    const style = getComputedStyle(item);
    await expect(style.borderTopWidth).toBe(`${hairline()}px`);
    await expect(style.borderTopColor).toBe(tokenValue('color', '--ds-color-border-subtle'));
    await expect(style.paddingTop).toBe(`${space('--ds-space-2')}px`);
  }
}

const latest = [
  {
    time: '19:38',
    dateTime: '2026-12-13T19:38',
    text: 'Marta: match 11, Valencia – Betis, 1. A hit.',
  },
  {
    time: '18:21',
    dateTime: '2026-12-13T18:21',
    text: 'Ana: match 10, Sevilla – Celta, X. A miss.',
  },
  {
    time: '18:20',
    dateTime: '2026-12-13T18:20',
    text: 'Ana: match 9, Girona – Osasuna, 2. A hit, the ninth of the round so far.',
  },
];

const team = [
  { time: 'Mon', dateTime: '2026-12-15', text: 'Marta opened round 31.' },
  { time: 'Mon', dateTime: '2026-12-15', text: 'Ana confirmed the results of round 30: 10 hits.' },
  { time: 'Sat', dateTime: '2026-12-13', text: 'Ana locked the ticket of round 30.' },
  { time: 'Oct 12', dateTime: '2026-10-12', text: 'Javi joined with the link.' },
];

const log: { time: string; dateTime: string; tone: PillTone; kind: string; text: string }[] = [
  {
    time: '14:02',
    dateTime: '2026-12-18T14:02:11',
    tone: 'success',
    kind: 'Filled',
    text: 'Bought 0.004 BTC at 61,840.20 USDT.',
  },
  {
    time: '13:47',
    dateTime: '2026-12-18T13:47:05',
    tone: 'info',
    kind: 'Signal',
    text: 'The price crossed under the lower band.',
  },
  {
    time: '13:30',
    dateTime: '2026-12-18T13:30:00',
    tone: 'neutral',
    kind: 'Started',
    text: 'Run 42 started in paper trading, with 1,000 USDT.',
  },
];

function Log() {
  return (
    <Card title="Live log">
      <ActivityList>
        {log.map((entry) => (
          <ActivityItem
            key={entry.dateTime}
            time={entry.time}
            dateTime={entry.dateTime}
            kind={<Pill tone={entry.tone}>{entry.kind}</Pill>}
          >
            {entry.text}
          </ActivityItem>
        ))}
      </ActivityList>
    </Card>
  );
}

const meta = {
  title: 'Components/ActivityList',
  component: ActivityList,
  args: { children: null },
  parameters: { layout: 'padded' },
  globals: { viewport: { value: 'phone', isRotated: false } },
  render: () => (
    <Card label="Latest">
      <ActivityList>
        {latest.map((entry) => (
          <ActivityItem key={entry.dateTime} time={entry.time} dateTime={entry.dateTime}>
            {entry.text}
          </ActivityItem>
        ))}
      </ActivityList>
    </Card>
  ),
} satisfies Meta<typeof ActivityList>;

export default meta;

type Story = StoryObj<typeof meta>;

export const InACard: Story = {
  play: async ({ canvas, canvasElement }) => {
    const list = canvas.getByRole('list');
    await expect(list.tagName).toBe('OL');
    const items = canvas.getAllByRole('listitem');
    await expect(items).toHaveLength(3);
    await expect(all(list, 'time').map((time) => time.getAttribute('datetime'))).toEqual(
      latest.map((entry) => entry.dateTime)
    );

    const times = all(list, '.ds-activity-list__time');
    const texts = all(list, '.ds-activity-list__text');
    const time = getComputedStyle(times[0] as HTMLElement);
    await expect(time.color).toBe(tokenValue('color', '--ds-color-fg-muted'));
    await expect(time.fontSize).toBe(tokenValue('font-size', '--ds-font-size-sm'));
    await expect(time.fontVariantNumeric).toBe('tabular-nums');
    const text = getComputedStyle(texts[0] as HTMLElement);
    await expect(text.color).toBe(tokenValue('color', '--ds-color-fg-default'));
    await expect(text.fontSize).toBe(getComputedStyle(one(canvasElement, '.ds-card')).fontSize);

    await expect(lefts(texts)).toHaveLength(1);
    await expect(box(texts[0] as HTMLElement).left - widest(times)).toBeCloseTo(
      space('--ds-space-3'),
      0
    );
    await expect(box(list).left).toBeCloseTo(box(one(canvasElement, '.ds-card__label')).left, 0);
    await expect(box(texts[2] as HTMLElement).height).toBeGreaterThan(
      box(times[2] as HTMLElement).height * 1.5
    );
    await expectRows(items);
    await expectNoSidewaysScroll();
  },
};

export const DaysOfDifferentWidths: Story = {
  render: () => (
    <Card label="Activity">
      <ActivityList>
        {team.map((entry) => (
          <ActivityItem key={entry.text} time={entry.time} dateTime={entry.dateTime}>
            {entry.text}
          </ActivityItem>
        ))}
      </ActivityList>
    </Card>
  ),
  play: async ({ canvasElement }) => {
    const times = all(canvasElement, '.ds-activity-list__time');
    const texts = all(canvasElement, '.ds-activity-list__text');
    await expect(lefts(times)).toHaveLength(1);
    await expect(lefts(texts)).toHaveLength(1);
    const short = wordsWidth(times[0] as HTMLElement);
    const long = wordsWidth(times[3] as HTMLElement);
    await expect(long).toBeGreaterThan(short);
    await expect(box(times[0] as HTMLElement).width).toBeCloseTo(long, 0);
    await expect(box(texts[0] as HTMLElement).left - widest(times)).toBeCloseTo(
      space('--ds-space-3'),
      0
    );
    await expectNoSidewaysScroll();
  },
};

export const WithAKindOnAComputer: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  render: () => <Log />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3);
    const times = all(canvasElement, '.ds-activity-list__time');
    const kinds = all(canvasElement, '.ds-activity-list__kind');
    const texts = all(canvasElement, '.ds-activity-list__text');
    await expect(kinds.map((kind) => kind.textContent)).toEqual(['Filled', 'Signal', 'Started']);
    await expect(lefts(kinds)).toHaveLength(1);
    await expect(lefts(texts)).toHaveLength(1);
    await expect(box(kinds[0] as HTMLElement).left - widest(times)).toBeCloseTo(
      space('--ds-space-3'),
      0
    );
    await expect(
      box(texts[0] as HTMLElement).left - widest(all(canvasElement, '.ds-pill'))
    ).toBeCloseTo(space('--ds-space-3'), 0);
    for (const [index, text] of texts.entries()) {
      await expect(box(text).top).toBeLessThan(box(times[index] as HTMLElement).bottom);
    }
    await expectRows(all(canvasElement, '.ds-activity-list__item'));
  },
};

export const WithAKindOnAPhone: Story = {
  render: () => <Log />,
  play: async ({ canvasElement }) => {
    const items = all(canvasElement, '.ds-activity-list__item');
    for (const item of items) {
      const time = one(item, '.ds-activity-list__time');
      const pill = one(item, '.ds-pill');
      const text = one(item, '.ds-activity-list__text');
      await expect(box(text).top).toBeGreaterThanOrEqual(
        Math.max(box(time).bottom, box(pill).bottom)
      );
      await expect(box(text).left).toBeCloseTo(box(time).left, 0);
      await expect(box(pill).left - box(time).right).toBeCloseTo(space('--ds-space-3'), 0);
    }
    await expectRows(items);
    await expectNoSidewaysScroll();
  },
};

export const ServerMarkup: Story = {
  play: async () => {
    await expect(
      renderToString(
        <ActivityList className="feed">
          <ActivityItem time="19:38" dateTime="2026-12-13T19:38">
            Marta: a hit.
          </ActivityItem>
        </ActivityList>
      )
    ).toBe(
      '<ol class="ds-activity-list feed"><li class="ds-activity-list__item"><time class="ds-activity-list__time" dateTime="2026-12-13T19:38">19:38</time><span class="ds-activity-list__text">Marta: a hit.</span></li></ol>'
    );
    await expect(
      renderToString(
        <ActivityItem
          className="fill"
          time="14:02"
          dateTime="2026-12-18T14:02"
          kind={<b>Filled</b>}
        >
          Bought.
        </ActivityItem>
      )
    ).toBe(
      '<li class="ds-activity-list__item fill"><time class="ds-activity-list__time" dateTime="2026-12-18T14:02">14:02</time><span class="ds-activity-list__kind"><b>Filled</b></span><span class="ds-activity-list__text">Bought.</span></li>'
    );
  },
};
