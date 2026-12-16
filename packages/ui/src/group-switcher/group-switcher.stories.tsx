import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentPropsWithRef } from 'react';
import { renderToString } from 'react-dom/server';
import { expect, fn, screen, waitFor, within } from 'storybook/test';
import { TopBar } from '../app-shell/app-shell.tsx';
import { LinkButton } from '../button/button.tsx';
import type { PageLink } from '../places/places.ts';
import { GroupSwitcher, type GroupSwitcherProps } from './group-switcher.tsx';

const go = fn();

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

function routerLink(link: PageLink) {
  return <RouterLink href={link.href} />;
}

function Bar(props: GroupSwitcherProps) {
  return (
    <TopBar
      start={
        <>
          <LinkButton href="#home" variant="ghost" tone="neutral">
            Mus
          </LinkButton>
          <GroupSwitcher {...props} />
        </>
      }
    />
  );
}

const meta = {
  title: 'Components/GroupSwitcher',
  component: GroupSwitcher,
  render: (args) => <Bar {...args} />,
  args: {
    label: 'Switch group',
    title: 'Your groups',
    closeLabel: 'Close',
    current: '/groups/thursday',
    groups: [
      {
        href: '/groups/thursday',
        label: 'The Thursday crew',
        detail: '8 players · 1 guest',
        status: { label: 'Live', tone: 'info' },
      },
      { href: '/groups/office', label: 'Office league', detail: '12 players' },
      { href: '/groups/family', label: 'Family table', detail: '4 players' },
    ],
    actions: [
      { href: '/groups/join', label: 'Join with a code', icon: 'log-in' },
      { href: '/groups/new', label: 'Create a group', icon: 'plus' },
    ],
    renderLink: routerLink,
  },
  globals: { viewport: { value: 'phone', isRotated: false } },
  parameters: {
    layout: 'fullscreen',
    docs: { story: { inline: false, iframeHeight: 640 } },
  },
  beforeEach: () => {
    go.mockClear();
  },
} satisfies Meta<typeof GroupSwitcher>;

export default meta;

type Story = StoryObj<typeof meta>;

async function opened() {
  const sheet = await screen.findByRole('dialog', { name: 'Your groups' });
  await waitFor(() => expect(sheet).not.toHaveAttribute('data-starting-style'));
  await waitFor(() => expect(document.getAnimations()).toHaveLength(0));
  return sheet;
}

async function closed() {
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
}

const computer = { viewport: { value: 'computer', isRotated: false } };

async function menuOpened() {
  const menu = await screen.findByRole('menu', { name: 'Your groups' });
  await waitFor(() => expect(menu).not.toHaveAttribute('data-starting-style'));
  await waitFor(() => expect(document.getAnimations()).toHaveLength(0));
  return menu;
}

async function menuClosed() {
  await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
}

export const OnAPhone: Story = {
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Switch group: The Thursday crew' });
    await expect(trigger).toHaveTextContent('The Thursday crew');
    await expect(trigger.getBoundingClientRect().height).toBeGreaterThanOrEqual(40);
    await userEvent.click(trigger);
    const sheet = await opened();
    const rows = within(sheet).getAllByRole('link', { name: /players/ });
    await expect(rows).toHaveLength(3);
    const [thursday, office] = rows;
    if (!thursday || !office) throw new Error('The sheet lost its rows');
    await expect(thursday).toHaveAttribute('aria-current', 'true');
    await expect(thursday).toHaveAccessibleName('The Thursday crew 8 players · 1 guest Live');
    await expect(thursday.querySelector('.ds-group-switcher__check')).not.toBeNull();
    await expect(office).not.toHaveAttribute('aria-current');
    await expect(office.querySelector('.ds-group-switcher__check')).toBeNull();
    await expect(office.querySelector('.ds-group-switcher__tile')).toHaveAttribute(
      'data-initials',
      'OL'
    );
    const box = thursday.getBoundingClientRect();
    const inside = sheet.getBoundingClientRect().left + sheet.clientLeft;
    await expect(box.left).toBeCloseTo(inside, 0);
    await expect(box.width).toBeCloseTo(sheet.clientWidth, 0);
    await expect(box.height).toBeGreaterThanOrEqual(48);
    await expect(within(sheet).getByRole('link', { name: 'Join with a code' })).toHaveAttribute(
      'href',
      '/groups/join'
    );
    await userEvent.keyboard('{Escape}');
    await closed();
    await expect(trigger).toHaveFocus();
  },
};

export const ChooseAGroup: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Switch group: The Thursday crew' }));
    const sheet = await opened();
    const office = within(sheet).getByRole('link', { name: /Office league/ });
    await expect(office).toHaveAttribute('data-router', 'demo');
    await userEvent.click(office);
    await expect(go).toHaveBeenCalledWith('/groups/office');
    await closed();
  },
};

export const AnActionClosesTheSheet: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Switch group: The Thursday crew' }));
    const sheet = await opened();
    await userEvent.click(within(sheet).getByRole('link', { name: 'Create a group' }));
    await expect(go).toHaveBeenCalledWith('/groups/new');
    await closed();
  },
};

export const ALongNameIsCut: Story = {
  args: {
    current: '/groups/long',
    groups: [
      {
        href: '/groups/long',
        label: 'The friends of the bar on the corner of the square',
        detail: '6 players',
      },
    ],
  },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', {
      name: 'Switch group: The friends of the bar on the corner of the square',
    });
    await expect(trigger.getBoundingClientRect().width).toBeLessThanOrEqual(256);
    const name = trigger.querySelector<HTMLElement>('.ds-group-switcher__name');
    if (!name) throw new Error('The trigger has no name');
    await expect(name.scrollWidth).toBeGreaterThan(name.clientWidth);
  },
};

export const NoGroupIsCurrent: Story = {
  args: { current: '/groups/gone', actions: undefined, renderLink: undefined },
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Switch group: Your groups' });
    await userEvent.click(trigger);
    const sheet = await opened();
    for (const row of within(sheet).getAllByRole('link')) {
      await expect(row).not.toHaveAttribute('aria-current');
      await expect(row).not.toHaveAttribute('data-router');
    }
    await expect(sheet.querySelector('.ds-sheet__foot')).toBeNull();
  },
};

export const OnAComputer: Story = {
  globals: computer,
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Switch group: The Thursday crew' });
    await expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(trigger);
    const menu = await menuOpened();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(screen.queryByRole('dialog')).toBeNull();
    await expect(within(menu).getByText('Your groups')).toBeVisible();
    const rows = within(menu).getAllByRole('menuitem', { name: /players/ });
    await expect(rows).toHaveLength(3);
    const [thursday, office] = rows;
    if (!thursday || !office) throw new Error('The menu lost its rows');
    await expect(thursday).toHaveAttribute('aria-current', 'true');
    await expect(thursday).toHaveAttribute('href', '/groups/thursday');
    await expect(thursday).toHaveAccessibleName('The Thursday crew 8 players · 1 guest Live');
    await expect(thursday.querySelector('.ds-group-switcher__check')).not.toBeNull();
    await expect(office).not.toHaveAttribute('aria-current');
    await expect(office.querySelector('.ds-group-switcher__check')).toBeNull();
    await expect(within(menu).getAllByRole('separator')).toHaveLength(1);
    await expect(within(menu).getByRole('menuitem', { name: 'Join with a code' })).toHaveAttribute(
      'href',
      '/groups/join'
    );
    const box = menu.getBoundingClientRect();
    const start = trigger.getBoundingClientRect();
    await expect(Math.abs(box.left - start.left)).toBeLessThanOrEqual(1);
    await expect(box.top).toBeGreaterThan(start.bottom);
    await expect(box.width).toBeCloseTo(320, 0);
    await userEvent.keyboard('{Escape}');
    await menuClosed();
    await expect(trigger).toHaveFocus();
  },
};

export const WithTheKeyboardOnAComputer: Story = {
  globals: computer,
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Switch group: The Thursday crew' });
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    const menu = await menuOpened();
    await waitFor(() =>
      expect(within(menu).getByRole('menuitem', { name: /The Thursday crew/ })).toHaveFocus()
    );
    await userEvent.keyboard('{ArrowDown}');
    await expect(within(menu).getByRole('menuitem', { name: /Office league/ })).toHaveFocus();
    await userEvent.keyboard('f');
    await waitFor(() =>
      expect(within(menu).getByRole('menuitem', { name: /Family table/ })).toHaveFocus()
    );
    await userEvent.keyboard('{Enter}');
    await expect(go).toHaveBeenCalledWith('/groups/family');
    await expect(go).toHaveBeenCalledTimes(1);
    await menuClosed();
  },
};

export const AnActionOnAComputer: Story = {
  globals: computer,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Switch group: The Thursday crew' }));
    const menu = await menuOpened();
    const join = within(menu).getByRole('menuitem', { name: 'Join with a code' });
    await expect(join).toHaveAttribute('data-router', 'demo');
    await userEvent.click(join);
    await expect(go).toHaveBeenCalledWith('/groups/join');
    await menuClosed();
  },
};

export const NoGroupIsCurrentOnAComputer: Story = {
  globals: computer,
  args: { current: '/groups/gone', actions: undefined, renderLink: undefined },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Switch group: Your groups' }));
    const menu = await menuOpened();
    const items = within(menu).getAllByRole('menuitem');
    await expect(items).toHaveLength(3);
    for (const item of items) {
      await expect(item).not.toHaveAttribute('aria-current');
      await expect(item).not.toHaveAttribute('data-router');
    }
    await expect(within(menu).queryByRole('separator')).toBeNull();
  },
};

export const APlainGroupOnAComputer: Story = {
  globals: computer,
  args: {
    groups: [
      ...meta.args.groups,
      { href: '/groups/summer', label: 'Summer cup', status: { label: 'Ended' } },
    ],
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Switch group: The Thursday crew' }));
    const menu = await menuOpened();
    const summer = within(menu).getByRole('menuitem', { name: 'Summer cup Ended' });
    await expect(summer.querySelector('.ds-group-switcher__detail')).toBeNull();
    await expect(within(summer).getByText('Ended')).toHaveAttribute('data-tone', 'neutral');
  },
};

export const ServerMarkup: Story = {
  play: async ({ args }) => {
    const html = renderToString(<GroupSwitcher {...args} />);
    await expect(html).toContain('aria-label="Switch group: The Thursday crew"');
    await expect(html).toContain('The Thursday crew');
    await expect(html).not.toContain('Office league');
    await expect(html).not.toContain('role="menu"');
    await expect(html).not.toContain('role="dialog"');
  },
};
