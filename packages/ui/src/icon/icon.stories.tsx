import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Icon, iconNames } from './icon.tsx';

const meta = {
  title: 'Components/Icon',
  component: Icon,
  args: { name: 'house' },
} satisfies Meta<typeof Icon>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const icon = canvasElement.querySelector('svg');
    await expect(icon).toHaveClass('ds-icon');
    await expect(icon).toHaveAttribute('aria-hidden', 'true');
  },
};

export const EveryIcon: Story = {
  parameters: { layout: 'padded' },
  render: () => (
    <ul
      className="story-icons"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(12rem, 1fr))',
        gap: 'var(--ds-space-3)',
        margin: 0,
        padding: 0,
        listStyle: 'none',
      }}
    >
      {iconNames.map((name) => (
        <li key={name} style={{ display: 'flex', alignItems: 'center', gap: 'var(--ds-space-2)' }}>
          <Icon name={name} className="story-icon" />
          <code>{name}</code>
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvasElement }) => {
    const items = canvasElement.querySelectorAll('li');
    await expect(items).toHaveLength(iconNames.length);
    for (const [index, name] of iconNames.entries()) {
      const icon = items[index]?.querySelector('svg.ds-icon.story-icon');
      await expect(icon).toHaveAttribute('aria-hidden', 'true');
      await expect(icon).toHaveClass(`lucide-${name}`);
      await expect(icon?.childElementCount).toBeGreaterThan(0);
    }
  },
};
