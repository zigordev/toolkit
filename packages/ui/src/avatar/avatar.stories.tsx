import type { Decorator, Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { expect, screen, waitFor, within } from 'storybook/test';
import { Card } from '../card/card.tsx';
import { List, ListRow } from '../list/list.tsx';
import { Select, type SelectOption } from '../select/select.tsx';
import { Avatar, AvatarGroup } from './avatar.tsx';

const photo = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#2f6f4e"/><circle cx="32" cy="25" r="12" fill="#f2c48a"/><rect x="12" y="41" width="40" height="23" rx="11" fill="#f2c48a"/></svg>'
)}`;

const players: SelectOption[] = ['Ana García', 'Bea', 'Carlos Ruiz'].map((name) => ({
  value: name.toLowerCase(),
  label: name,
  lead: <Avatar name={name} size="sm" />,
}));

const column: CSSProperties = {
  inlineSize: 'var(--ds-size-column-lg)',
  maxInlineSize: '100%',
  padding: 'var(--ds-space-4)',
};

const row: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--ds-space-4)',
};

const inColumn: Decorator = (Story) => (
  <div style={column}>
    <Story />
  </div>
);

function tokenValue(property: string, token: string): string {
  const probe = document.createElement('span');
  probe.style.setProperty(property, `var(${token})`);
  document.body.append(probe);
  const value = getComputedStyle(probe).getPropertyValue(property);
  probe.remove();
  return value;
}

function tokenLength(token: string): number {
  const probe = document.createElement('div');
  probe.style.setProperty('inline-size', `var(${token})`);
  document.body.append(probe);
  const length = probe.getBoundingClientRect().width;
  probe.remove();
  return length;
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
  return Array.from(root.querySelectorAll<HTMLElement>(selector));
}

function centre(rect: DOMRect): { x: number; y: number } {
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

const meta = {
  title: 'Components/Avatar',
  component: Avatar,
  args: { name: 'Ada Lovelace' },
  parameters: { layout: 'padded' },
  decorators: [inColumn],
} satisfies Meta<typeof Avatar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Plain: Story = {
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole('img')).toBeNull();
    const avatar = one(canvasElement, '.ds-avatar');
    await expect(avatar).toHaveAttribute('aria-hidden', 'true');
    await expect(avatar).toHaveAttribute('data-size', 'md');
    await expect(avatar).toHaveAttribute('data-shape', 'round');
    await expect(avatar.querySelector('img')).toBeNull();

    const initials = one(avatar, '.ds-avatar__initials');
    await expect(initials).toHaveAttribute('data-initials', 'AL');
    await expect(getComputedStyle(initials, '::before').content).toBe('"AL"');
    const a = centre(box(initials));
    const b = centre(box(avatar));
    await expect(a.x).toBeCloseTo(b.x, 0);
    await expect(a.y).toBeCloseTo(b.y, 0);

    const look = getComputedStyle(avatar);
    await expect(box(avatar).width).toBeCloseTo(tokenLength('--ds-size-control-sm'), 0);
    await expect(box(avatar).height).toBeCloseTo(tokenLength('--ds-size-control-sm'), 0);
    await expect(look.borderTopLeftRadius).toBe(
      tokenValue('border-top-left-radius', '--ds-radius-full')
    );
    await expect(look.backgroundColor).toBe(tokenValue('color', '--ds-color-accent-soft'));
    await expect(look.color).toBe(tokenValue('color', '--ds-color-accent-text'));
    await expect(look.fontSize).toBe(tokenValue('font-size', '--ds-font-size-xs'));
    await expect(look.fontWeight).toBe(tokenValue('font-weight', '--ds-font-weight-semibold'));
    await expect(look.boxShadow).toBe('none');
  },
};

export const Sizes: Story = {
  render: () => (
    <div style={row}>
      <Avatar name="Ada Lovelace" size="sm" />
      <Avatar name="Ada Lovelace" />
      <Avatar name="Ada Lovelace" size="lg" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [small, middle, large] = all(canvasElement, '.ds-avatar');
    if (!small || !middle || !large) throw new Error('Three avatars expected');
    const sizes: [HTMLElement, string, string][] = [
      [small, '--ds-size-icon-lg', '--ds-font-size-xs'],
      [middle, '--ds-size-control-sm', '--ds-font-size-xs'],
      [large, '--ds-size-control-lg', '--ds-font-size-lg'],
    ];
    for (const [avatar, size, font] of sizes) {
      await expect(box(avatar).width).toBeCloseTo(tokenLength(size), 0);
      await expect(box(avatar).height).toBeCloseTo(tokenLength(size), 0);
      await expect(getComputedStyle(avatar).fontSize).toBe(tokenValue('font-size', font));
      await expect(getComputedStyle(avatar).backgroundColor).toBe(
        tokenValue('color', '--ds-color-accent-soft')
      );
    }
    await expect(box(small).width).toBeLessThan(box(middle).width);
    await expect(box(middle).width).toBeLessThan(box(large).width);
  },
};

export const Square: Story = {
  args: { name: 'Peña El Rondo', shape: 'square' },
  play: async ({ canvasElement }) => {
    const avatar = one(canvasElement, '.ds-avatar');
    await expect(avatar).toHaveAttribute('data-shape', 'square');
    await expect(getComputedStyle(avatar).borderTopLeftRadius).toBe(
      tokenValue('border-top-left-radius', '--ds-radius-md')
    );
    await expect(getComputedStyle(avatar).backgroundColor).toBe(
      tokenValue('color', '--ds-color-accent-soft')
    );
    await expect(one(avatar, '.ds-avatar__initials')).toHaveAttribute('data-initials', 'PR');
  },
};

export const StandingAlone: Story = {
  args: { label: 'Ada Lovelace, the keeper' },
  play: async ({ canvas, canvasElement }) => {
    const avatar = canvas.getByRole('img', { name: 'Ada Lovelace, the keeper' });
    await expect(avatar).toBe(one(canvasElement, '.ds-avatar'));
    await expect(avatar).not.toHaveAttribute('aria-hidden');
  },
};

export const OwnInitials: Story = {
  render: () => (
    <div style={row}>
      <Avatar name="Ana" />
      <Avatar name="  maría   josé  garcía " />
      <Avatar name="Peña El Rondo" initials="ER" shape="square" />
      <Avatar name="Mikel Etxeberria" initials="M" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const shown = all(canvasElement, '.ds-avatar__initials').map((initials) =>
      initials.getAttribute('data-initials')
    );
    await expect(shown).toEqual(['A', 'MG', 'ER', 'M']);
  },
};

export const WithAPhoto: Story = {
  args: { src: photo },
  play: async ({ canvasElement }) => {
    const avatar = one(canvasElement, '.ds-avatar');
    const image = one(avatar, 'img') as HTMLImageElement;
    await waitFor(() => expect(image).not.toHaveAttribute('data-loading'));
    await waitFor(() => expect(avatar.querySelector('.ds-avatar__initials')).toBeNull());
    await expect(image).toHaveAttribute('alt', '');
    await expect(image).toHaveClass('ds-avatar__photo');
    await expect(image.naturalWidth).toBeGreaterThan(0);
    await expect(getComputedStyle(image).visibility).toBe('visible');
    await expect(getComputedStyle(image).objectFit).toBe('cover');
    await expect(box(image).width).toBeCloseTo(box(avatar).width, 0);
    await expect(box(image).height).toBeCloseTo(box(avatar).height, 0);
    await expect(avatar).toHaveAttribute('aria-hidden', 'true');
  },
};

export const APhotoThatFails: Story = {
  args: { src: '/no-such-photo.png' },
  play: async ({ canvasElement }) => {
    const avatar = one(canvasElement, '.ds-avatar');
    const image = one(avatar, 'img');
    await waitFor(() => expect(image).toHaveAttribute('data-error'));
    await expect(getComputedStyle(image).visibility).toBe('hidden');
    const initials = one(avatar, '.ds-avatar__initials');
    await expect(initials).toHaveAttribute('data-initials', 'AL');
    await expect(getComputedStyle(initials, '::before').content).toBe('"AL"');
    await expect(box(avatar).width).toBeCloseTo(tokenLength('--ds-size-control-sm'), 0);
  },
};

export const APair: Story = {
  render: () => (
    <Card title={<h2>Your pair</h2>}>
      <div style={row}>
        <AvatarGroup label="Ana and Ben">
          <Avatar name="Ana" />
          <Avatar name="Ben" />
        </AvatarGroup>
        <AvatarGroup label="Carla and Dani">
          <Avatar name="Carla" size="sm" />
          <Avatar name="Dani" size="sm" />
        </AvatarGroup>
        <AvatarGroup label="Eva, Fermín and Gorka">
          <Avatar name="Eva" size="lg" />
          <Avatar name="Fermín" size="lg" />
          <Avatar name="Gorka" size="lg" />
        </AvatarGroup>
      </div>
    </Card>
  ),
  play: async ({ canvas, canvasElement }) => {
    const pair = canvas.getByRole('img', { name: 'Ana and Ben' });
    await expect(canvas.getByRole('img', { name: 'Carla and Dani' })).toBeVisible();
    await expect(canvas.getByRole('img', { name: 'Eva, Fermín and Gorka' })).toBeVisible();
    await expect(canvas.getAllByRole('img')).toHaveLength(3);
    for (const avatar of all(pair, '.ds-avatar')) {
      await expect(avatar).toHaveAttribute('aria-hidden', 'true');
    }

    const card = one(canvasElement, '.ds-card');
    const ring = getComputedStyle(one(pair, '.ds-avatar')).boxShadow;
    await expect(ring).toContain(getComputedStyle(card).backgroundColor);
    await expect(ring).toContain(`${tokenLength('--ds-border-width-thick')}px`);

    const overlaps: [string, string][] = [
      ['Ana and Ben', '--ds-space-2'],
      ['Carla and Dani', '--ds-space-1'],
      ['Eva, Fermín and Gorka', '--ds-space-3'],
    ];
    for (const [name, space] of overlaps) {
      const avatars = all(canvas.getByRole('img', { name }), '.ds-avatar');
      for (let index = 1; index < avatars.length; index += 1) {
        const before = avatars[index - 1];
        const after = avatars[index];
        if (!before || !after) throw new Error('Avatars missing');
        await expect(box(before).right - box(after).left).toBeCloseTo(tokenLength(space), 0);
        await expect(centre(box(after)).y).toBeCloseTo(centre(box(before)).y, 0);
      }
    }
  },
};

export const OnThePage: Story = {
  render: () => (
    <AvatarGroup label="Ana and Ben" surface="page">
      <Avatar name="Ana" />
      <Avatar name="Ben" />
    </AvatarGroup>
  ),
  play: async ({ canvas }) => {
    const pair = canvas.getByRole('img', { name: 'Ana and Ben' });
    await expect(pair).toHaveAttribute('data-surface', 'page');
    const ring = getComputedStyle(one(pair, '.ds-avatar')).boxShadow;
    await expect(ring).toContain(tokenValue('color', '--ds-color-bg-page'));
    await expect(ring).not.toContain(tokenValue('color', '--ds-color-bg-raised'));
  },
};

export const InARow: Story = {
  render: () => (
    <Card title={<h2>Members</h2>}>
      <List>
        <ListRow lead={<Avatar name="Ana García" />} title="Ana García" detail="The keeper" />
        <ListRow lead={<Avatar name="Bea" src={photo} />} title="Bea" detail="Joined today" />
      </List>
    </Card>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole('img')).toBeNull();
    await expect(canvas.getByText('Ana García')).toBeVisible();
    const leads = all(canvasElement, '.ds-list-row__lead');
    await expect(leads).toHaveLength(2);
    for (const lead of leads) {
      const avatar = one(lead, '.ds-avatar');
      await expect(avatar).toHaveAttribute('aria-hidden', 'true');
      await expect(box(avatar).width).toBeCloseTo(tokenLength('--ds-size-control-sm'), 0);
    }
    const rows = all(canvasElement, '.ds-list-row');
    const first = rows[0];
    if (!first) throw new Error('No row');
    await expect(box(one(first, '.ds-avatar')).right).toBeLessThan(
      box(canvas.getByText('Ana García')).left
    );
  },
};

export const InASelect: Story = {
  render: () => (
    <Select label="Your partner" options={players} defaultValue="ana garcía" name="partner" />
  ),
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('combobox', { name: 'Your partner' });
    await expect(trigger).toHaveTextContent('Ana García');
    const chosen = one(trigger, '.ds-avatar');
    await expect(chosen).toHaveAttribute('aria-hidden', 'true');
    await expect(one(chosen, '.ds-avatar__initials')).toHaveAttribute('data-initials', 'AG');
    await expect(box(chosen).height).toBeLessThan(box(trigger).height);
    await expect(getComputedStyle(chosen).color).toBe(
      tokenValue('color', '--ds-color-accent-text')
    );

    await userEvent.click(trigger);
    const list = await screen.findByRole('listbox');
    const popup = one(document.body, '.ds-select__popup');
    await waitFor(() => expect(popup).not.toHaveAttribute('data-starting-style'));
    await waitFor(() => expect(document.getAnimations()).toHaveLength(0));
    const options = within(list).getAllByRole('option');
    await expect(options).toHaveLength(3);
    for (const option of options) {
      await expect(option.querySelector('.ds-select__lead .ds-avatar')).not.toBeNull();
    }
    await expect(within(list).getByRole('option', { name: 'Carlos Ruiz' })).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
    await waitFor(() => expect(document.getAnimations()).toHaveLength(0));
  },
};

export const ServerMarkup: Story = {
  play: async ({ canvasElement }) => {
    const element = (
      <div>
        <Avatar name="Ada Lovelace" src={photo} />
        <AvatarGroup label="Ana and Ben">
          <Avatar name="Ana" />
          <Avatar name="Ben" />
        </AvatarGroup>
      </div>
    );
    const html = renderToString(element);
    await expect(html).not.toContain('style=');
    await expect(html).toContain('data-initials="AL"');
    await expect(html).toContain('alt=""');
    await expect(html).toContain('role="img" aria-label="Ana and Ben"');

    const host = document.createElement('div');
    host.innerHTML = html;
    for (const hint of all(host, 'link[rel="preload"]')) hint.remove();
    canvasElement.append(host);
    const before = one(host, '.ds-avatar');
    await expect(one(before, 'img')).toHaveAttribute('src', photo);
    await expect(one(before, '.ds-avatar__initials')).toHaveAttribute('data-initials', 'AL');
    const size = box(before);

    const errors: unknown[] = [];
    const root = hydrateRoot(host, element, {
      onRecoverableError: (error) => errors.push(error),
    });
    const image = one(host, '.ds-avatar img') as HTMLImageElement;
    await waitFor(() => expect(image).not.toHaveAttribute('data-loading'));
    await expect(errors).toEqual([]);
    await expect(getComputedStyle(image).visibility).toBe('visible');
    await expect(box(one(host, '.ds-avatar')).width).toBeCloseTo(size.width, 0);
    await expect(within(host).getByRole('img', { name: 'Ana and Ben' })).toBeVisible();
    root.unmount();
    host.remove();
  },
};
