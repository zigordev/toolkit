import type { Decorator, Meta, StoryObj } from '@storybook/react-vite';
import { type ComponentPropsWithRef, type CSSProperties, useState } from 'react';
import { renderToString } from 'react-dom/server';
import { expect, fn } from 'storybook/test';
import { Pager, type PagerSide } from './pager.tsx';

const go = fn();

const column: CSSProperties = {
  inlineSize: 'var(--ds-size-container-sm)',
  maxInlineSize: '100%',
};

const smallPhone: CSSProperties = {
  boxSizing: 'border-box',
  inlineSize: '320px',
  paddingInline: 'var(--ds-space-4)',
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

function tokenValue(property: string, token: string): string {
  const probe = document.createElement('span');
  probe.style.setProperty(property, `var(${token})`);
  document.body.append(probe);
  const value = getComputedStyle(probe).getPropertyValue(property);
  probe.remove();
  return value;
}

function box(element: Element): DOMRect {
  return element.getBoundingClientRect();
}

function one(root: ParentNode, selector: string): HTMLElement {
  const element = root.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`Nothing matches ${selector}`);
  return element;
}

function sidesOf(pager: HTMLElement): [HTMLElement, HTMLElement] {
  const [before, after, ...others] = pager.querySelectorAll<HTMLElement>('.ds-pager__side');
  if (!before || !after || others.length > 0) throw new Error('A pager has two sides');
  return [before, after];
}

function sideSize(): number {
  return window.matchMedia('(pointer: coarse)').matches ? 48 : 40;
}

async function expectInPlace(pager: HTMLElement) {
  const [before, after] = sidesOf(pager);
  const text = one(pager, '.ds-pager__text');
  for (const side of [before, after]) {
    await expect(box(side).width).toBeCloseTo(sideSize(), 0);
    await expect(box(side).height).toBeCloseTo(sideSize(), 0);
  }
  await expect(box(before).left).toBeCloseTo(box(pager).left, 0);
  await expect(box(after).right).toBeCloseTo(box(pager).right, 0);
  await expect(box(before).top).toBeCloseTo(box(after).top, 0);
  await expect(box(text).left).toBeCloseTo(box(before).right + 12, 0);
  await expect(box(text).right).toBeCloseTo(box(after).left - 12, 0);
  await expect(pager.scrollWidth).toBeLessThanOrEqual(pager.clientWidth);
}

async function expectNothingBehind(side: HTMLElement) {
  await expect(side.tagName).toBe('SPAN');
  await expect(side).toHaveAttribute('aria-hidden', 'true');
  await expect(side.matches('[href], [tabindex], [role], [aria-label]')).toBe(false);
  const look = getComputedStyle(side);
  await expect(look.color).toBe(tokenValue('color', '--ds-color-fg-disabled'));
  await expect(look.backgroundColor).toBe(tokenValue('color', '--ds-color-bg-disabled'));
  await expect(look.cursor).toBe('not-allowed');
}

const meta = {
  title: 'Components/Pager',
  component: Pager,
  args: {
    label: 'Rounds',
    title: 'Group matchday 2',
    detail: '8 matches, 14 to 18 June',
    previous: { label: 'Group matchday 1', href: '#matchday-1' },
    next: { label: 'Group matchday 3', href: '#matchday-3' },
  },
  parameters: { layout: 'padded' },
  decorators: [inColumn],
  beforeEach: () => {
    go.mockClear();
  },
} satisfies Meta<typeof Pager>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Links: Story = {
  play: async ({ canvas, userEvent }) => {
    const pager = canvas.getByRole('navigation', { name: 'Rounds' });
    const [before, after] = canvas.getAllByRole('link');
    if (!before || !after) throw new Error('A link is missing');
    await expect(sidesOf(pager)).toEqual([before, after]);
    await expect(before).toHaveAccessibleName('Group matchday 1');
    await expect(before).toHaveAttribute('href', '#matchday-1');
    await expect(before).toHaveAttribute('rel', 'prev');
    await expect(after).toHaveAccessibleName('Group matchday 3');
    await expect(after).toHaveAttribute('href', '#matchday-3');
    await expect(after).toHaveAttribute('rel', 'next');
    await expect(before.querySelector('.lucide-chevron-left')).not.toBeNull();
    await expect(after.querySelector('.lucide-chevron-right')).not.toBeNull();
    await expect(getComputedStyle(before).borderTopColor).toBe(
      tokenValue('color', '--ds-color-border-field')
    );

    const title = canvas.getByText('Group matchday 2');
    const detail = canvas.getByText('8 matches, 14 to 18 June');
    await expect(getComputedStyle(title).fontSize).toBe(
      tokenValue('font-size', '--ds-font-size-lg')
    );
    await expect(getComputedStyle(title).fontWeight).toBe('700');
    await expect(getComputedStyle(detail).fontSize).toBe(
      tokenValue('font-size', '--ds-font-size-sm')
    );
    await expect(getComputedStyle(detail).color).toBe(tokenValue('color', '--ds-color-fg-muted'));
    await expect(getComputedStyle(title).textAlign).toBe('center');
    await expect(box(detail).top).toBeGreaterThanOrEqual(box(title).bottom);
    await expect(box(before).top + box(before).height / 2).toBeCloseTo(
      (box(title).top + box(detail).bottom) / 2,
      0
    );
    await expectInPlace(pager);

    await userEvent.tab();
    await expect(before).toHaveFocus();
    await userEvent.tab();
    await expect(after).toHaveFocus();
  },
};

export const RouterLinks: Story = {
  args: {
    className: 'story-pager',
    previous: {
      label: 'Group matchday 1',
      render: <RouterLink href="/matches/1" className="router" rel="prev" />,
    },
    next: {
      label: 'Group matchday 3',
      render: <RouterLink href="/matches/3" rel="next" />,
    },
  },
  play: async ({ canvas, userEvent }) => {
    const pager = canvas.getByRole('navigation', { name: 'Rounds' });
    const before = canvas.getByRole('link', { name: 'Group matchday 1' });
    const after = canvas.getByRole('link', { name: 'Group matchday 3' });
    await expect(pager).toHaveClass('ds-pager', 'story-pager');
    await expect(before).toHaveClass('router', 'ds-button', 'ds-pager__side');
    await expect(before).toHaveAttribute('data-router', 'demo');
    await expect(before).toHaveAttribute('rel', 'prev');
    await expect(after).toHaveAttribute('rel', 'next');
    await expectInPlace(pager);
    await userEvent.click(after);
    await expect(go).toHaveBeenCalledTimes(1);
    await expect(go).toHaveBeenLastCalledWith('/matches/3');
    before.focus();
    await userEvent.keyboard('{Enter}');
    await expect(go).toHaveBeenLastCalledWith('/matches/1');
  },
};

const weeks = ['1 to 7 June', '8 to 14 June', '15 to 21 June'];

function Weeks() {
  const [shown, show] = useState(0);
  const side = (index: number): PagerSide | undefined => {
    const label = weeks[index];
    return label === undefined
      ? undefined
      : { label, render: <button type="button" onClick={() => show(index)} /> };
  };
  return (
    <Pager
      label="Weeks"
      title={<span aria-live="polite">{weeks[shown]}</span>}
      previous={side(shown - 1)}
      next={side(shown + 1)}
    />
  );
}

export const Buttons: Story = {
  render: () => <Weeks />,
  play: async ({ canvas, userEvent }) => {
    const pager = canvas.getByRole('navigation', { name: 'Weeks' });
    await expect(pager.querySelector('.ds-pager__detail')).toBeNull();
    await expect(canvas.getAllByRole('button')).toHaveLength(1);
    await expectNothingBehind(sidesOf(pager)[0]);
    await userEvent.click(canvas.getByRole('button', { name: '8 to 14 June' }));
    await expect(canvas.getByText('8 to 14 June')).toBeVisible();
    await expect(canvas.getAllByRole('button')).toHaveLength(2);
    const next = canvas.getByRole('button', { name: '15 to 21 June' });
    await expect(next).toHaveAttribute('type', 'button');
    await expect(next).not.toHaveAttribute('rel');
    const place = box(next);
    next.focus();
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByText('15 to 21 June')).toBeVisible();
    await expect(canvas.queryByRole('button', { name: '15 to 21 June' })).toBeNull();
    await expect(canvas.getByRole('button', { name: '8 to 14 June' })).toBeVisible();
    const [, after] = sidesOf(pager);
    await expectNothingBehind(after);
    await expect(box(after).left).toBeCloseTo(place.left, 0);
    await expect(box(after).top).toBeCloseTo(place.top, 0);
    await expectInPlace(pager);
  },
};

export const TheFirstAndTheLast: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--ds-space-6)' }}>
      <Pager
        {...args}
        label="From the first"
        title="Group matchday 1"
        detail="12 matches, 9 to 13 June"
        previous={undefined}
        next={{ label: 'Group matchday 2', href: '#matchday-2' }}
      />
      <Pager
        {...args}
        label="From the last"
        title="Final"
        detail="1 match, 9 July"
        previous={{ label: 'Semi-finals', href: '#semi-finals' }}
        next={undefined}
      />
      <Pager
        {...args}
        label="The only one"
        title="Copa del Rey final"
        detail={undefined}
        previous={undefined}
        next={undefined}
      />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const first = canvas.getByRole('navigation', { name: 'From the first' });
    const last = canvas.getByRole('navigation', { name: 'From the last' });
    const only = canvas.getByRole('navigation', { name: 'The only one' });
    const links = canvas.getAllByRole('link');
    await expect(links.map((link) => link.getAttribute('aria-label'))).toEqual([
      'Group matchday 2',
      'Semi-finals',
    ]);
    await expectNothingBehind(sidesOf(first)[0]);
    await expectNothingBehind(sidesOf(last)[1]);
    for (const side of sidesOf(only)) await expectNothingBehind(side);
    for (const pager of [first, last, only]) await expectInPlace(pager);
    const middle = (pager: HTMLElement) => {
      const range = document.createRange();
      range.selectNodeContents(one(pager, '.ds-pager__title'));
      const words = range.getBoundingClientRect();
      return words.left + words.width / 2;
    };
    for (const pager of [first, last, only]) {
      await expect(middle(pager)).toBeCloseTo(box(pager).left + box(pager).width / 2, 0);
    }
    await userEvent.click(sidesOf(first)[0]);
    await expect(document.activeElement).toBe(document.body);
    await userEvent.tab();
    await expect(links[0]).toHaveFocus();
    await userEvent.tab();
    await expect(links[1]).toHaveFocus();
  },
};

export const WithAHeading: Story = {
  args: {
    label: 'Matchdays',
    title: <h2>Matchday 12</h2>,
    detail: '10 matches, 31 October to 2 November',
    previous: { label: 'Matchday 11', href: '#matchday-11' },
    next: { label: 'Matchday 13', href: '#matchday-13' },
  },
  play: async ({ canvas }) => {
    const heading = canvas.getByRole('heading', { level: 2, name: 'Matchday 12' });
    const title = one(canvas.getByRole('navigation', { name: 'Matchdays' }), '.ds-pager__title');
    await expect(getComputedStyle(heading).marginBlockStart).toBe('0px');
    await expect(getComputedStyle(heading).fontSize).toBe(
      tokenValue('font-size', '--ds-font-size-lg')
    );
    await expect(getComputedStyle(heading).fontWeight).toBe('700');
    await expect(box(heading).height).toBeCloseTo(box(title).height, 0);
  },
};

export const LongTitleOnASmallPhone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <div lang="es" style={smallPhone}>
        <Story />
      </div>
    ),
  ],
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--ds-space-6)' }}>
      <Pager
        {...args}
        label="Rondas"
        title="Dieciseisavos de final"
        detail="16 partidos, del 28 de junio al 3 de julio"
        previous={{ label: 'Jornada 3', href: '#jornada-3' }}
        next={{ label: 'Octavos de final', href: '#octavos' }}
      />
      <Pager
        {...args}
        label="Jornadas"
        title="Desempatesextraordinariosdelafasefinal"
        detail="Un partido"
        previous={{ label: 'Jornada 38', href: '#jornada-38' }}
        next={undefined}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    await document.fonts.ready;
    for (const pager of canvas.getAllByRole('navigation')) {
      await expect(box(pager).width).toBeCloseTo(288, 0);
      await expectInPlace(pager);
      const text = one(pager, '.ds-pager__text');
      await expect(text.scrollWidth).toBeLessThanOrEqual(text.clientWidth);
    }
    const word = canvas.getByText('Desempatesextraordinariosdelafasefinal');
    await expect(box(word).height).toBeGreaterThan(40);
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  },
};

export const ServerMarkup: Story = {
  play: async ({ args }) => {
    const html = renderToString(<Pager {...args} next={undefined} />);
    await expect(html).toMatch(/^<nav aria-label="Rounds" class="ds-pager">/);
    await expect(html).toContain('href="#matchday-1"');
    await expect(html).toContain('aria-label="Group matchday 1"');
    await expect(html).toContain('<div class="ds-pager__title">Group matchday 2</div>');
    await expect(html).toContain('<p class="ds-pager__detail">8 matches, 14 to 18 June</p>');
    await expect(html).toContain('data-disabled="" aria-hidden="true"');
    await expect(html).not.toContain('style=');
    const routed = renderToString(
      <Pager
        {...args}
        next={{ label: 'Group matchday 3', render: <RouterLink href="/matches/3" /> }}
      />
    );
    await expect(routed).toContain('href="/matches/3"');
    await expect(routed).toContain('data-router="demo"');
  },
};
