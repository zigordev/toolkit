import type { Meta, StoryObj } from '@storybook/react-vite';
import { renderToString } from 'react-dom/server';
import { expect } from 'storybook/test';
import { IconTile } from './icon-tile.tsx';

const logo =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'%3E%3Crect width='48' height='48' rx='10.8' fill='%23262e3d'/%3E%3Ccircle cx='24' cy='24' r='10' fill='%23fff'/%3E%3C/svg%3E";

function tokenValue(property: string, token: string): string {
  const probe = document.createElement('span');
  probe.style.setProperty(property, `var(${token})`);
  document.body.append(probe);
  const value = getComputedStyle(probe).getPropertyValue(property);
  probe.remove();
  return value;
}

function one(root: ParentNode, selector: string): HTMLElement {
  const element = root.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`Nothing matches ${selector}`);
  return element;
}

async function expectSquare(tile: HTMLElement) {
  const side = Number.parseFloat(tokenValue('width', '--ds-size-control-md'));
  await expect(tile.getBoundingClientRect().width).toBeCloseTo(side, 1);
  await expect(tile.getBoundingClientRect().height).toBeCloseTo(side, 1);
}

const meta = {
  title: 'Components/IconTile',
  component: IconTile,
  args: { name: 'server' },
} satisfies Meta<typeof IconTile>;

export default meta;

type Story = StoryObj<typeof meta>;

export const AnIcon: Story = {
  play: async ({ canvasElement }) => {
    const tile = one(canvasElement, '.ds-icon-tile');
    await expectSquare(tile);
    await expect(tile).toHaveAttribute('aria-hidden', 'true');
    const style = getComputedStyle(tile);
    await expect(style.backgroundColor).toBe(tokenValue('color', '--ds-color-accent-soft'));
    await expect(style.color).toBe(tokenValue('color', '--ds-color-accent-text'));
    await expect(style.borderTopLeftRadius).toBe(
      tokenValue('border-top-left-radius', '--ds-radius-lg')
    );
    const icon = one(tile, 'svg.ds-icon.lucide-server').getBoundingClientRect();
    const box = tile.getBoundingClientRect();
    await expect(icon.width).toBeCloseTo(
      Number.parseFloat(tokenValue('width', '--ds-size-icon-md')),
      1
    );
    await expect(icon.left + icon.width / 2).toBeCloseTo(box.left + box.width / 2, 1);
    await expect(icon.top + icon.height / 2).toBeCloseTo(box.top + box.height / 2, 1);
  },
};

export const AProductsLogo: Story = {
  args: { name: undefined, src: logo },
  play: async ({ canvasElement }) => {
    const tile = one(canvasElement, 'img.ds-icon-tile') as HTMLImageElement;
    await tile.decode();
    await expectSquare(tile);
    await expect(tile).toHaveAttribute('alt', '');
    await expect(getComputedStyle(tile).backgroundColor).toBe('rgba(0, 0, 0, 0)');
  },
};

export const ServerMarkup: Story = {
  play: async () => {
    await expect(renderToString(<IconTile src="/icon.svg" className="mark" />)).toBe(
      '<img class="ds-icon-tile mark" src="/icon.svg" alt="" width="40" height="40" loading="lazy" data-logo=""/>'
    );
    await expect(renderToString(<IconTile name="bell" className="mark" />)).toMatch(
      /^<span class="ds-icon-tile mark" aria-hidden="true"><svg [^>]*lucide-bell ds-icon/
    );
  },
};
