import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, userEvent, waitFor } from 'storybook/test';
import { Button } from '../button/button.tsx';
import { Card } from '../card/card.tsx';
import { Pill } from '../pill/pill.tsx';
import { Meter } from './meter.tsx';
import { ProgressBar } from './progress-bar.tsx';

const meta = {
  title: 'Components/ProgressBar',
  component: ProgressBar,
  args: { value: 62, 'aria-label': 'Filling in history', 'aria-describedby': 'history-detail' },
  parameters: { layout: 'padded' },
  globals: { viewport: { value: 'phone', isRotated: false } },
  render: (args) => (
    <Card label="Filling in history" title="SOL/USDT, 2022-01-01 to 2023-12-31">
      <div style={{ display: 'grid', gap: 'var(--ds-space-2)' }}>
        <ProgressBar {...args} />
        <p id="history-detail" style={{ margin: 0 }}>
          Month 15 of 24. About a minute left.
        </p>
      </div>
    </Card>
  ),
} satisfies Meta<typeof ProgressBar>;

export default meta;

type Story = StoryObj<typeof meta>;

function tokenValue(property: string, token: string): string {
  const probe = document.createElement('span');
  probe.style.setProperty(property, `var(${token})`);
  document.body.append(probe);
  const value = getComputedStyle(probe).getPropertyValue(property);
  probe.remove();
  return value;
}

function box(element: Element): DOMRect {
  return element.getBoundingClientRect();
}

function one(root: Element, selector: string): HTMLElement {
  const element = root.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`Nothing matches ${selector}`);
  return element;
}

function partsOf(control: HTMLElement) {
  const root = control.closest<HTMLElement>('.ds-progress');
  if (!root) throw new Error('The bar has no root');
  return {
    root,
    track: one(root, '.ds-progress__track'),
    fill: one(root, '.ds-progress__value'),
    target: root.querySelector<HTMLElement>('.ds-progress__target'),
  };
}

function targetOf(control: HTMLElement): HTMLElement {
  const { target } = partsOf(control);
  if (!target) throw new Error('The meter has no target');
  return target;
}

function cardOf(control: HTMLElement): HTMLElement {
  const card = control.closest<HTMLElement>('.ds-card');
  if (!card) throw new Error('The bar is not in a card');
  return card;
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

async function settled() {
  await waitFor(() => expect(document.getAnimations()).toHaveLength(0));
}

async function expectFilled(control: HTMLElement, share: number) {
  await settled();
  const { track, fill } = partsOf(control);
  await expect(box(fill).width).toBeCloseTo(box(track).width * share, 0);
  await expect(box(fill).left).toBeCloseTo(box(track).left, 0);
  await expect(box(fill).top).toBeCloseTo(box(track).top, 0);
  await expect(box(fill).height).toBeCloseTo(box(track).height, 0);
}

async function expectTargetAt(control: HTMLElement, share: number) {
  await settled();
  const { root } = partsOf(control);
  const middle = box(targetOf(control)).right - 1;
  await expect(middle).toBeCloseTo(box(root).left + box(root).width * share, 0);
}

export const FillingInHistory: Story = {
  play: async ({ canvas }) => {
    const bar = canvas.getByRole('progressbar', { name: 'Filling in history' });
    await expect(bar.tagName).toBe('PROGRESS');
    await expect(bar).toHaveAccessibleDescription('Month 15 of 24. About a minute left.');
    await expect((bar as HTMLProgressElement).value).toBe(62);
    await expect((bar as HTMLProgressElement).max).toBe(100);

    const { root, track, fill, target } = partsOf(bar);
    await expect(target).toBeNull();
    const detail = canvas.getByText('Month 15 of 24. About a minute left.');
    await expect(box(root).left).toBeCloseTo(box(detail).left, 0);
    await expect(box(root).width).toBeCloseTo(box(detail).width, 0);
    await expect(box(track).width).toBeCloseTo(box(root).width, 0);
    await expect(box(track).height).toBeCloseTo(8, 0);
    await expectFilled(bar, 0.62);

    await expect(getComputedStyle(track).backgroundColor).toBe(
      tokenValue('background-color', '--ds-color-bg-sunken')
    );
    const filled = getComputedStyle(fill).backgroundColor;
    await expect(filled).toBe(tokenValue('background-color', '--ds-color-chart-highlight'));
    await expect(contrast(filled, getComputedStyle(track).backgroundColor)).toBeGreaterThanOrEqual(
      3
    );
    await expect(
      contrast(filled, getComputedStyle(cardOf(bar)).backgroundColor)
    ).toBeGreaterThanOrEqual(3);
    await expect(getComputedStyle(track).borderTopLeftRadius).toBe('9999px');
    await expect(getComputedStyle(fill).borderBottomRightRadius).toBe('9999px');

    await expect(getComputedStyle(bar).opacity).toBe('0');
    await expect(box(bar).left).toBeCloseTo(box(root).left, 0);
    await expect(box(bar).width).toBeCloseTo(box(root).width, 0);
    await expect(box(bar).height).toBeCloseTo(box(root).height, 0);
  },
};

function Backtest() {
  const [done, setDone] = useState(42);
  return (
    <div style={{ display: 'grid', gap: 'var(--ds-space-4)' }}>
      <Card label="Backtest" title="Slow average, SOL/USDT" end={<Pill tone="info">Running</Pill>}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--ds-space-2)' }}>
          <ProgressBar value={done} aria-label="Backtest" />
          <span aria-hidden="true" style={{ whiteSpace: 'nowrap' }}>
            {done} %
          </span>
        </div>
      </Card>
      <Button variant="outline" tone="neutral" onClick={() => setDone((step) => step + 10)}>
        Advance
      </Button>
    </div>
  );
}

export const WhileItRuns: Story = {
  render: () => <Backtest />,
  play: async ({ canvas }) => {
    const bar = canvas.getByRole('progressbar', { name: 'Backtest' });
    const { root } = partsOf(bar);
    const row = root.parentElement;
    if (!row) throw new Error('The bar has no row');
    const share = canvas.getByText('42 %');
    await expect(box(root).left).toBeCloseTo(box(row).left, 0);
    await expect(box(root).right).toBeCloseTo(box(share).left - 8, 0);
    await expect(box(share).right).toBeCloseTo(box(row).right, 0);
    await expect(box(root).top + box(root).height / 2).toBeCloseTo(
      box(share).top + box(share).height / 2,
      0
    );
    await expectFilled(bar, 0.42);

    await userEvent.click(canvas.getByRole('button', { name: 'Advance' }));
    await expect((bar as HTMLProgressElement).value).toBe(52);
    const { fill } = partsOf(bar);
    const sliding = document
      .getAnimations()
      .filter((animation) => (animation.effect as KeyframeEffect | null)?.target === fill);
    await expect(sliding).toHaveLength(1);
    await expectFilled(bar, 0.52);
    await expect(canvas.getByText('52 %')).toBeVisible();
  },
};

export const AgainstAShare: Story = {
  render: () => (
    <Card label="This week" title="You did 30 points" end={<Pill tone="warning">10 behind</Pill>}>
      <div style={{ display: 'grid', gap: 'var(--ds-space-2)' }}>
        <Meter
          value={30}
          max={60}
          target={40}
          aria-label="Your points this week"
          aria-valuetext="30 points"
          aria-describedby="week-share"
        />
        <p id="week-share" style={{ margin: 0 }}>
          Your share is 40 points
        </p>
      </div>
    </Card>
  ),
  play: async ({ canvas }) => {
    const meter = canvas.getByRole('meter', { name: 'Your points this week' });
    await expect(meter.tagName).toBe('METER');
    await expect(meter).toHaveAccessibleDescription('Your share is 40 points');
    await expect(meter).toHaveAttribute('aria-valuetext', '30 points');
    await expect((meter as HTMLMeterElement).value).toBe(30);
    await expect((meter as HTMLMeterElement).min).toBe(0);
    await expect((meter as HTMLMeterElement).max).toBe(60);
    await expectFilled(meter, 0.5);
    await expectTargetAt(meter, 40 / 60);

    const { root, track, fill } = partsOf(meter);
    const target = targetOf(meter);
    const mark = getComputedStyle(target);
    await expect(mark.borderRightWidth).toBe('2px');
    await expect(mark.borderRightStyle).toBe('solid');
    await expect(mark.borderRightColor).toBe(
      tokenValue('border-right-color', '--ds-color-fg-default')
    );
    await expect(
      contrast(mark.borderRightColor, getComputedStyle(track).backgroundColor)
    ).toBeGreaterThanOrEqual(3);
    await expect(
      contrast(mark.borderRightColor, getComputedStyle(cardOf(meter)).backgroundColor)
    ).toBeGreaterThanOrEqual(3);
    await expect(box(target).top).toBeCloseTo(box(root).top - 4, 0);
    await expect(box(target).bottom).toBeCloseTo(box(root).bottom + 4, 0);
    await expect(box(fill).right).toBeLessThan(box(target).right - 2);
  },
};

export const AheadOfTheShare: Story = {
  render: () => (
    <Card
      label="Shares this week"
      title={<span id="ben">Ben</span>}
      end={<Pill tone="info">15 ahead</Pill>}
    >
      <div style={{ display: 'grid', gap: 'var(--ds-space-2)' }}>
        <Meter
          value={45}
          max={60}
          target={30}
          aria-labelledby="ben"
          aria-valuetext="45 points"
          aria-describedby="ben-share"
        />
        <p id="ben-share" style={{ margin: 0 }}>
          His share is 30 points
        </p>
      </div>
    </Card>
  ),
  play: async ({ canvas }) => {
    const meter = canvas.getByRole('meter', { name: 'Ben' });
    await expectFilled(meter, 0.75);
    await expectTargetAt(meter, 0.5);

    const { fill } = partsOf(meter);
    const target = targetOf(meter);
    await expect(box(target).right).toBeLessThan(box(fill).right);
    const middle = box(target);
    await expect(document.elementFromPoint(middle.right - 1, middle.top + middle.height / 2)).toBe(
      target
    );
  },
};

export const AGoal: Story = {
  render: () => (
    <Card label="Goal" title="Pizza night" end="250 of 450">
      <Meter value={250} max={450} aria-label="Pizza night" aria-valuetext="250 of 450 points" />
    </Card>
  ),
  play: async ({ canvas }) => {
    const meter = canvas.getByRole('meter', { name: 'Pizza night' });
    await expect(meter).toHaveAttribute('aria-valuetext', '250 of 450 points');
    await expect(partsOf(meter).target).toBeNull();
    await expectFilled(meter, 250 / 450);
  },
};

export const AtTheEnds: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--ds-space-4)' }}>
      <ProgressBar value={0} aria-label="Not started" />
      <ProgressBar value={100} aria-label="Done" />
      <ProgressBar value={140} aria-label="Past the end" />
      <Meter value={-5} max={60} aria-label="Below nothing" />
      <Meter value={30} max={60} target={80} aria-label="A share past the end" />
      <Meter value={0} max={0} aria-label="An empty goal" />
    </div>
  ),
  play: async ({ canvas }) => {
    await expectFilled(canvas.getByRole('progressbar', { name: 'Not started' }), 0);
    await expectFilled(canvas.getByRole('progressbar', { name: 'Done' }), 1);

    const past = canvas.getByRole('progressbar', { name: 'Past the end' });
    await expect((past as HTMLProgressElement).position).toBe(1);
    await expect(partsOf(past).fill).toHaveAttribute('width', '100%');
    await expectFilled(past, 1);

    const below = canvas.getByRole('meter', { name: 'Below nothing' });
    await expect((below as HTMLMeterElement).value).toBe(0);
    await expect(partsOf(below).fill).toHaveAttribute('width', '0%');
    await expectFilled(below, 0);

    const share = canvas.getByRole('meter', { name: 'A share past the end' });
    await expect(targetOf(share)).toHaveAttribute('width', '100%');
    await expectTargetAt(share, 1);

    const empty = canvas.getByRole('meter', { name: 'An empty goal' });
    await expect(partsOf(empty).fill).toHaveAttribute('width', '0%');
    await expectFilled(empty, 0);
  },
};

export const ServerMarkup: Story = {
  render: () => <p>The play function renders a progress bar and a meter on the server.</p>,
  play: async () => {
    const bar = renderToStaticMarkup(
      <ProgressBar value={62} aria-label="Backtest" className="mine" />
    );
    await expect(bar).toBe(
      '<span class="ds-progress mine"><progress aria-label="Backtest" value="62" max="100" class="ds-progress__native"></progress><span class="ds-progress__track"><svg class="ds-progress__value" width="62%" aria-hidden="true"></svg></span></span>'
    );
    const meter = renderToStaticMarkup(
      <Meter value={30} max={60} target={40} aria-labelledby="ana" />
    );
    await expect(meter).toBe(
      '<span class="ds-progress"><meter aria-labelledby="ana" value="30" max="60" class="ds-progress__native"></meter><span class="ds-progress__track"><svg class="ds-progress__value" width="50%" aria-hidden="true"></svg></span><svg class="ds-progress__target" width="66.67%" aria-hidden="true"></svg></span>'
    );
    await expect(bar + meter).not.toContain('style=');
  },
};
