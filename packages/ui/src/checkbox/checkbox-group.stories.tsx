import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, fn, waitFor, within } from 'storybook/test';
import { Button } from '../button/button.tsx';
import { Checkbox } from './checkbox.tsx';
import { CheckboxGroup } from './checkbox-group.tsx';

const saved = fn();

const strategies = [
  { value: 'ema-20-50', label: 'EMA 20/50' },
  { value: 'ema-9-21', label: 'EMA 9/21' },
  { value: 'macd-rsi', label: 'MACD 12/26/9 + RSI 14' },
  { value: 'stoch-rsi', label: 'Stoch 14/3 + RSI 14' },
];

const pairs = ['BTC/USDT', 'ETH/USDT', 'SOL/USDT', 'BNB/USDT'];

const alerts = [
  'A run stops by itself',
  'Price data stops or has a gap',
  'A limit stops an order',
  'A backtest finishes',
  'A summary every morning at 08:00',
];

const form: CSSProperties = {
  display: 'grid',
  gap: 'var(--ds-space-4)',
  maxInlineSize: 'var(--ds-size-container-sm)',
};

const meta = {
  title: 'Components/CheckboxGroup',
  component: CheckboxGroup,
  args: { label: 'Strategies it may use', columns: 2, children: null },
  parameters: { layout: 'padded' },
  globals: { viewport: { value: 'computer', isRotated: false } },
  render: (args) => (
    <form
      aria-label="How it chooses"
      style={form}
      onSubmit={(event) => {
        event.preventDefault();
        saved(new FormData(event.currentTarget).getAll('strategy'));
      }}
    >
      <CheckboxGroup {...args}>
        {strategies.map((strategy) => (
          <Checkbox
            key={strategy.value}
            name="strategy"
            value={strategy.value}
            label={strategy.label}
            defaultChecked={strategy.value !== 'stoch-rsi'}
          />
        ))}
      </CheckboxGroup>
      <div>
        <Button type="submit">Save</Button>
      </div>
    </form>
  ),
} satisfies Meta<typeof CheckboxGroup>;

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

function tokenColour(token: string): string {
  return tokenValue('color', token);
}

function box(element: Element): DOMRect {
  return element.getBoundingClientRect();
}

function one(root: ParentNode, selector: string): HTMLElement {
  const element = root.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`Nothing matches ${selector}`);
  return element;
}

function optionsOf(group: HTMLElement): HTMLElement {
  return one(group, ':scope > .ds-checkbox-group__options');
}

async function settled() {
  await document.fonts.ready;
  await waitFor(() => expect(document.getAnimations()).toHaveLength(0));
}

async function expectLegend(group: HTMLElement) {
  const legend = one(group, ':scope > legend');
  const style = getComputedStyle(legend);
  await expect(legend).toHaveClass('ds-checkbox-group__label');
  await expect(style.color).toBe(tokenColour('--ds-color-fg-default'));
  await expect(style.fontSize).toBe(tokenValue('font-size', '--ds-font-size-sm'));
  await expect(style.fontWeight).toBe(tokenValue('font-weight', '--ds-font-weight-medium'));
  await expect(getComputedStyle(group).display).toBe('flow-root');
  await expect(style.cssFloat).toBe('inline-start');
  await expect(box(legend).left).toBe(box(group).left);
  await expect(box(legend).width).toBe(box(group).width);
  await expect(box(optionsOf(group)).top).toBeCloseTo(box(legend).bottom + 4, 0);
}

async function expectColumns(group: HTMLElement, columns: number) {
  await settled();
  const options = optionsOf(group);
  const rows = [...options.querySelectorAll<HTMLElement>(':scope > .ds-checkbox')];
  await expect(rows.length).toBeGreaterThan(columns);
  const width = (box(options).width - (columns - 1) * 16) / columns;
  let top = box(options).top;
  for (const [index, row] of rows.entries()) {
    const column = index % columns;
    if (index > 0 && column === 0) {
      top = Math.max(...rows.slice(index - columns, index).map((above) => box(above).bottom)) + 16;
    }
    await expect(box(row).width).toBeCloseTo(width, 0);
    await expect(box(row).left).toBeCloseTo(box(options).left + column * (width + 16), 0);
    await expect(box(row).top).toBeCloseTo(top, 0);
  }
  await expect(box(options).width).toBe(box(group).width);
  await expect(document.documentElement.scrollWidth).toBe(document.documentElement.clientWidth);
}

export const AutomaticChoice: Story = {
  play: async ({ canvas, userEvent }) => {
    saved.mockClear();
    const group = canvas.getByRole('group', { name: 'Strategies it may use' });
    await expect(group.tagName).toBe('FIELDSET');
    await expect(group).not.toHaveAttribute('aria-describedby');
    await expect(within(group).getAllByRole('checkbox')).toHaveLength(4);
    await expect(optionsOf(group)).toHaveAttribute('data-columns', '2');
    await expect(box(group).width).toBe(640);
    await expectLegend(group);
    await expectColumns(group, 2);
    const slow = canvas.getByRole('checkbox', { name: 'EMA 20/50' });
    const fast = canvas.getByRole('checkbox', { name: 'EMA 9/21' });
    const stochastic = canvas.getByRole('checkbox', { name: 'Stoch 14/3 + RSI 14' });
    await expect(slow).toBeChecked();
    await expect(stochastic).not.toBeChecked();
    await userEvent.click(canvas.getByText('Stoch 14/3 + RSI 14'));
    await expect(stochastic).toBeChecked();
    slow.focus();
    await userEvent.tab();
    await expect(fast).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(fast).not.toBeChecked();
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
    await expect(saved).toHaveBeenCalledOnce();
    await expect(saved).toHaveBeenCalledWith(['ema-20-50', 'macd-rsi', 'stoch-rsi']);
  },
};

export const OnAPhone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  play: async ({ canvas }) => {
    const group = canvas.getByRole('group', { name: 'Strategies it may use' });
    await expect(optionsOf(group)).toHaveAttribute('data-columns', '2');
    await expect(box(group).width).toBeLessThan(2 * 256 + 16);
    await expectLegend(group);
    await expectColumns(group, 1);
  },
};

export const OneColumn: Story = {
  render: () => (
    <form aria-label="Alerts" style={form}>
      <CheckboxGroup label="Tell me when">
        {alerts.map((alert, index) => (
          <Checkbox
            key={alert}
            name="alert"
            value={String(index)}
            label={alert}
            defaultChecked={index !== 3}
          />
        ))}
      </CheckboxGroup>
    </form>
  ),
  play: async ({ canvas }) => {
    const group = canvas.getByRole('group', { name: 'Tell me when' });
    await expect(optionsOf(group)).toHaveAttribute('data-columns', '1');
    await expect(box(group).width).toBe(640);
    await expectLegend(group);
    await expectColumns(group, 1);
  },
};

export const NoneChosen: Story = {
  args: {
    description: 'The bot starts runs only with these strategies.',
    error: 'Choose at least one strategy.',
  },
  render: (args) => (
    <form aria-label="How it chooses" style={form}>
      <CheckboxGroup {...args}>
        {strategies.map((strategy) => (
          <Checkbox
            key={strategy.value}
            name="strategy"
            value={strategy.value}
            label={strategy.label}
          />
        ))}
      </CheckboxGroup>
    </form>
  ),
  play: async ({ canvas }) => {
    const group = canvas.getByRole('group', { name: 'Strategies it may use' });
    await expect(group).toHaveAccessibleDescription(
      'The bot starts runs only with these strategies. Choose at least one strategy.'
    );
    for (const checkbox of within(group).getAllByRole('checkbox')) {
      await expect(checkbox).not.toBeChecked();
    }
    const description = canvas.getByText('The bot starts runs only with these strategies.');
    const error = canvas.getByText('Choose at least one strategy.');
    await expect(description.parentElement).toBe(group);
    await expect(error.parentElement).toBe(group);
    await expect(getComputedStyle(description).color).toBe(tokenColour('--ds-color-fg-muted'));
    await expect(getComputedStyle(error).color).toBe(tokenColour('--ds-color-danger-text'));
    for (const text of [description, error]) {
      await expect(getComputedStyle(text).fontSize).toBe(
        tokenValue('font-size', '--ds-font-size-sm')
      );
      await expect(box(text).left).toBe(box(group).left);
    }
    await expect(box(description).top).toBeCloseTo(box(optionsOf(group)).bottom + 8, 0);
    await expect(box(error).top).toBeCloseTo(box(description).bottom + 8, 0);
    await expectColumns(group, 2);
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas, userEvent }) => {
    const group = canvas.getByRole('group', { name: 'Strategies it may use' });
    await expect(group).toBeDisabled();
    for (const checkbox of within(group).getAllByRole('checkbox')) {
      await expect(checkbox).toBeDisabled();
    }
    const stochastic = canvas.getByRole('checkbox', { name: 'Stoch 14/3 + RSI 14' });
    const label = canvas.getByText('Stoch 14/3 + RSI 14');
    await userEvent.click(label);
    await expect(stochastic).not.toBeChecked();
    await expect(getComputedStyle(label).color).toBe(tokenColour('--ds-color-fg-disabled'));
    await expect(getComputedStyle(label).cursor).toBe('not-allowed');
    await expect(canvas.getByRole('button', { name: 'Save' })).toBeEnabled();
  },
};

export const NamedByTheTitle: Story = {
  render: () => (
    <form aria-labelledby="pairs" style={form}>
      <h1 id="pairs" style={{ margin: 0 }}>
        Pairs it may use
      </h1>
      <CheckboxGroup aria-labelledby="pairs" columns={2}>
        {pairs.map((pair) => (
          <Checkbox key={pair} name="pair" value={pair} label={pair} defaultChecked />
        ))}
      </CheckboxGroup>
    </form>
  ),
  play: async ({ canvas }) => {
    const group = canvas.getByRole('group', { name: 'Pairs it may use' });
    await expect(group.querySelector('legend')).toBeNull();
    await expect(box(optionsOf(group)).top).toBe(box(group).top);
    await expectColumns(group, 2);
  },
};

export const ServerMarkup: Story = {
  render: () => <p>The play function renders checkbox groups on the server.</p>,
  play: async () => {
    const markup = renderToStaticMarkup(
      <CheckboxGroup
        id="strategies"
        label="Strategies it may use"
        columns={2}
        description="The bot starts runs only with these strategies."
        error="Choose at least one strategy."
        aria-describedby="limits"
        className="mine"
      >
        <Checkbox id="slow" name="strategy" value="ema-20-50" label="EMA 20/50" />
      </CheckboxGroup>
    );
    await expect(markup).not.toContain('style=');
    const holder = document.createElement('div');
    holder.innerHTML = markup;
    const group = one(holder, 'fieldset');
    await expect(group).toHaveAttribute('id', 'strategies');
    await expect(group).toHaveAttribute('class', 'ds-checkbox-group mine');
    await expect(group).toHaveAttribute(
      'aria-describedby',
      'limits strategies-description strategies-error'
    );
    await expect(one(group, ':scope > legend')).toHaveTextContent('Strategies it may use');
    await expect(optionsOf(group)).toHaveAttribute('data-columns', '2');
    await expect(one(optionsOf(group), 'input')).toHaveAttribute('type', 'checkbox');
    await expect(one(group, '#strategies-description')).toHaveClass('ds-field__description');
    await expect(one(group, '#strategies-error')).toHaveClass('ds-field__error');
    const plain = renderToStaticMarkup(
      <CheckboxGroup aria-label="Pairs it may use" description="" error={false}>
        <Checkbox name="pair" value="BTC/USDT" label="BTC/USDT" />
      </CheckboxGroup>
    );
    await expect(plain).toContain(
      '<fieldset aria-label="Pairs it may use" class="ds-checkbox-group">'
    );
    await expect(plain).toContain('<div class="ds-checkbox-group__options" data-columns="1">');
    await expect(plain).not.toContain('<legend');
    await expect(plain).not.toContain('aria-describedby');
    await expect(plain).not.toContain('ds-field__');
  },
};
