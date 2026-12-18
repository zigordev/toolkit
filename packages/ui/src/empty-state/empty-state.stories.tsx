import type { Meta, StoryObj } from '@storybook/react-vite';
import { renderToString } from 'react-dom/server';
import { expect } from 'storybook/test';
import { LinkButton } from '../button/button.tsx';
import { Card } from '../card/card.tsx';
import { Icon } from '../icon/icon.tsx';
import { EmptyState } from './empty-state.tsx';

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

function box(element: Element): DOMRect {
  return element.getBoundingClientRect();
}

function one(root: ParentNode, selector: string): HTMLElement {
  const element = root.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`Nothing matches ${selector}`);
  return element;
}

function centre(element: Element): number {
  return (box(element).left + box(element).right) / 2;
}

async function expectNoSidewaysScroll() {
  await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
}

const meta = {
  title: 'Components/EmptyState',
  component: EmptyState,
  args: {
    icon: <Icon name="circle-play" />,
    title: 'No runs yet',
    description:
      'A run starts when you start a strategy on a pair. Its trades, its value and its log show here.',
    actions: <LinkButton href="#start">Start a run</LinkButton>,
  },
  render: (args) => (
    <Card title="Runs">
      <EmptyState {...args} />
    </Card>
  ),
  parameters: { layout: 'padded' },
  globals: { viewport: { value: 'phone', isRotated: false } },
} satisfies Meta<typeof EmptyState>;

export default meta;

type Story = StoryObj<typeof meta>;

export const InACard: Story = {
  play: async ({ canvas, canvasElement }) => {
    const empty = one(canvasElement, '.ds-empty-state');
    const icon = one(empty, '.ds-empty-state__icon');
    const glyph = one(icon, '.ds-icon');
    const title = one(empty, '.ds-empty-state__title');
    const description = one(empty, '.ds-empty-state__description');
    const actions = one(empty, '.ds-empty-state__actions');
    const start = canvas.getByRole('link', { name: 'Start a run' });

    const iconStyle = getComputedStyle(icon);
    await expect(box(icon).width).toBeCloseTo(length('--ds-size-control-lg'), 1);
    await expect(box(icon).height).toBeCloseTo(length('--ds-size-control-lg'), 1);
    await expect(iconStyle.borderTopLeftRadius).toBe(
      tokenValue('border-top-left-radius', '--ds-radius-full')
    );
    await expect(iconStyle.backgroundColor).toBe(
      tokenValue('background-color', '--ds-color-bg-sunken')
    );
    await expect(getComputedStyle(glyph).color).toBe(tokenValue('color', '--ds-color-fg-muted'));
    await expect(box(glyph).width).toBeCloseTo(length('--ds-size-icon-lg'), 1);
    await expect(centre(glyph)).toBeCloseTo(centre(icon), 0);

    const titleStyle = getComputedStyle(title);
    await expect(titleStyle.fontSize).toBe(tokenValue('font-size', '--ds-font-size-md'));
    await expect(titleStyle.fontWeight).toBe(
      tokenValue('font-weight', '--ds-font-weight-semibold')
    );
    await expect(titleStyle.color).toBe(tokenValue('color', '--ds-color-fg-default'));
    const descriptionStyle = getComputedStyle(description);
    await expect(descriptionStyle.fontSize).toBe(tokenValue('font-size', '--ds-font-size-sm'));
    await expect(descriptionStyle.color).toBe(tokenValue('color', '--ds-color-fg-muted'));
    await expect(descriptionStyle.textAlign).toBe('center');

    for (const part of [icon, title, description, actions]) {
      await expect(centre(part)).toBeCloseTo(centre(empty), 0);
    }
    await expect(box(icon).top - box(empty).top).toBeCloseTo(length('--ds-space-8'), 0);
    await expect(box(title).top - box(icon).bottom).toBeCloseTo(length('--ds-space-4'), 0);
    await expect(box(description).top - box(title).bottom).toBeCloseTo(length('--ds-space-2'), 0);
    await expect(box(actions).top - box(description).bottom).toBeCloseTo(length('--ds-space-4'), 0);
    await expect(box(empty).bottom - box(actions).bottom).toBeCloseTo(length('--ds-space-8'), 0);
    await expect(start).toHaveAttribute('data-variant', 'solid');
    await expect(getComputedStyle(empty).boxShadow).toBe('none');
    await expectNoSidewaysScroll();
  },
};

export const NoMatchesOnAComputer: Story = {
  globals: { viewport: { value: 'computer', isRotated: false } },
  args: {
    icon: undefined,
    role: 'status',
    title: 'No notes match “invoice”',
    description:
      'No note has this word in its title or its text. Try another word, or clear the search to see every note again. Notes you have archived show under the Archived filter.',
    actions: (
      <LinkButton href="#notes" variant="soft">
        Clear the search
      </LinkButton>
    ),
  },
  render: (args) => <EmptyState {...args} />,
  play: async ({ canvas, canvasElement }) => {
    const empty = canvas.getByRole('status');
    const description = one(canvasElement, '.ds-empty-state__description');
    await expect(empty).toHaveTextContent('No notes match “invoice”');
    await expect(empty.querySelector('.ds-empty-state__icon')).toBeNull();
    await expect(empty.firstElementChild).toHaveClass('ds-empty-state__title');
    await expect(box(empty.firstElementChild as Element).top - box(empty).top).toBeCloseTo(
      length('--ds-space-8'),
      0
    );
    await expect(box(description).width).toBeCloseTo(length('--ds-size-measure'), 0);
    await expect(box(description).height).toBeGreaterThan(
      Number.parseFloat(getComputedStyle(description).lineHeight) * 1.5
    );
    await expect(centre(description)).toBeCloseTo(centre(empty), 0);
    await expect(canvas.getByRole('link', { name: 'Clear the search' })).toHaveAttribute(
      'data-variant',
      'soft'
    );
  },
};

export const TitleAsAHeading: Story = {
  args: {
    title: <h2>No runs yet</h2>,
    description: undefined,
    actions: undefined,
  },
  play: async ({ canvas, canvasElement }) => {
    const heading = canvas.getByRole('heading', { level: 2, name: 'No runs yet' });
    const style = getComputedStyle(heading);
    await expect(style.marginTop).toBe('0px');
    await expect(style.marginBottom).toBe('0px');
    await expect(style.fontSize).toBe(tokenValue('font-size', '--ds-font-size-md'));
    await expect(style.fontWeight).toBe(tokenValue('font-weight', '--ds-font-weight-semibold'));
    const empty = one(canvasElement, '.ds-empty-state');
    await expect(empty.querySelector('.ds-empty-state__description')).toBeNull();
    await expect(empty.querySelector('.ds-empty-state__actions')).toBeNull();
    await expect(box(empty).bottom - box(heading).bottom).toBeCloseTo(length('--ds-space-8'), 0);
  },
};

export const LongWordsOnAPhone: Story = {
  args: {
    title: 'Noch keine Benachrichtigungseinstellungsänderungsprotokolle',
    description:
      'https://kini.zigordev.com/teams/pena-el-rondo/rounds/31/tickets/columns/owners/history',
    actions: (
      <>
        <LinkButton href="#start">Start a team</LinkButton>
        <LinkButton href="#join" variant="soft">
          Join with a code
        </LinkButton>
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    const empty = one(canvasElement, '.ds-empty-state');
    const title = one(empty, '.ds-empty-state__title');
    const description = one(empty, '.ds-empty-state__description');
    await expect(box(title).right).toBeLessThanOrEqual(box(empty).right);
    await expect(box(description).right).toBeLessThanOrEqual(box(empty).right);
    await expect(box(title).height).toBeGreaterThan(
      Number.parseFloat(getComputedStyle(title).lineHeight) * 1.5
    );
    await expectNoSidewaysScroll();
  },
};

export const ServerMarkup: Story = {
  play: async () => {
    await expect(renderToString(<EmptyState title="No runs yet" />)).toBe(
      '<div class="ds-empty-state"><div class="ds-empty-state__title">No runs yet</div></div>'
    );
    await expect(
      renderToString(
        <EmptyState
          className="runs"
          role="status"
          icon={<i>R</i>}
          title="No runs yet"
          description="Start one."
          actions={<a href="/start">Start</a>}
        />
      )
    ).toBe(
      '<div role="status" class="ds-empty-state runs"><div class="ds-empty-state__icon"><i>R</i></div><div class="ds-empty-state__title">No runs yet</div><p class="ds-empty-state__description">Start one.</p><div class="ds-empty-state__actions"><a href="/start">Start</a></div></div>'
    );
  },
};
