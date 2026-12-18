import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, fn, waitFor } from 'storybook/test';
import { List } from '../list/list.tsx';
import { SwitchRow } from '../switch/switch-row.tsx';
import { Disclosure } from './disclosure.tsx';

const toggled = fn();

const attack = [
  { name: 'goal', title: 'Goal', detail: '10, 6, 5 or 4 points, by position', on: true },
  { name: 'penalty', title: 'Penalty goal', detail: 'When off, it counts as a goal', on: false },
  { name: 'assist', title: 'Assist', detail: '3 points', on: true },
  { name: 'hat-trick', title: 'Hat-trick', detail: 'From 3 goals, once', on: true },
];

const goalkeeping = [
  { name: 'save', title: 'Penalty saved', detail: '5 points', on: true },
  { name: 'miss', title: 'Penalty miss forced', detail: '2 points', on: false },
  { name: 'shoot-out-save', title: 'Shoot-out penalty saved', detail: '2 points', on: false },
  { name: 'shoot-out-miss', title: 'Shoot-out miss forced', detail: '1 point', on: false },
];

const stack: CSSProperties = {
  display: 'grid',
  gap: 'var(--ds-space-4)',
  maxInlineSize: 'var(--ds-size-container-sm)',
};

const meta = {
  title: 'Components/Disclosure',
  component: Disclosure,
  args: { title: 'Goalkeeping', end: '1 of 4 on', children: null, onToggle: toggled },
  parameters: { layout: 'padded' },
  globals: { viewport: { value: 'phone', isRotated: false } },
  render: (args) => (
    <div style={stack}>
      <Disclosure title="Attack" end="3 of 4 on" open>
        <List>
          {attack.map((action) => (
            <SwitchRow
              key={action.name}
              name={action.name}
              title={action.title}
              detail={action.detail}
              defaultChecked={action.on}
            />
          ))}
        </List>
      </Disclosure>
      <Disclosure {...args}>
        <List>
          {goalkeeping.map((action) => (
            <SwitchRow
              key={action.name}
              name={action.name}
              title={action.title}
              detail={action.detail}
              defaultChecked={action.on}
            />
          ))}
        </List>
      </Disclosure>
    </div>
  ),
} satisfies Meta<typeof Disclosure>;

export default meta;

type Story = StoryObj<typeof meta>;

function computed(declarations: Record<string, string>, property: string): string {
  const probe = document.createElement('span');
  for (const [name, value] of Object.entries(declarations)) {
    probe.style.setProperty(name, value);
  }
  document.body.append(probe);
  const value = getComputedStyle(probe).getPropertyValue(property);
  probe.remove();
  return value;
}

function tokenValue(property: string, token: string): string {
  return computed({ [property]: `var(${token})` }, property);
}

function tokenColour(token: string): string {
  return tokenValue('color', token);
}

function hairline(): string {
  return computed(
    { 'border-top-style': 'solid', 'border-top-width': 'var(--ds-border-width-hairline)' },
    'border-top-width'
  );
}

function innerRadius(): string {
  return computed(
    {
      'border-top-left-radius': 'calc(var(--ds-radius-card) - var(--ds-border-width-hairline))',
    },
    'border-top-left-radius'
  );
}

function box(element: Element): DOMRect {
  return element.getBoundingClientRect();
}

function one(root: ParentNode, selector: string): HTMLElement {
  const element = root.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`Nothing matches ${selector}`);
  return element;
}

function summaryOf(title: HTMLElement): HTMLElement {
  const summary = title.closest('summary');
  if (!summary) throw new Error('The title is not in a summary');
  return summary;
}

function detailsOf(summary: HTMLElement): HTMLDetailsElement {
  const details = summary.closest('details');
  if (!details) throw new Error('The summary is not in a disclosure');
  return details;
}

async function settled() {
  await document.fonts.ready;
  await waitFor(() => expect(document.getAnimations()).toHaveLength(0));
}

async function expectFrame(details: HTMLDetailsElement) {
  const style = getComputedStyle(details);
  await expect(details).toHaveClass('ds-disclosure');
  await expect(style.borderTopWidth).toBe(hairline());
  await expect(style.borderTopColor).toBe(tokenColour('--ds-color-border-subtle'));
  await expect(style.borderTopLeftRadius).toBe(
    tokenValue('border-top-left-radius', '--ds-radius-card')
  );
  await expect(style.backgroundColor).toBe(tokenColour('--ds-color-bg-raised'));
}

async function expectSummary(summary: HTMLElement, open: boolean) {
  await settled();
  const details = detailsOf(summary);
  await expect(details.open).toBe(open);
  const edge = Number.parseFloat(hairline());
  const frame = box(details);
  const row = box(summary);
  await expect(row.left).toBe(frame.left + edge);
  await expect(row.width).toBe(frame.width - 2 * edge);
  await expect(row.top).toBe(frame.top + edge);
  await expect(row.height).toBeGreaterThanOrEqual(48);
  const style = getComputedStyle(summary);
  await expect(style.color).toBe(tokenColour('--ds-color-fg-default'));
  await expect(style.fontWeight).toBe(tokenValue('font-weight', '--ds-font-weight-semibold'));
  await expect(style.cursor).toBe('pointer');
  await expect(style.borderTopLeftRadius).toBe(innerRadius());
  await expect(style.borderBottomLeftRadius).toBe(open ? '0px' : innerRadius());
  const title = one(summary, '.ds-disclosure__title');
  const end = one(summary, '.ds-disclosure__end');
  const icon = one(summary, '.ds-disclosure__icon');
  await expect(box(title).left).toBe(row.left + 16);
  await expect(box(icon).width).toBe(20);
  await expect(box(icon).right).toBe(row.right - 16);
  await expect(box(icon).top + box(icon).height / 2).toBeCloseTo(row.top + row.height / 2, 0);
  await expect(box(end).right).toBeCloseTo(box(icon).left - 12, 0);
  await expect(box(title).right).toBeLessThanOrEqual(box(end).left - 12);
  const endStyle = getComputedStyle(end);
  await expect(endStyle.color).toBe(tokenColour('--ds-color-fg-muted'));
  await expect(endStyle.fontSize).toBe(tokenValue('font-size', '--ds-font-size-sm'));
  await expect(endStyle.fontWeight).toBe(tokenValue('font-weight', '--ds-font-weight-regular'));
  await expect(getComputedStyle(icon).color).toBe(tokenColour('--ds-color-fg-muted'));
  await expect(getComputedStyle(icon).rotate).toBe(open ? '180deg' : 'none');
}

async function expectFlushList(details: HTMLDetailsElement) {
  await settled();
  const edge = Number.parseFloat(hairline());
  const frame = box(details);
  const summary = one(details, ':scope > summary');
  const body = one(details, ':scope > .ds-disclosure__body');
  const list = one(body, ':scope > .ds-list');
  await expect(getComputedStyle(body).borderTopWidth).toBe(hairline());
  await expect(getComputedStyle(body).borderTopColor).toBe(tokenColour('--ds-color-border-subtle'));
  await expect(box(body).top).toBeCloseTo(box(summary).bottom, 1);
  await expect(box(list).top).toBeCloseTo(box(summary).bottom + edge, 1);
  await expect(box(list).left).toBe(frame.left + edge);
  await expect(box(list).right).toBe(frame.right - edge);
  await expect(box(list).bottom).toBeCloseTo(frame.bottom - edge, 1);
  const title = one(summary, '.ds-disclosure__title');
  const rows = [...list.querySelectorAll<HTMLElement>(':scope > .ds-list__item > .ds-list-row')];
  await expect(rows).toHaveLength(4);
  for (const row of rows) {
    await expect(box(one(row, '.ds-list-row__title')).left).toBe(box(title).left);
  }
  const last = rows.at(-1);
  if (!last) throw new Error('The list has no rows');
  await expect(getComputedStyle(last).borderBottomLeftRadius).toBe(innerRadius());
  await expect(getComputedStyle(last).borderBottomRightRadius).toBe(innerRadius());
}

export const PlayerActions: Story = {
  play: async ({ canvas, userEvent }) => {
    toggled.mockClear();
    const attack = summaryOf(canvas.getByText('Attack'));
    const keeping = summaryOf(canvas.getByText('Goalkeeping'));
    await expect(attack).toHaveTextContent(/^Attack\s*3 of 4 on$/);
    const open = detailsOf(attack);
    const closed = detailsOf(keeping);
    await expectFrame(open);
    await expectFrame(closed);
    await expectSummary(attack, true);
    await expectSummary(keeping, false);
    await expect(box(attack).height).toBe(48);
    await expect(box(keeping).height).toBe(48);
    await expectFlushList(open);
    await expect(canvas.getByRole('switch', { name: 'Goal' })).toBeVisible();
    const saved = canvas.getByRole('switch', { name: 'Penalty saved', hidden: true });
    await expect(saved).not.toBeVisible();
    await expect(box(closed).height).toBe(48 + 2 * Number.parseFloat(hairline()));
    await userEvent.click(keeping);
    await waitFor(() => expect(toggled).toHaveBeenCalledOnce());
    await expectSummary(keeping, true);
    await expectFlushList(closed);
    await expect(saved).toBeVisible();
    await expect(saved).toBeChecked();
    await userEvent.click(keeping);
    await waitFor(() => expect(toggled).toHaveBeenCalledTimes(2));
    await expectSummary(keeping, false);
    await expect(saved).not.toBeVisible();
  },
};

export const WithTheKeyboard: Story = {
  play: async ({ canvas, userEvent }) => {
    const attack = summaryOf(canvas.getByText('Attack'));
    const keeping = summaryOf(canvas.getByText('Goalkeeping'));
    attack.focus();
    await expect(attack).toHaveFocus();
    const ring = getComputedStyle(attack);
    await expect(ring.outlineColor).toBe(tokenColour('--ds-color-focus-ring'));
    await expect(ring.outlineStyle).toBe('solid');
    await expect(ring.outlineWidth).toBe(tokenValue('outline-width', '--ds-focus-width'));
    await expect(Number.parseFloat(ring.outlineOffset)).toBe(
      -Number.parseFloat(tokenValue('outline-width', '--ds-focus-width'))
    );
    for (const name of ['Goal', 'Penalty goal', 'Assist', 'Hat-trick']) {
      await userEvent.tab();
      await expect(canvas.getByRole('switch', { name })).toHaveFocus();
    }
    await userEvent.tab();
    await expect(keeping).toHaveFocus();
  },
};

export const LongTitle: Story = {
  args: {
    title: 'Penalties and shoot-outs, with the extra time of the knockout rounds',
  },
  play: async ({ canvas }) => {
    const summary = summaryOf(canvas.getByText(/^Penalties and shoot-outs/));
    await expectSummary(summary, false);
    const title = one(summary, '.ds-disclosure__title');
    const line = Number.parseFloat(getComputedStyle(summary).lineHeight);
    await expect(box(title).height).toBeGreaterThan(line * 1.5);
    await expect(box(summary).height).toBeCloseTo(box(title).height + 16, 0);
    await expect(document.documentElement.scrollWidth).toBe(document.documentElement.clientWidth);
  },
};

export const HowPointsWork: Story = {
  render: () => (
    <div style={stack}>
      <Disclosure title="How do points work?" open>
        <p style={{ margin: 0 }}>
          An exact score earns 5 points, the right goal difference 3, and the right winner or draw
          2. A pick earns only the best of the three.
        </p>
      </Disclosure>
    </div>
  ),
  play: async ({ canvas }) => {
    const summary = summaryOf(canvas.getByText('How do points work?'));
    await expect(summary.querySelector('.ds-disclosure__end')).toBeNull();
    const edge = Number.parseFloat(hairline());
    const details = detailsOf(summary);
    const text = canvas.getByText(/^An exact score/);
    const title = one(summary, '.ds-disclosure__title');
    const icon = one(summary, '.ds-disclosure__icon');
    await settled();
    await expect(box(title).right).toBeCloseTo(box(icon).left - 12, 0);
    await expect(box(text).left).toBe(box(title).left);
    await expect(box(text).right).toBe(box(details).right - edge - 16);
    await expect(box(text).top).toBeCloseTo(box(summary).bottom + edge + 12, 1);
    await expect(box(text).bottom).toBeCloseTo(box(details).bottom - edge - 12, 1);
    await expect(getComputedStyle(text).color).toBe(tokenColour('--ds-color-fg-default'));
  },
};

export const ServerMarkup: Story = {
  render: () => <p>The play function renders disclosures on the server.</p>,
  play: async () => {
    const markup = renderToStaticMarkup(
      <Disclosure title="Attack" end="3 of 4 on" open className="mine">
        <p>Goal</p>
      </Disclosure>
    );
    await expect(markup).not.toContain('style=');
    const holder = document.createElement('div');
    holder.innerHTML = markup;
    const details = one(holder, 'details');
    await expect(details).toHaveAttribute('class', 'ds-disclosure mine');
    await expect(details).toHaveAttribute('open');
    const summary = one(details, ':scope > summary');
    await expect(summary).toHaveClass('ds-disclosure__summary');
    await expect(one(summary, ':scope > .ds-disclosure__title')).toHaveTextContent('Attack');
    await expect(one(summary, ':scope > .ds-disclosure__end')).toHaveTextContent('3 of 4 on');
    const chevron = one(summary, ':scope > .ds-disclosure__icon');
    await expect(chevron).toHaveAttribute('aria-hidden', 'true');
    await expect(one(chevron, ':scope > svg')).toHaveClass('ds-icon');
    await expect(one(details, ':scope > .ds-disclosure__body')).toHaveTextContent('Goal');
    const plain = renderToStaticMarkup(
      <Disclosure title="Goalkeeping" end="">
        <p>Penalty saved</p>
      </Disclosure>
    );
    await expect(plain).toContain(
      '<details class="ds-disclosure"><summary class="ds-disclosure__summary">'
    );
    await expect(plain).not.toContain('ds-disclosure__end');
    await expect(plain).not.toContain('open');
  },
};
