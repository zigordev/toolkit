import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Icon } from '../icon/icon.tsx';
import { Pill } from '../pill/pill.tsx';

function box(element: Element): DOMRect {
  return element.getBoundingClientRect();
}

function one(root: Element, selector: string): HTMLElement {
  const element = root.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`Nothing matches ${selector}`);
  return element;
}

async function expectHidden(element: HTMLElement) {
  await expect(box(element).width).toBeCloseTo(1, 0);
  await expect(box(element).height).toBeCloseTo(1, 0);
  const style = getComputedStyle(element);
  await expect(style.position).toBe('absolute');
  await expect(style.overflow).toBe('hidden');
  await expect(style.clipPath).toBe('inset(50%)');
  await expect(style.whiteSpace).toBe('nowrap');
  await expect(style.paddingInlineStart).toBe('0px');
  await expect(style.borderTopWidth).toBe('0px');
  await expect(element).toBeVisible();
  await expect(element.closest('[aria-hidden="true"]')).toBeNull();
}

const results = [
  { id: 'r1', won: true },
  { id: 'r2', won: true },
  { id: 'r3', won: false },
  { id: 'r4', won: true },
  { id: 'r5', won: false },
] as const;

const meta = {
  title: 'Utilities/Visually hidden',
  parameters: { layout: 'padded' },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const BesideADrawnMark: Story = {
  render: () => (
    <ol
      aria-label="Your last 5 partidas, newest first"
      style={{
        display: 'flex',
        gap: 'var(--ds-space-1)',
        margin: 0,
        padding: 0,
        listStyle: 'none',
      }}
    >
      {results.map((result) => (
        <li
          key={result.id}
          style={{
            display: 'grid',
            placeItems: 'center',
            inlineSize: 'var(--ds-size-control-sm)',
            blockSize: 'var(--ds-size-control-sm)',
            borderRadius: 'var(--ds-radius-full)',
            backgroundColor: 'var(--ds-color-bg-raised)',
            fontWeight: 'var(--ds-font-weight-bold)',
          }}
        >
          <span aria-hidden="true">{result.won ? 'W' : 'L'}</span>
          <span className="ds-visually-hidden">{result.won ? 'Won' : 'Lost'}</span>
        </li>
      ))}
    </ol>
  ),
  play: async ({ canvas }) => {
    const list = canvas.getByRole('list', { name: 'Your last 5 partidas, newest first' });
    const items = within(list).getAllByRole('listitem');
    await expect(items).toHaveLength(results.length);
    for (const [index, item] of items.entries()) {
      const words = one(item, '.ds-visually-hidden');
      await expect(words).toHaveTextContent(results[index]?.won ? 'Won' : 'Lost');
      await expectHidden(words);
      const mark = one(item, '[aria-hidden="true"]');
      await expect(box(mark).left + box(mark).width / 2).toBeCloseTo(
        box(item).left + box(item).width / 2,
        0
      );
      await expect(box(mark).top + box(mark).height / 2).toBeCloseTo(
        box(item).top + box(item).height / 2,
        0
      );
    }
  },
};

export const NamesAnIconLink: Story = {
  render: () => (
    <a
      href="#rules"
      style={{
        display: 'inline-flex',
        padding: 'var(--ds-space-1)',
        color: 'var(--ds-color-fg-default)',
      }}
    >
      <Icon name="circle-help" />
      <span className="ds-visually-hidden">How picks score</span>
    </a>
  ),
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'How picks score' });
    const icon = one(link, '.ds-icon');
    await expect(box(link).width).toBeCloseTo(box(icon).width + 8, 0);
    await expect(box(link).height).toBeCloseTo(box(icon).height + 8, 0);
    await expectHidden(one(link, '.ds-visually-hidden'));
  },
};

export const OverAComponentsLook: Story = {
  render: () => (
    <p>
      Spain – Italy, 2–1 <Pill className="ds-visually-hidden">Finished</Pill>
    </p>
  ),
  play: async ({ canvas }) => {
    const pill = canvas.getByText('Finished');
    await expect(pill).toHaveClass('ds-pill');
    await expectHidden(pill);
    await expect(canvas.getByText(/Spain – Italy/)).toHaveTextContent(
      'Spain – Italy, 2–1 Finished'
    );
  },
};
