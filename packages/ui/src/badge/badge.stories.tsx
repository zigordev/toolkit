import type { Meta, StoryObj } from '@storybook/react-vite';
import { renderToString } from 'react-dom/server';
import { expect, screen, waitFor, within } from 'storybook/test';
import { AppNav } from '../app-shell/app-nav.tsx';
import { AppShell, TopBar } from '../app-shell/app-shell.tsx';
import { Button } from '../button/button.tsx';
import { Icon } from '../icon/icon.tsx';
import { NavDrawer } from '../nav-drawer/nav-drawer.tsx';
import type { Place, PlaceGroup } from '../places/places.ts';
import { SideNav } from '../side-nav/side-nav.tsx';
import { Badge } from './badge.tsx';

const places: Place[] = [
  { href: '/', label: 'Home', icon: 'house', badge: { label: 'something new' } },
  {
    href: '/notes',
    label: 'Notes',
    icon: 'notebook-pen',
    badge: { count: 3, label: '3 shared with you' },
  },
  { href: '/account', label: 'Account', icon: 'circle-user', badge: { count: 0, label: 'none' } },
];

const groups: PlaceGroup[] = [
  { label: 'Write', places },
  {
    label: 'You',
    places: [
      {
        href: '/settings',
        label: 'Settings of the whole notebook and of every person in it',
        icon: 'settings',
        badge: { count: 120, label: '120 changes to review' },
      },
    ],
  },
];

function box(element: Element): DOMRect {
  return element.getBoundingClientRect();
}

function one(root: Element, selector: string): HTMLElement {
  const element = root.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`Nothing matches ${selector}`);
  return element;
}

function tokenValue(property: string, token: string): string {
  const probe = document.createElement('span');
  probe.style.setProperty(property, `var(${token})`);
  document.body.append(probe);
  const value = getComputedStyle(probe).getPropertyValue(property);
  probe.remove();
  return value;
}

function luminance(colour: string): number {
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('The canvas has no context');
  context.fillStyle = colour;
  context.fillRect(0, 0, 1, 1);
  const [red = 0, green = 0, blue = 0] = context.getImageData(0, 0, 1, 1).data;
  const linear = (channel: number) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(red) + 0.7152 * linear(green) + 0.0722 * linear(blue);
}

function contrast(first: string, second: string): number {
  const [lighter, darker] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return ((lighter ?? 0) + 0.05) / ((darker ?? 0) + 0.05);
}

function fill(element: Element): string {
  return getComputedStyle(element).backgroundColor;
}

async function expectBadgeLook(badge: HTMLElement) {
  await expect(badge).toHaveAttribute('aria-hidden', 'true');
  await expect(fill(badge)).toBe(tokenValue('background-color', '--ds-color-danger-text'));
  await expect(getComputedStyle(badge).color).toBe(tokenValue('color', '--ds-color-bg-page'));
  await expect(contrast(getComputedStyle(badge).color, fill(badge))).toBeGreaterThanOrEqual(4.5);
  await expect(getComputedStyle(badge).borderTopLeftRadius).toBe('9999px');
}

async function expectStandsOut(badge: HTMLElement, ...surfaces: Element[]) {
  for (const surface of surfaces) {
    await expect(contrast(fill(badge), fill(surface))).toBeGreaterThanOrEqual(3);
  }
}

async function expectOnTheIcon(link: HTMLElement) {
  const icon = one(link, '.ds-icon');
  const middle = box(icon).left + box(icon).width / 2;
  const count = link.querySelector<HTMLElement>('.ds-badge[data-kind="count"]');
  if (count) {
    await expect(box(count).top).toBeCloseTo(box(icon).top - 4, 0);
    await expect(box(count).left).toBeCloseTo(middle, 0);
    await expect(box(count).height).toBeCloseTo(20, 0);
  }
  const dot = link.querySelector<HTMLElement>('.ds-badge[data-kind="dot"]');
  if (dot) {
    await expect(box(dot).top).toBeCloseTo(box(icon).top, 0);
    await expect(box(dot).left).toBeCloseTo(middle + 8, 0);
    await expect(box(dot).width).toBeCloseTo(8, 0);
    await expect(box(dot).height).toBeCloseTo(8, 0);
  }
}

async function expectAtTheRowEnd(link: HTMLElement) {
  const badge = one(link, '.ds-badge');
  const label = one(link, '[class$="__label"]');
  await expect(box(badge).right).toBeCloseTo(box(link).right - 12, 0);
  await expect(box(badge).top + box(badge).height / 2).toBeCloseTo(
    box(link).top + box(link).height / 2,
    0
  );
  await expect(box(label).right).toBeLessThanOrEqual(box(badge).left - 12 + 0.5);
}

const meta = {
  title: 'Components/Badge',
  component: Badge,
  args: { count: 3 },
} satisfies Meta<typeof Badge>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Count: Story = {
  play: async ({ canvasElement }) => {
    const badge = one(canvasElement, '.ds-badge');
    await expect(badge).toHaveAttribute('data-kind', 'count');
    await expect(badge).toHaveTextContent(/^3$/);
    await expect(box(badge).height).toBeCloseTo(20, 0);
    await expect(box(badge).width).toBeCloseTo(20, 0);
    await expect(getComputedStyle(badge).fontVariantNumeric).toBe('tabular-nums');
    await expectBadgeLook(badge);
  },
};

export const Dot: Story = {
  args: { count: undefined, className: 'story-dot' },
  play: async ({ canvasElement }) => {
    const dot = one(canvasElement, '.ds-badge');
    await expect(dot).toHaveClass('story-dot');
    await expect(dot).toHaveAttribute('data-kind', 'dot');
    await expect(dot).toBeEmptyDOMElement();
    await expect(box(dot).width).toBeCloseTo(8, 0);
    await expect(box(dot).height).toBeCloseTo(8, 0);
    await expectBadgeLook(dot);
    await expectStandsOut(dot, document.body);
  },
};

export const Capped: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--ds-space-2)' }}>
      <Badge count={99} />
      <Badge count={120} />
      <Badge count={12} max={9} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const badges = [...canvasElement.querySelectorAll<HTMLElement>('.ds-badge')];
    await expect(badges.map((badge) => badge.textContent)).toEqual(['99', '99+', '9+']);
    const [two, three] = badges;
    if (!two || !three) throw new Error('A badge is missing');
    await expect(box(three).width).toBeGreaterThan(box(two).width);
    await expect(box(three).height).toBeCloseTo(box(two).height, 0);
  },
};

export const Nothing: Story = {
  render: () => (
    <p>
      <Badge count={0} />
      <Badge count={-2} />
      <Badge count={Number.NaN} />
      No news.
    </p>
  ),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('.ds-badge')).toBeNull();
  },
};

export const OnIconButtons: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--ds-space-4)' }}>
      <Button iconOnly aria-label="Account, 2 requests to join" variant="ghost" tone="neutral">
        <Icon name="circle-user" />
        <Badge count={2} />
      </Button>
      <Button iconOnly aria-label="Search, new results" variant="outline" tone="neutral">
        <Icon name="search" />
        <Badge />
      </Button>
    </div>
  ),
  play: async ({ canvas }) => {
    const account = canvas.getByRole('button', { name: 'Account, 2 requests to join' });
    const icon = one(account, '.ds-icon');
    const count = one(account, '.ds-badge');
    await expect(count).toHaveTextContent('2');
    await expect(box(count).left).toBeCloseTo(box(icon).left + box(icon).width / 2, 0);
    await expect(box(count).top).toBeCloseTo(box(icon).top - 8, 0);
    await expect(box(count).top).toBeGreaterThanOrEqual(box(account).top);
    await expect(box(count).right).toBeLessThanOrEqual(box(account).right + 0.5);
    await expectBadgeLook(count);

    const search = canvas.getByRole('button', { name: 'Search, new results' });
    const glass = one(search, '.ds-icon');
    const dot = one(search, '.ds-badge');
    await expect(box(dot).top).toBeCloseTo(box(glass).top - 4, 0);
    await expect(box(dot).left).toBeCloseTo(box(glass).right - 4, 0);
    await expect(box(dot).width).toBeCloseTo(8, 0);
    await expectStandsOut(dot, document.body);
  },
};

function Shell({ pathname }: { readonly pathname: string }) {
  return (
    <AppShell
      skipLinkLabel="Skip to content"
      topBar={<TopBar start={<strong>Notebook</strong>} />}
      nav={<AppNav label="Main" places={places} pathname={pathname} />}
    >
      <p style={{ padding: 'var(--ds-space-4)' }}>Plan the launch on 2026-12-04.</p>
    </AppShell>
  );
}

async function expectDescribed(link: HTMLElement, words: string) {
  await expect(link).toHaveAccessibleDescription(words);
  const description = one(link, '[hidden]');
  await expect(description).toHaveAttribute('id', link.getAttribute('aria-describedby'));
  await expect(getComputedStyle(description).display).toBe('none');
}

async function expectPlaces(nav: HTMLElement) {
  const notes = within(nav).getByRole('link', { name: 'Notes' });
  const home = within(nav).getByRole('link', { name: 'Home' });
  const account = within(nav).getByRole('link', { name: 'Account' });
  await expectDescribed(notes, '3 shared with you');
  await expectDescribed(home, 'something new');
  await expect(account).not.toHaveAttribute('aria-describedby');
  await expect(account.querySelector('.ds-badge, [hidden]')).toBeNull();
  await expect(one(notes, '.ds-badge')).toHaveTextContent(/^3$/);
  await expect(one(home, '.ds-badge')).toHaveAttribute('data-kind', 'dot');
  await expectOnTheIcon(notes);
  await expectOnTheIcon(home);
  return { notes, home };
}

export const OnTheBottomBar: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  parameters: { layout: 'fullscreen' },
  render: () => <Shell pathname="/notes" />,
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation', { name: 'Main' });
    const { notes, home } = await expectPlaces(nav);
    await expect(notes).toHaveAttribute('aria-current', 'page');
    const count = one(notes, '.ds-badge');
    await expect(box(count).top).toBeGreaterThanOrEqual(box(nav).top);
    await expectBadgeLook(count);
    await expectStandsOut(count, nav, one(notes, '.ds-app-nav__indicator'));
    await expectStandsOut(one(home, '.ds-badge'), nav);
  },
};

export const OnTheRail: Story = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
  parameters: { layout: 'fullscreen' },
  render: () => <Shell pathname="/" />,
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation', { name: 'Main' });
    const { home } = await expectPlaces(nav);
    await expect(home).toHaveAttribute('aria-current', 'page');
    await expectStandsOut(one(home, '.ds-badge'), nav, one(home, '.ds-app-nav__indicator'));
    for (const badge of nav.querySelectorAll('.ds-badge')) {
      await expect(box(badge).right).toBeLessThanOrEqual(box(nav).right);
    }
  },
};

function Console({ pathname }: { readonly pathname: string }) {
  return (
    <AppShell
      skipLinkLabel="Skip to content"
      topBar={
        <TopBar
          start={
            <NavDrawer
              label="Main"
              title="Notebook"
              menuLabel="Menu"
              closeLabel="Close"
              groups={groups}
              pathname={pathname}
            />
          }
        />
      }
      nav={
        <SideNav
          label="Main"
          toggleLabel="Sidebar"
          groups={groups}
          pathname={pathname}
          defaultOpen={undefined}
        />
      }
    >
      <p style={{ padding: 'var(--ds-space-4)' }}>Plan the launch on 2026-12-04.</p>
    </AppShell>
  );
}

async function expectGroups(nav: HTMLElement) {
  const notes = within(nav).getByRole('link', { name: 'Notes' });
  const home = within(nav).getByRole('link', { name: 'Home' });
  const settings = within(nav).getByRole('link', {
    name: 'Settings of the whole notebook and of every person in it',
  });
  await expectDescribed(notes, '3 shared with you');
  await expectDescribed(home, 'something new');
  await expectDescribed(settings, '120 changes to review');
  await expect(one(settings, '.ds-badge')).toHaveTextContent('99+');
  await expect(within(nav).getByRole('link', { name: 'Account' })).not.toHaveAttribute(
    'aria-describedby'
  );
  return { notes, home, settings };
}

export const InTheSidebar: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  parameters: { layout: 'fullscreen' },
  render: () => <Console pathname="/notes" />,
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation', { name: 'Main' });
    await expect(box(nav).width).toBeCloseTo(256, 0);
    const { notes, home, settings } = await expectGroups(nav);
    await expectAtTheRowEnd(notes);
    await expectAtTheRowEnd(home);
    await expectAtTheRowEnd(settings);
    const label = one(settings, '.ds-nav-groups__label');
    await expect(label.scrollWidth).toBeGreaterThan(label.clientWidth);
    const icon = one(notes, '.ds-icon');
    await expect(box(one(notes, '.ds-nav-groups__label')).left).toBeCloseTo(
      box(icon).right + 12,
      0
    );
    await expectStandsOut(one(notes, '.ds-badge'), notes, nav);
    await expectStandsOut(one(home, '.ds-badge'), nav);
  },
};

export const OnTheSideRail: Story = {
  globals: { viewport: { value: 'tablet', isRotated: false } },
  parameters: { layout: 'fullscreen' },
  render: () => <Console pathname="/notes" />,
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation', { name: 'Main' });
    await expect(box(nav).width).toBeCloseTo(80, 0);
    const { notes, home, settings } = await expectGroups(nav);
    await expectOnTheIcon(notes);
    await expectOnTheIcon(home);
    await expectOnTheIcon(settings);
    await expectStandsOut(one(notes, '.ds-badge'), nav, one(notes, '.ds-nav-groups__indicator'));
  },
};

export const InTheDrawer: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  parameters: { layout: 'fullscreen' },
  render: () => <Console pathname="/notes" />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Menu' }));
    const drawer = await screen.findByRole('dialog', { name: 'Notebook' });
    await waitFor(() => expect(drawer).not.toHaveAttribute('data-starting-style'));
    await waitFor(() => expect(document.getAnimations()).toHaveLength(0));
    const nav = within(drawer).getByRole('navigation', { name: 'Main' });
    const { notes, home, settings } = await expectGroups(nav);
    await expectAtTheRowEnd(notes);
    await expectAtTheRowEnd(home);
    await expectAtTheRowEnd(settings);
    await expectStandsOut(one(home, '.ds-badge'), drawer);
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  },
};

export const ServerMarkup: Story = {
  play: async () => {
    const bar = renderToString(<AppNav label="Main" places={places} pathname="/notes" />);
    await expect(bar).not.toContain('style=');
    await expect(bar).toContain('data-kind="dot"');
    const described = [...bar.matchAll(/aria-describedby="([^"]+)"/g)].map((match) => match[1]);
    await expect(described).toHaveLength(2);
    const [home, notes] = described;
    await expect(bar).toContain(`<span id="${home}" hidden="">something new</span>`);
    await expect(bar).toContain(`<span id="${notes}" hidden="">3 shared with you</span>`);
    const side = renderToString(
      <SideNav label="Main" toggleLabel="Sidebar" groups={groups} pathname="/notes" />
    );
    await expect(side).not.toContain('style=');
    await expect(side).toContain('>99+</span>');
    await expect(side).toContain('hidden="">120 changes to review</span>');
  },
};
