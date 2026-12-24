import type { Meta, StoryObj } from '@storybook/react-vite';
import { renderToString } from 'react-dom/server';
import { expect, userEvent } from 'storybook/test';
import { AppNav } from '../app-shell/app-nav.tsx';
import { AppShell } from '../app-shell/app-shell.tsx';
import { Button } from '../button/button.tsx';
import { IconTile } from '../icon-tile/icon-tile.tsx';
import { Pill } from '../pill/pill.tsx';
import type { Place } from '../places/places.ts';
import { EntryItem, EntryList } from './entry-list.tsx';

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
  if (!element) throw new Error(`The list has no entry ${index}`);
  return element;
}

function entries(canvasElement: HTMLElement): HTMLElement[] {
  return [
    ...one(canvasElement, '.ds-entry-list').querySelectorAll<HTMLElement>(':scope > .ds-entry'),
  ];
}

async function expectNoSidewaysScroll() {
  await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
}

async function expectRows(list: HTMLElement[]) {
  await expect(getComputedStyle(at(list, 0)).borderBlockStartWidth).toBe('0px');
  await expect(getComputedStyle(at(list, 0)).paddingBlockStart).toBe('0px');
  await expect(getComputedStyle(at(list, list.length - 1)).paddingBlockEnd).toBe('0px');
  for (const item of list.slice(1)) {
    const style = getComputedStyle(item);
    await expect(px(style.borderBlockStartWidth)).toBeGreaterThan(0);
    await expect(style.borderBlockStartColor).toBe(tokenValue('color', '--ds-color-border-subtle'));
    await expect(px(style.paddingBlockStart)).toBeCloseTo(length('--ds-space-5'), 1);
  }
  for (const item of list) {
    const lead = box(one(item, '.ds-entry__lead'));
    const text = box(one(item, '.ds-entry__text'));
    await expect(lead.left).toBeCloseTo(box(item).left, 0);
    await expect(text.left - lead.right).toBeCloseTo(length('--ds-space-4'), 0);
    await expect(text.top).toBeCloseTo(lead.top, 0);
  }
}

const things = (
  <>
    <EntryItem
      lead={<IconTile name="server" />}
      title={<a href="#harbour">The harbour platform</a>}
      end={<Pill tone="success">Live</Pill>}
    >
      <p>One server runs every product, with deploys, backups and alerts written as code.</p>
      <p>OpenTofu · Kafka · PostgreSQL</p>
    </EntryItem>
    <EntryItem
      lead={<IconTile name="palette" />}
      title={<a href="#colours">The design system</a>}
      end={<Pill tone="success">Live</Pill>}
    >
      <p>
        The parts, colours and type that every product shares. Its{' '}
        <a href="#stories">stories are its tests</a>.
      </p>
    </EntryItem>
    <EntryItem lead={<IconTile name="bell" />} title="Notifications" />
  </>
);

const places: Place[] = [
  { href: '#home', label: 'Home', icon: 'house' },
  { href: '#notes', label: 'Notes', icon: 'notebook-pen' },
  { href: '#account', label: 'Account', icon: 'circle-user' },
];

const notes = Array.from({ length: 12 }, (_, index) => `Note ${index + 1}`);

const meta = {
  title: 'Components/EntryList',
  component: EntryList,
  args: { children: things },
  parameters: { layout: 'padded' },
  globals: { viewport: { value: 'phone', isRotated: false } },
} satisfies Meta<typeof EntryList>;

export default meta;

type Story = StoryObj<typeof meta>;

export const OnAPhone: Story = {
  play: async ({ canvas, canvasElement }) => {
    const list = entries(canvasElement);
    await expect(one(canvasElement, '.ds-entry-list').tagName).toBe('UL');
    await expect(list).toHaveLength(3);
    await expect(
      canvas.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)
    ).toEqual(['The harbour platform', 'The design system', 'Notifications']);
    await expectRows(list);

    for (const item of list.slice(0, 2)) {
      const text = box(one(item, '.ds-entry__text'));
      const end = box(one(item, '.ds-entry__end'));
      await expect(end.left).toBeCloseTo(text.left, 0);
      await expect(end.top - text.bottom).toBeCloseTo(length('--ds-space-2'), 0);
    }
    await expect(at(list, 2).querySelector('.ds-entry__content')).toBeNull();
    await expect(at(list, 2).querySelector('.ds-entry__end')).toBeNull();

    const title = getComputedStyle(one(at(list, 0), '.ds-entry__title'));
    await expect(title.fontSize).toBe(tokenValue('font-size', '--ds-font-size-lg'));
    await expect(title.fontWeight).toBe(tokenValue('font-weight', '--ds-font-weight-semibold'));
    await expectNoSidewaysScroll();
  },
};

export const OnAComputer: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  play: async ({ canvasElement }) => {
    const list = entries(canvasElement);
    await expectRows(list);
    for (const item of list.slice(0, 2)) {
      const text = box(one(item, '.ds-entry__text'));
      const end = box(one(item, '.ds-entry__end'));
      await expect(end.right).toBeCloseTo(box(item).right, 0);
      await expect(end.top).toBeCloseTo(text.top, 0);
      await expect(end.left - text.right).toBeGreaterThanOrEqual(length('--ds-space-6') - 1);
      await expect(box(one(item, '.ds-entry__content')).width).toBeLessThanOrEqual(
        length('--ds-size-measure') + 1
      );
    }
    await expectNoSidewaysScroll();
  },
};

export const OpensFromAnywhere: Story = {
  play: async ({ canvas, canvasElement }) => {
    const first = at(entries(canvasElement), 0);
    const second = at(entries(canvasElement), 1);
    const link = canvas.getByRole('link', { name: 'The harbour platform' });
    const row = box(first);
    for (const part of ['.ds-entry__lead', '.ds-entry__content', '.ds-entry__end']) {
      const place = box(one(first, part));
      const hit = document.elementFromPoint(
        place.left + place.width / 2,
        place.top + place.height / 2
      );
      await expect(hit).toBe(link);
    }
    await expect(document.elementFromPoint(row.right - 2, row.top + row.height / 2)).toBe(link);

    const inside = canvas.getByRole('link', { name: 'stories are its tests' });
    const words = inside.getClientRects()[0];
    if (!words) throw new Error('The link inside has no box');
    await expect(
      document.elementFromPoint(words.left + words.width / 2, words.top + words.height / 2)
    ).toBe(inside);
    await expect(second).toContainElement(inside);
  },
};

export const TheRowTakesTheFocus: Story = {
  play: async ({ canvas, canvasElement }) => {
    await userEvent.tab();
    const link = canvas.getByRole('link', { name: 'The harbour platform' });
    await expect(link).toHaveFocus();
    const ring = getComputedStyle(link, '::after');
    await expect(getComputedStyle(link).outlineStyle).toBe('none');
    await expect(ring.outlineStyle).toBe('solid');
    await expect(ring.outlineColor).toBe(tokenValue('color', '--ds-color-focus-ring'));
    await expect(px(ring.width)).toBeCloseTo(box(at(entries(canvasElement), 0)).width, 0);
    await userEvent.tab();
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'stories are its tests' })).toHaveFocus();
  },
};

export const StaysUnderTheBarOfAPhone: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <AppShell
      skipLinkLabel="Skip to content"
      nav={<AppNav label="Main" places={places} pathname="#notes" />}
    >
      <EntryList>
        {notes.map((note) => (
          <EntryItem
            key={note}
            lead={<IconTile name="bell" />}
            title={<a href="#note">{note}</a>}
            end={<Button size="sm">Open {note}</Button>}
          >
            <a href="#author">Who wrote {note}</a>
          </EntryItem>
        ))}
      </EntryList>
    </AppShell>
  ),
  play: async ({ canvas }) => {
    const bar = canvas.getByRole('navigation', { name: 'Main' });
    const parts = [
      canvas.getByRole('button', { name: 'Open Note 9' }),
      canvas.getByRole('link', { name: 'Who wrote Note 9' }),
    ];
    for (const part of parts) {
      const middleOfTheBar = box(bar).top + box(bar).height / 2;
      window.scrollBy(0, box(part).top + box(part).height / 2 - middleOfTheBar);
      const place = box(part);
      const hit = document.elementFromPoint(
        place.left + place.width / 2,
        place.top + place.height / 2
      );
      await expect(place.top + place.height / 2).toBeCloseTo(middleOfTheBar, 0);
      await expect(bar).toContainElement(hit as HTMLElement);
    }
    window.scrollTo(0, 0);
  },
};

export const ServerMarkup: Story = {
  play: async () => {
    await expect(
      renderToString(
        <EntryList>
          <EntryItem title="Notifications" />
        </EntryList>
      )
    ).toBe(
      '<ul class="ds-entry-list"><li class="ds-entry"><div class="ds-entry__main"><div class="ds-entry__text"><h3 class="ds-entry__title">Notifications</h3></div></div></li></ul>'
    );
    await expect(
      renderToString(
        <EntryList className="projects">
          <EntryItem className="project" id="cv" lead="1" title="This CV" end="Live">
            <p>This site.</p>
          </EntryItem>
        </EntryList>
      )
    ).toBe(
      '<ul class="ds-entry-list projects"><li id="cv" class="ds-entry project"><div class="ds-entry__lead">1</div><div class="ds-entry__main"><div class="ds-entry__text"><h3 class="ds-entry__title">This CV</h3><div class="ds-entry__content"><p>This site.</p></div></div><div class="ds-entry__end">Live</div></div></li></ul>'
    );
  },
};
