import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { LinkButton } from '../button/button.tsx';
import { CompanyLogo, companyNames } from './company-logo.tsx';

const meta = {
  title: 'Components/CompanyLogo',
  component: CompanyLogo,
  args: { name: 'github' },
} satisfies Meta<typeof CompanyLogo>;

export default meta;

type Story = StoryObj<typeof meta>;

function drawn(colour: string): number[] {
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('The canvas has no context');
  context.fillStyle = colour;
  context.fillRect(0, 0, 1, 1);
  return [...context.getImageData(0, 0, 1, 1).data];
}

function logoIn(root: Element): SVGSVGElement {
  const logo = root.querySelector<SVGSVGElement>('svg.ds-company-logo');
  if (!logo) throw new Error('Nothing drew a company logo');
  return logo;
}

export const Default: Story = {
  args: { className: 'extra' },
  play: async ({ canvasElement }) => {
    const logo = logoIn(canvasElement);
    await expect(logo).toHaveClass('extra');
    await expect(logo).toHaveAttribute('aria-hidden', 'true');
  },
};

export const OnDark: Story = {
  globals: { mode: 'dark' },
  play: async ({ canvasElement }) => {
    await expect(drawn(getComputedStyle(logoIn(canvasElement)).fill)).toEqual([255, 255, 255, 255]);
  },
};

export const OnLight: Story = {
  globals: { mode: 'light' },
  play: async ({ canvasElement }) => {
    await expect(drawn(getComputedStyle(logoIn(canvasElement)).fill)).toEqual([0, 0, 0, 255]);
  },
};

export const EveryCompany: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--ds-space-2)' }}>
      {companyNames.map((name) => (
        <LinkButton
          key={name}
          iconOnly
          aria-label={name}
          href={`#${name}`}
          variant="ghost"
          tone="neutral"
        >
          <CompanyLogo name={name} />
        </LinkButton>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(companyNames).toEqual(['github', 'linkedin']);
    for (const name of companyNames) {
      const logo = logoIn(canvas.getByRole('link', { name }));
      const { width, height } = logo.getBoundingClientRect();
      await expect(width).toBe(height);
      const { width: across, height: down } = logo.viewBox.baseVal;
      const shape = DOMRect.fromRect(logo.querySelector('path')?.getBBox());
      await expect(shape.width).toBeGreaterThan(0);
      await expect(Math.round(shape.left)).toBeGreaterThanOrEqual(0);
      await expect(Math.round(shape.top)).toBeGreaterThanOrEqual(0);
      await expect(Math.round(shape.right)).toBeLessThanOrEqual(across);
      await expect(Math.round(shape.bottom)).toBeLessThanOrEqual(down);
    }
  },
};
