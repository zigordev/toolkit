import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';

const text = 'Mona Sans, for every text';
const code = 'JetBrains Mono, for code';

const meta = {
  title: 'Utilities/Fonts',
  parameters: { layout: 'padded' },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const ThereBeforeAnyStory: Story = {
  loaders: [
    () => ({ fonts: [...document.fonts].map(({ family, status }) => ({ family, status })) }),
  ],
  render: () => (
    <>
      <p>{text}</p>
      <p>
        <code>{code}</code>
      </p>
    </>
  ),
  play: async ({ canvas, loaded: { fonts } }) => {
    const missing = fonts.filter(({ status }: FontFace) => status !== 'loaded');
    await expect(missing).toEqual([]);
    for (const sample of [text, code]) {
      const { fontFamily } = getComputedStyle(canvas.getByText(sample));
      const [family] = fontFamily.replaceAll('"', '').split(', ');
      await expect(fonts).toContainEqual({ family, status: 'loaded' });
    }
  },
};
