import type { Decorator, Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentPropsWithRef, CSSProperties } from 'react';
import { renderToString } from 'react-dom/server';
import { expect, fn } from 'storybook/test';
import { contrast, seenWhen } from '../../.storybook/looks.ts';
import { Button } from '../button/button.tsx';
import { Card } from '../card/card.tsx';
import { Icon } from '../icon/icon.tsx';
import { Pill } from '../pill/pill.tsx';
import { List, ListRow } from './list.tsx';

const go = fn();
const open = fn();
const remind = fn();

const column: CSSProperties = {
  inlineSize: 'var(--ds-size-container-sm)',
  maxInlineSize: '100%',
};

const inColumn: Decorator = (Story) => (
  <div style={column}>
    <Story />
  </div>
);

function RouterLink({ href = '', onClick, ...props }: ComponentPropsWithRef<'a'>) {
  return (
    <a
      {...props}
      href={href}
      data-router="demo"
      onClick={(event) => {
        onClick?.(event);
        event.preventDefault();
        go(href);
      }}
    />
  );
}

function tokenColour(token: string): string {
  const probe = document.createElement('span');
  probe.style.setProperty('color', `var(${token})`);
  document.body.append(probe);
  const colour = getComputedStyle(probe).color;
  probe.remove();
  return colour;
}

function box(element: Element): DOMRect {
  return element.getBoundingClientRect();
}

function one(root: Element, selector: string): HTMLElement {
  const element = root.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`Nothing matches ${selector}`);
  return element;
}

function rowsOf(root: Element): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>('.ds-list-row')];
}

function classesOf(row: HTMLElement): string[] {
  return [...row.children].map((part) => part.className);
}

const meta = {
  title: 'Components/List',
  component: List,
  args: { children: null },
  parameters: { layout: 'padded' },
  decorators: [inColumn],
} satisfies Meta<typeof List>;

export default meta;

type Story = StoryObj<typeof meta>;

export const InACard: Story = {
  render: () => (
    <Card label="Matchday 12" title="Standings">
      <List>
        <ListRow
          position={1}
          title="Ana García"
          detail="12 right"
          value={117}
          end={<Pill tone="success">Leader</Pill>}
        />
        <ListRow position={2} title="Zigor (you)" detail="11 right" value={109} current />
        <ListRow position={3} title="Bea Ortiz" value={0} />
      </List>
    </Card>
  ),
  play: async ({ canvas, canvasElement }) => {
    const card = one(canvasElement, '.ds-card');
    const list = one(canvasElement, '.ds-list');
    const items = canvas.getAllByRole('listitem');
    const [first, second, third] = rowsOf(canvasElement);
    if (!first || !second || !third || !items[1]) throw new Error('A row is missing');
    await expect(items).toHaveLength(3);
    await expect(first.tagName).toBe('DIV');
    await expect(classesOf(first)).toEqual([
      'ds-list-row__position',
      'ds-list-row__text',
      'ds-list-row__value',
      'ds-list-row__end',
    ]);
    await expect(first).toHaveTextContent('1Ana García12 right117Leader');
    await expect(box(first).left).toBeCloseTo(box(card).left + 1, 0);
    await expect(box(first).right).toBeCloseTo(box(card).right - 1, 0);
    await expect(box(third).bottom).toBeCloseTo(box(card).bottom - 1, 0);
    await expect(box(one(first, '.ds-list-row__position')).left).toBeCloseTo(
      box(one(canvasElement, '.ds-card__title')).left,
      0
    );
    await expect(getComputedStyle(list).borderTopWidth).toBe('1px');
    await expect(getComputedStyle(list).borderTopColor).toBe(
      tokenColour('--ds-color-border-subtle')
    );
    await expect(getComputedStyle(items[1]).borderTopColor).toBe(
      tokenColour('--ds-color-border-subtle')
    );
    await expect(getComputedStyle(first).minHeight).toBe('48px');
    await expect(first).not.toHaveAttribute('aria-current');
    await expect(second).toHaveAttribute('aria-current', 'true');
    await expect(getComputedStyle(second).backgroundColor).toBe(
      tokenColour('--ds-color-accent-soft')
    );
    await expect(one(third, '.ds-list-row__value')).toHaveTextContent('0');
    await expect(third.querySelector('.ds-list-row__detail')).toBeNull();
    await expect(third.querySelector('.ds-list-row__end')).toBeNull();
    await expect(getComputedStyle(one(first, '.ds-list-row__value')).fontWeight).toBe('700');
    await expect(getComputedStyle(one(first, '.ds-list-row__value')).color).toBe(
      tokenColour('--ds-color-fg-default')
    );
    await expect(getComputedStyle(one(first, '.ds-list-row__detail')).color).toBe(
      tokenColour('--ds-color-fg-muted')
    );
    await expect(getComputedStyle(one(first, '.ds-list-row__title')).fontWeight).toBe('600');
  },
};

export const Links: Story = {
  render: () => (
    <Card title="Your pools">
      <List className="pools">
        <ListRow
          href="#office"
          lead={<Icon name="house" />}
          title="Office league"
          detail="12 players"
          end={<Icon name="chevron-right" />}
        />
        <ListRow
          render={<RouterLink href="/pools/family" className="router" />}
          lead={<Icon name="house" />}
          title="Family table"
          detail="4 players"
          end={
            <>
              <Pill tone="neutral">Admin</Pill>
              <Icon name="check" />
            </>
          }
          current
          className="chosen"
        />
      </List>
    </Card>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    go.mockClear();
    const links = canvas.getAllByRole('link');
    const [office, family] = links;
    if (!office || !family) throw new Error('A link is missing');
    await expect(links).toHaveLength(2);
    await expect(one(canvasElement, '.ds-list')).toHaveClass('pools');
    await expect(office).toHaveAttribute('href', '#office');
    await expect(office).toHaveAccessibleName('Office league 12 players');
    await expect(office).not.toHaveAttribute('aria-current');
    await expect(classesOf(office)).toEqual([
      'ds-list-row__lead',
      'ds-list-row__text',
      'ds-list-row__end',
    ]);
    await expect(family).toHaveClass('router', 'ds-list-row', 'chosen');
    await expect(family).toHaveAttribute('data-router', 'demo');
    await expect(family).toHaveAttribute('aria-current', 'true');
    await expect(family).toHaveAccessibleName('Family table 4 players Admin');
    await expect(getComputedStyle(office).cursor).toBe('pointer');
    await expect(getComputedStyle(office).textDecorationLine).toBe('none');
    await expect(getComputedStyle(office).color).toBe(tokenColour('--ds-color-fg-default'));
    await expect(getComputedStyle(one(office, '.ds-list-row__end > .ds-icon')).color).toBe(
      tokenColour('--ds-color-fg-muted')
    );
    await expect(getComputedStyle(one(office, '.ds-list-row__lead > .ds-icon')).color).toBe(
      tokenColour('--ds-color-fg-muted')
    );
    await expect(getComputedStyle(family).borderBottomLeftRadius).toBe('5px');
    for (const [row, tint] of [
      [office, '--ds-color-bg-hover'],
      [family, '--ds-color-accent-soft-hover'],
    ] as const) {
      const look = () => ({
        fill: getComputedStyle(row).backgroundColor,
        detail: getComputedStyle(one(row, '.ds-list-row__detail')).color,
      });
      const atRest = look();
      for (const state of ['under a mouse', 'under a finger'] as const) {
        const { fill, detail } = seenWhen(state, row, look);
        await expect(fill).toBe(tokenColour(tint));
        await expect(contrast(detail, fill)).toBeGreaterThanOrEqual(4.5);
      }
      await expect(seenWhen('after a tap', row, look)).toEqual(atRest);
    }
    await userEvent.click(family);
    await expect(go).toHaveBeenCalledWith('/pools/family');
    await expect(go).toHaveBeenCalledTimes(1);
    family.blur();
    await userEvent.tab();
    await expect(office).toHaveFocus();
    await userEvent.tab();
    await expect(family).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(go).toHaveBeenCalledTimes(2);
  },
};

export const Buttons: Story = {
  render: () => (
    <List aria-label="Tasks">
      <ListRow
        render={<button type="button" onClick={open} />}
        lead={<Icon name="notebook-pen" />}
        title="Clean the kitchen"
        detail="Every week"
        value={28}
      />
      <ListRow render={<button type="button" onClick={open} />} title="Water the plants" />
    </List>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    open.mockClear();
    const list = one(canvasElement, '.ds-list');
    const button = canvas.getByRole('button', { name: 'Clean the kitchen Every week 28' });
    await expect(canvas.getByRole('list', { name: 'Tasks' })).toBe(list);
    await expect(button).toHaveClass('ds-list-row');
    await expect(button).toHaveAttribute('type', 'button');
    await expect(getComputedStyle(button).textAlign).toBe('start');
    await expect(box(button).width).toBeCloseTo(box(list).width, 0);
    await expect(getComputedStyle(list).marginLeft).toBe('0px');
    await expect(getComputedStyle(list).borderTopWidth).toBe('0px');
    await userEvent.click(button);
    await expect(open).toHaveBeenCalledTimes(1);
    await userEvent.click(canvas.getByRole('button', { name: 'Water the plants' }));
    await expect(open).toHaveBeenCalledTimes(2);
  },
};

export const Settings: Story = {
  render: () => (
    <Card title="Clean the kitchen">
      <List>
        <ListRow
          href="#room"
          title="Room"
          end={
            <>
              Kitchen
              <Icon name="chevron-right" />
            </>
          }
        />
        <ListRow
          href="#often"
          title="How often"
          end={
            <>
              Every week
              <Icon name="chevron-right" />
            </>
          }
        />
      </List>
    </Card>
  ),
  play: async ({ canvas, canvasElement }) => {
    const room = canvas.getByRole('link', { name: 'Room Kitchen' });
    const end = one(room, '.ds-list-row__end');
    await expect(getComputedStyle(end).color).toBe(tokenColour('--ds-color-fg-muted'));
    await expect(getComputedStyle(end).fontSize).toBe('13px');
    await expect(box(end).right).toBeCloseTo(box(room).right - 16, 0);
    await expect(box(one(room, '.ds-list-row__text')).width).toBeGreaterThan(box(end).width);
    await expect(rowsOf(canvasElement)).toHaveLength(2);
  },
};

export const Actions: Story = {
  render: () => (
    <Card label="Round 7" title="Who has picked">
      <List>
        <ListRow title="Ana García" detail="Member" end={<Pill tone="success">Picked</Pill>} />
        <ListRow
          title="Bea Ortiz"
          detail="Member"
          end={
            <>
              <Pill tone="warning">To pick</Pill>
              <Button size="sm" variant="outline" tone="neutral" onClick={remind}>
                Remind
              </Button>
            </>
          }
        />
      </List>
    </Card>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    remind.mockClear();
    const button = canvas.getByRole('button', { name: 'Remind' });
    const [, bea] = rowsOf(canvasElement);
    if (!bea) throw new Error('A row is missing');
    await expect(bea.tagName).toBe('DIV');
    await expect(bea).not.toHaveAttribute('tabindex');
    const area = box(button);
    const hit = document.elementFromPoint(area.left + area.width / 2, area.top + area.height / 2);
    await expect(hit && button.contains(hit)).toBe(true);
    await userEvent.click(button);
    await expect(remind).toHaveBeenCalledTimes(1);
    button.blur();
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await expect(canvas.queryAllByRole('link')).toHaveLength(0);
  },
};

export const AtTheTopOfACard: Story = {
  render: () => (
    <Card>
      <List>
        <ListRow href="#history" lead={<Icon name="notebook-pen" />} title="History" />
        <ListRow href="#settings" lead={<Icon name="settings" />} title="Settings" />
        <ListRow href="#account" lead={<Icon name="circle-user" />} title="Account" />
      </List>
    </Card>
  ),
  play: async ({ canvasElement }) => {
    const card = one(canvasElement, '.ds-card');
    const [first, middle, last] = rowsOf(canvasElement);
    if (!first || !middle || !last) throw new Error('A row is missing');
    await expect(box(first).top).toBeCloseTo(box(card).top + 1, 0);
    await expect(box(last).bottom).toBeCloseTo(box(card).bottom - 1, 0);
    await expect(getComputedStyle(one(canvasElement, '.ds-list')).borderTopWidth).toBe('0px');
    await expect(getComputedStyle(first).borderTopLeftRadius).toBe('5px');
    await expect(getComputedStyle(first).borderTopRightRadius).toBe('5px');
    await expect(getComputedStyle(first).borderBottomLeftRadius).toBe('0px');
    await expect(getComputedStyle(middle).borderTopLeftRadius).toBe('0px');
    await expect(getComputedStyle(middle).borderBottomRightRadius).toBe('0px');
    await expect(getComputedStyle(last).borderBottomLeftRadius).toBe('5px');
    await expect(getComputedStyle(last).borderBottomRightRadius).toBe('5px');
    await expect(getComputedStyle(last).borderTopLeftRadius).toBe('0px');
  },
};

export const OnAPhone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  render: () => (
    <Card title="Standings">
      <List>
        <ListRow
          position={14}
          title="Peña Deportiva El Rondo de los Jueves por la Tarde"
          detail="Supercalifragilisticexpialidociousandmorewordswithoutanyspace"
          value={1024}
          end={<Pill tone="accent">Best</Pill>}
        />
        <ListRow position={15} title="Ana" value={3} />
      </List>
    </Card>
  ),
  play: async ({ canvasElement }) => {
    const [long, short] = rowsOf(canvasElement);
    if (!long || !short) throw new Error('A row is missing');
    const title = one(long, '.ds-list-row__title');
    const value = one(long, '.ds-list-row__value');
    const end = one(long, '.ds-list-row__end');
    await expect(long.scrollWidth).toBeLessThanOrEqual(long.clientWidth);
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
    await expect(box(title).height).toBeGreaterThan(box(one(short, '.ds-list-row__title')).height);
    await expect(box(end).right).toBeCloseTo(box(long).right - 16, 0);
    await expect(box(value).right).toBeLessThan(box(end).left);
    await expect(box(one(long, '.ds-list-row__detail')).right).toBeLessThanOrEqual(box(value).left);
    await expect(box(one(long, '.ds-list-row__position')).width).toBeGreaterThanOrEqual(20);
  },
};

export const ServerMarkup: Story = {
  render: () => <p>The play function renders the list on the server.</p>,
  play: async () => {
    const html = renderToString(
      <List aria-label="Pools">
        <ListRow href="/pools/office" title="Office league" current />
        <ListRow title="Family table" detail="4 players" />
        <ListRow render={<RouterLink href="/pools/summer" />} title="Summer cup" />
      </List>
    );
    await expect(html).toContain('<ul aria-label="Pools" class="ds-list">');
    await expect(html).toContain(
      '<li class="ds-list__item"><a href="/pools/office" class="ds-list-row" aria-current="true">'
    );
    await expect(html).toContain('<li class="ds-list__item"><div class="ds-list-row">');
    await expect(html).toContain('<span class="ds-list-row__detail">4 players</span>');
    await expect(html).toContain('data-router="demo"');
    await expect(html).not.toContain('ds-list-row__position');
    await expect(html).not.toContain('ds-list-row__value');
  },
};
