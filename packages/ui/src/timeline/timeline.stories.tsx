import type { Meta, StoryObj } from '@storybook/react-vite';
import { renderToString } from 'react-dom/server';
import { expect } from 'storybook/test';
import { Timeline, TimelineItem } from './timeline.tsx';

function tokenValue(property: string, token: string): string {
  const probe = document.createElement('span');
  probe.style.setProperty(property, `var(${token})`);
  document.body.append(probe);
  const value = getComputedStyle(probe).getPropertyValue(property);
  probe.remove();
  return value;
}

function length(token: string): number {
  return Number.parseFloat(tokenValue('margin-left', token));
}

function px(value: string): number {
  return Number.parseFloat(value);
}

function box(element: Element): DOMRect {
  return element.getBoundingClientRect();
}

function one(root: ParentNode, selector: string): HTMLElement {
  const element = root.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`Nothing matches ${selector}`);
  return element;
}

function at(list: HTMLElement[], index: number): HTMLElement {
  const element = list[index];
  if (!element) throw new Error(`The timeline has no entry ${index}`);
  return element;
}

function entries(canvasElement: HTMLElement): HTMLElement[] {
  return [
    ...one(canvasElement, '.ds-timeline').querySelectorAll<HTMLElement>(
      ':scope > .ds-timeline__item'
    ),
  ];
}

function ringOf(item: HTMLElement): CSSStyleDeclaration {
  return getComputedStyle(item, '::after');
}

function lineOf(item: HTMLElement): CSSStyleDeclaration {
  return getComputedStyle(item, '::before');
}

function insideOf(item: HTMLElement): { left: number; top: number } {
  const style = getComputedStyle(item);
  return {
    left: box(item).left + px(style.borderInlineStartWidth),
    top: box(item).top + px(style.borderTopWidth),
  };
}

function ringCentreOf(item: HTMLElement): { x: number; y: number } {
  const ring = ringOf(item);
  const inside = insideOf(item);
  return {
    x: inside.left + px(ring.left) + px(ring.width) / 2,
    y: inside.top + px(ring.top) + px(ring.height) / 2,
  };
}

async function expectLineThroughRings(list: HTMLElement[], railOf: (item: HTMLElement) => Element) {
  const hairline = length('--ds-border-width-hairline');
  const axis = ringCentreOf(at(list, 0)).x;
  for (const [index, item] of list.entries()) {
    await expect(ringCentreOf(item).x).toBeCloseTo(axis, 3);
    const next = list[index + 1];
    const line = lineOf(item);
    if (!next) {
      await expect(line.content).toBe('none');
      continue;
    }
    const inside = insideOf(item);
    const lineStart = inside.left + px(line.left);
    const lineTop = inside.top + px(line.top);
    await expect(lineStart).toBeCloseTo(box(railOf(item)).left, 3);
    await expect(px(line.width)).toBeCloseTo(hairline, 3);
    await expect(lineStart + px(line.width) / 2).toBeCloseTo(axis, 3);
    await expect(lineTop).toBeCloseTo(ringCentreOf(item).y, 3);
    await expect(lineTop + px(line.height)).toBeCloseTo(ringCentreOf(next).y, 3);
    await expect(line.backgroundColor).toBe(tokenValue('color', '--ds-color-border-default'));
  }
}

async function expectNoSidewaysScroll() {
  await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
}

async function expectRings(list: HTMLElement[]) {
  const accent = tokenValue('color', '--ds-color-accent-solid');
  const latest = ringOf(at(list, 0));
  await expect(latest.backgroundColor).toBe(accent);
  await expect(latest.borderTopColor).toBe(accent);
  const size = length('--ds-space-4') + length('--ds-border-width-hairline');
  for (const item of list) {
    const ring = ringOf(item);
    await expect(px(ring.width)).toBeCloseTo(size, 1);
    await expect(px(ring.height)).toBeCloseTo(size, 1);
    await expect(px(ring.borderTopWidth)).toBeCloseTo(length('--ds-border-width-thick'), 1);
  }
  for (const item of list.slice(1)) {
    const ring = ringOf(item);
    await expect(ring.backgroundColor).toBe(tokenValue('color', '--ds-color-bg-page'));
    await expect(ring.borderTopColor).toBe(tokenValue('color', '--ds-color-border-field'));
  }
}

const history = (
  <>
    <TimelineItem
      dates={
        <>
          <time dateTime="2023-04">April 2023</time> – now
        </>
      }
      title="Product engineer"
      place={
        <>
          <strong>Harbour Labs</strong> · Remote
        </>
      }
    >
      <p>Builds the shared base that every product of the team starts from.</p>
      <ul>
        <li>Took a release from a day to ten minutes.</li>
        <li>Wrote the handbook that new people read first.</li>
      </ul>
    </TimelineItem>
    <TimelineItem
      dates={
        <>
          <time dateTime="2019-09">September 2019</time> –{' '}
          <time dateTime="2023-03">March 2023</time>
        </>
      }
      title="Web developer"
      place={
        <>
          <strong>Ironworks Studio</strong> · Madrid
        </>
      }
    >
      <p>Built the shop’s checkout and its payments.</p>
    </TimelineItem>
    <TimelineItem
      dates={<time dateTime="2019">2019</time>}
      title="Computer engineering"
      place={
        <>
          <strong>The university</strong> · Madrid
        </>
      }
    />
  </>
);

const meta = {
  title: 'Components/Timeline',
  component: Timeline,
  args: { children: history },
  parameters: { layout: 'padded' },
  globals: { viewport: { value: 'phone', isRotated: false } },
} satisfies Meta<typeof Timeline>;

export default meta;

type Story = StoryObj<typeof meta>;

export const OnAPhone: Story = {
  play: async ({ canvas, canvasElement }) => {
    const list = entries(canvasElement);
    await expect(one(canvasElement, '.ds-timeline').tagName).toBe('OL');
    await expect(list).toHaveLength(3);
    await expect(
      canvas.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)
    ).toEqual(['Product engineer', 'Web developer', 'Computer engineering']);

    for (const item of list) {
      const dates = one(item, '.ds-timeline__dates');
      const title = one(item, '.ds-timeline__title');
      await expect(box(title).top).toBeGreaterThanOrEqual(box(dates).bottom);
      await expect(box(dates).left).toBeCloseTo(box(title).left, 0);
    }
    await expectLineThroughRings(list, (item) => item);

    const latest = at(list, 0);
    const last = at(list, 2);
    await expect(px(getComputedStyle(latest).paddingBlockEnd)).toBeCloseTo(
      length('--ds-space-8'),
      1
    );
    await expect(getComputedStyle(last).paddingBlockEnd).toBe('0px');
    await expectRings(list);

    const dates = getComputedStyle(one(latest, '.ds-timeline__dates'));
    await expect(dates.color).toBe(tokenValue('color', '--ds-color-fg-muted'));
    await expect(dates.fontSize).toBe(tokenValue('font-size', '--ds-font-size-sm'));
    await expect(dates.fontWeight).toBe(tokenValue('font-weight', '--ds-font-weight-medium'));
    await expect(dates.fontVariantNumeric).toBe('tabular-nums');
    await expect(one(latest, 'time')).toHaveAttribute('datetime', '2023-04');

    const title = getComputedStyle(one(latest, '.ds-timeline__title'));
    await expect(title.fontSize).toBe(tokenValue('font-size', '--ds-font-size-lg'));
    await expect(title.fontWeight).toBe(tokenValue('font-weight', '--ds-font-weight-semibold'));

    const place = one(latest, '.ds-timeline__place');
    const company = getComputedStyle(one(place, 'strong'));
    await expect(getComputedStyle(place).color).toBe(tokenValue('color', '--ds-color-fg-muted'));
    await expect(company.color).toBe(tokenValue('color', '--ds-color-fg-default'));
    await expect(company.fontWeight).toBe(tokenValue('font-weight', '--ds-font-weight-medium'));
    await expect(getComputedStyle(one(latest, '.ds-timeline__content ul')).color).toBe(
      tokenValue('color', '--ds-color-fg-muted')
    );
    await expect(at(list, 2).querySelector('.ds-timeline__content')).toBeNull();
    await expectNoSidewaysScroll();
  },
};

export const OnAComputer: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  play: async ({ canvasElement }) => {
    const list = entries(canvasElement);

    for (const item of list) {
      const dates = one(item, '.ds-timeline__dates');
      const entry = one(item, '.ds-timeline__entry');
      const title = one(item, '.ds-timeline__title');
      await expect(box(dates).width).toBeCloseTo(length('--ds-size-column-sm'), 0);
      await expect(box(entry).left - box(dates).right).toBeCloseTo(length('--ds-space-10'), 0);
      await expect(getComputedStyle(dates).textAlign).toBe('end');
      await expect(box(dates).top).toBeCloseTo(box(title).top, 0);
      await expect(getComputedStyle(item).borderInlineStartWidth).toBe('0px');
    }
    await expectLineThroughRings(list, (item) => one(item, '.ds-timeline__entry'));

    const latest = one(at(list, 0), '.ds-timeline__entry');
    const last = one(at(list, 2), '.ds-timeline__entry');
    await expect(px(getComputedStyle(latest).paddingBlockEnd)).toBeCloseTo(
      length('--ds-space-10'),
      1
    );
    await expect(getComputedStyle(last).paddingBlockEnd).toBe('0px');
    await expectRings(list);
    await expectNoSidewaysScroll();
  },
};

export const ServerMarkup: Story = {
  play: async () => {
    await expect(
      renderToString(
        <Timeline>
          <TimelineItem dates="2019" title="Degree" />
        </Timeline>
      )
    ).toBe(
      '<ol class="ds-timeline"><li class="ds-timeline__item"><p class="ds-timeline__dates">2019</p><div class="ds-timeline__entry"><h3 class="ds-timeline__title">Degree</h3></div></li></ol>'
    );
    await expect(
      renderToString(
        <Timeline className="studies">
          <TimelineItem className="degree" dates="2019" title="Degree" place="Leioa">
            <p>Done.</p>
          </TimelineItem>
        </Timeline>
      )
    ).toBe(
      '<ol class="ds-timeline studies"><li class="ds-timeline__item degree"><p class="ds-timeline__dates">2019</p><div class="ds-timeline__entry"><h3 class="ds-timeline__title">Degree</h3><p class="ds-timeline__place">Leioa</p><div class="ds-timeline__content"><p>Done.</p></div></div></li></ol>'
    );
  },
};

async function expectRows(list: HTMLElement[]) {
  await expect(getComputedStyle(at(list, 0)).borderBlockStartWidth).toBe('0px');
  await expect(getComputedStyle(at(list, 0)).paddingBlockStart).toBe('0px');
  await expect(getComputedStyle(at(list, 2)).paddingBlockEnd).toBe('0px');
  for (const item of list.slice(1)) {
    const style = getComputedStyle(item);
    await expect(style.borderBlockStartColor).toBe(tokenValue('color', '--ds-color-border-subtle'));
    await expect(px(style.borderBlockStartWidth)).toBeGreaterThan(0);
    await expect(px(style.paddingBlockStart)).toBeCloseTo(length('--ds-space-5'), 1);
  }
  for (const item of list) {
    await expect(getComputedStyle(item, '::before').content).toBe('none');
    await expect(getComputedStyle(item, '::after').content).toBe('none');
    await expect(getComputedStyle(item).borderInlineStartWidth).toBe('0px');
    const dates = getComputedStyle(one(item, '.ds-timeline__dates'));
    await expect(dates.fontFamily).toBe(tokenValue('font-family', '--ds-font-family-mono'));
    await expect(dates.whiteSpace).toBe('nowrap');
  }
}

export const RowsOnAPhone: Story = {
  args: { variant: 'rows' },
  play: async ({ canvasElement }) => {
    await expect(one(canvasElement, '.ds-timeline')).toHaveAttribute('data-variant', 'rows');
    const list = entries(canvasElement);
    for (const item of list) {
      const dates = one(item, '.ds-timeline__dates');
      const title = one(item, '.ds-timeline__title');
      await expect(box(title).top).toBeGreaterThanOrEqual(box(dates).bottom);
      await expect(box(dates).left).toBeCloseTo(box(item).left, 0);
      await expect(box(title).left).toBeCloseTo(box(item).left, 0);
    }
    await expectRows(list);
    await expectNoSidewaysScroll();
  },
};

export const RowsOnAComputer: Story = {
  args: { variant: 'rows' },
  globals: { viewport: { value: 'computer', isRotated: false } },
  play: async ({ canvasElement }) => {
    const list = entries(canvasElement);
    for (const item of list) {
      const dates = one(item, '.ds-timeline__dates');
      const entry = one(item, '.ds-timeline__entry');
      const title = one(item, '.ds-timeline__title');
      await expect(box(entry).left).toBeCloseTo(box(item).left, 0);
      await expect(box(dates).right).toBeCloseTo(box(item).right, 0);
      await expect(box(dates).left - box(entry).right).toBeGreaterThanOrEqual(
        length('--ds-space-6') - 1
      );
      await expect(box(dates).top).toBeGreaterThanOrEqual(box(title).top);
      await expect(box(dates).top).toBeLessThan(box(title).bottom);
      await expect(getComputedStyle(entry).borderInlineStartWidth).toBe('0px');
    }
    await expectRows(list);
    await expect(
      renderToString(
        <Timeline variant="rows">
          <TimelineItem dates="2019" title="Degree" />
        </Timeline>
      )
    ).toBe(
      '<ol class="ds-timeline" data-variant="rows"><li class="ds-timeline__item"><p class="ds-timeline__dates">2019</p><div class="ds-timeline__entry"><h3 class="ds-timeline__title">Degree</h3></div></li></ol>'
    );
    await expectNoSidewaysScroll();
  },
};
