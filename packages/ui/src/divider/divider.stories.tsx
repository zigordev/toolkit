import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties } from 'react';
import { renderToString } from 'react-dom/server';
import { expect } from 'storybook/test';
import { Button } from '../button/button.tsx';
import { Divider } from './divider.tsx';

const stack: CSSProperties = {
  display: 'grid',
  gap: 'var(--ds-space-5)',
  inlineSize: 'var(--ds-size-column-md)',
};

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

function wordOf(divider: Element): DOMRect {
  const range = document.createRange();
  range.selectNodeContents(divider);
  return range.getBoundingClientRect();
}

const meta = {
  title: 'Components/Divider',
  component: Divider,
  args: { children: 'or' },
  decorators: [
    (Story) => (
      <div style={stack}>
        <Button variant="outline" tone="neutral">
          Sign in with a passkey
        </Button>
        <Story />
        <Button>Sign in with a password</Button>
      </div>
    ),
  ],
} satisfies Meta<typeof Divider>;

export default meta;

type Story = StoryObj<typeof meta>;

export const BetweenTwoWays: Story = {
  play: async ({ canvas }) => {
    const divider = canvas.getByText('or');
    const word = wordOf(divider);
    const lines = getComputedStyle(divider, '::before');
    await expect(divider).toHaveClass('ds-divider');
    await expect(divider).not.toHaveAttribute('role');
    await expect(getComputedStyle(divider).color).toBe(tokenColour('--ds-color-fg-muted'));
    await expect(word.left - box(divider).left).toBeCloseTo(box(divider).right - word.right, 0);
    await expect(lines.borderTopColor).toBe(tokenColour('--ds-color-border-default'));
    await expect(lines.borderTopWidth).toBe('1px');
    await expect(Number.parseFloat(lines.width)).toBeCloseTo(
      word.left - box(divider).left - Number.parseFloat(getComputedStyle(divider).columnGap),
      0
    );
  },
};

export const ServerMarkup: Story = {
  play: async () => {
    await expect(renderToString(<Divider className="ways">or</Divider>)).toBe(
      '<div class="ds-divider ways">or</div>'
    );
  },
};
