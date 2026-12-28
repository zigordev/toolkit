import type { Decorator, Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { expect, fn, screen, waitFor, within } from 'storybook/test';
import { Button } from '../button/button.tsx';
import { Icon } from '../icon/icon.tsx';
import { Sheet } from '../sheet/sheet.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { Select, type SelectOption } from './select.tsx';

const choose = fn();
const submitted = fn();

const rooms: SelectOption[] = [
  { value: 'kitchen', label: 'Kitchen' },
  { value: 'bathroom', label: 'Bathroom' },
  { value: 'living-room', label: 'Living room' },
  { value: 'garage', label: 'Garage', disabled: true },
];

const often: SelectOption[] = [
  { value: 'daily', label: 'Every day' },
  { value: 'weekly', label: 'Every week' },
  { value: 'monthly', label: 'Every month' },
];

const players: SelectOption[] = ['Ana', 'Bea', 'Carlos', 'Dani'].map((name) => ({
  value: name.toLowerCase(),
  label: name,
  lead: <Icon name="circle-user" />,
}));

const column: CSSProperties = {
  inlineSize: 'var(--ds-size-column-lg)',
  maxInlineSize: '100%',
  padding: 'var(--ds-space-4)',
};

const stack: CSSProperties = {
  display: 'grid',
  gap: 'var(--ds-space-4)',
};

const inColumn: Decorator = (Story) => (
  <div style={column}>
    <Story />
  </div>
);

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

function one(root: ParentNode, selector: string): HTMLElement {
  const element = root.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`Nothing matches ${selector}`);
  return element;
}

async function opened() {
  const list = await screen.findByRole('listbox');
  const popup = one(document.body, '.ds-select__popup');
  await waitFor(() => expect(popup).not.toHaveAttribute('data-starting-style'));
  await waitFor(() => expect(document.getAnimations()).toHaveLength(0));
  return list;
}

async function closed() {
  await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
  await waitFor(() => expect(document.getAnimations()).toHaveLength(0));
}

const meta = {
  title: 'Components/Select',
  component: Select,
  args: {
    label: 'Room',
    options: rooms,
    defaultValue: 'kitchen',
    name: 'room',
    onValueChange: choose,
  },
  parameters: { layout: 'padded' },
  decorators: [inColumn],
  beforeEach: () => {
    choose.mockClear();
    submitted.mockClear();
  },
} satisfies Meta<typeof Select>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Closed: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const trigger = canvas.getByRole('combobox', { name: 'Room' });
    await expect(trigger).toHaveTextContent('Kitchen');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(trigger).toHaveAttribute('aria-haspopup', 'listbox');
    await expect(screen.queryByRole('listbox')).toBeNull();
    const chevron = one(trigger, '.ds-select__icon');
    await expect(chevron.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    await expect(getComputedStyle(chevron).color).toBe(tokenColour('--ds-color-fg-muted'));
    await expect(one(canvasElement, '.ds-select__holder').parentElement).toBe(
      trigger.parentElement
    );
    await expect(canvasElement.querySelector('input[name="room"]')).toHaveValue('kitchen');

    await userEvent.click(canvas.getByText('Room'));
    await expect(trigger).toHaveFocus();
    await expect(screen.queryByRole('listbox')).toBeNull();
  },
};

export const BesideATextField: Story = {
  render: (args) => (
    <div style={stack}>
      <TextField label="Task" defaultValue="Clean the kitchen" />
      <Select {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Task' });
    const trigger = canvas.getByRole('combobox', { name: 'Room' });
    const field = getComputedStyle(input);
    const select = getComputedStyle(trigger);
    for (const property of [
      'border-top-color',
      'border-top-width',
      'border-top-left-radius',
      'background-color',
      'color',
      'font-family',
      'font-size',
      'padding-left',
    ]) {
      await expect(select.getPropertyValue(property)).toBe(field.getPropertyValue(property));
    }
    await expect(box(trigger).height).toBeCloseTo(box(input).height, 0);
    await expect(box(trigger).width).toBeCloseTo(box(input).width, 0);
    await expect(box(trigger).left).toBeCloseTo(box(input).left, 0);
    const text = one(trigger, '.ds-select__text');
    await expect(box(text).left - box(trigger).left).toBeCloseTo(
      Number.parseFloat(field.paddingLeft) + Number.parseFloat(field.borderLeftWidth),
      0
    );
  },
};

export const ChooseWithAClick: Story = {
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('combobox', { name: 'Room' });
    await userEvent.click(trigger);
    const list = await opened();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(list.closest('.ds-select__holder')?.parentElement).toBe(trigger.parentElement);
    const options = within(list).getAllByRole('option');
    await expect(options.map((option) => option.textContent)).toEqual([
      'Kitchen',
      'Bathroom',
      'Living room',
      'Garage',
    ]);
    const kitchen = within(list).getByRole('option', { name: 'Kitchen' });
    await expect(kitchen).toHaveAttribute('aria-selected', 'true');
    const check = one(kitchen, '.ds-select__check');
    await expect(check).toBeVisible();
    await expect(getComputedStyle(check).color).toBe(tokenColour('--ds-color-accent-text'));
    await expect(getComputedStyle(one(kitchen, '.ds-select__item-text')).fontWeight).toBe('600');
    await expect(within(list).getByRole('option', { name: 'Bathroom' })).toHaveAttribute(
      'aria-selected',
      'false'
    );
    await expect(within(list).getByRole('option', { name: 'Garage' })).toHaveAttribute(
      'aria-disabled',
      'true'
    );
    await expect(getComputedStyle(trigger).backgroundColor).toBe(
      tokenColour('--ds-color-bg-hover')
    );

    const popup = one(document.body, '.ds-select__popup');
    await expect(box(popup).top).toBeGreaterThanOrEqual(box(trigger).bottom);
    await expect(box(popup).left).toBeCloseTo(box(trigger).left, 0);
    await expect(box(popup).width).toBeGreaterThanOrEqual(box(trigger).width - 0.5);
    for (const option of options) {
      await expect(box(option).height).toBeGreaterThanOrEqual(40);
    }

    await userEvent.click(within(list).getByRole('option', { name: 'Garage' }));
    await expect(screen.getByRole('listbox')).toBeVisible();
    await expect(choose).not.toHaveBeenCalled();

    await userEvent.click(within(list).getByRole('option', { name: 'Bathroom' }));
    await closed();
    await expect(choose).toHaveBeenCalledWith('bathroom');
    await expect(trigger).toHaveTextContent('Bathroom');
    await expect(trigger).toHaveFocus();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  },
};

export const ChooseWithTheKeyboard: Story = {
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('combobox', { name: 'Room' });
    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await expect(getComputedStyle(trigger).outlineColor).toBe(tokenColour('--ds-color-focus-ring'));

    await userEvent.keyboard('{ArrowDown}');
    const list = await opened();
    await waitFor(() =>
      expect(within(list).getByRole('option', { name: 'Kitchen' })).toHaveAttribute(
        'data-highlighted'
      )
    );
    await userEvent.keyboard('{ArrowDown}');
    const bathroom = within(list).getByRole('option', { name: 'Bathroom' });
    await waitFor(() => expect(bathroom).toHaveAttribute('data-highlighted'));
    await expect(getComputedStyle(bathroom).backgroundColor).toBe(
      tokenColour('--ds-color-bg-hover')
    );
    await userEvent.keyboard('{Enter}');
    await closed();
    await expect(choose).toHaveBeenCalledWith('bathroom');
    await expect(trigger).toHaveTextContent('Bathroom');
    await expect(trigger).toHaveFocus();

    await userEvent.keyboard('{Enter}');
    await opened();
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard('{Escape}');
    await closed();
    await expect(trigger).toHaveTextContent('Bathroom');
    await expect(choose).toHaveBeenCalledTimes(1);
    await expect(trigger).toHaveFocus();
  },
};

export const Placeholder: Story = {
  args: { defaultValue: null, placeholder: 'Choose a room' },
  play: async ({ canvas, canvasElement }) => {
    const trigger = canvas.getByRole('combobox', { name: 'Room' });
    await expect(trigger).toHaveTextContent('Choose a room');
    const value = one(trigger, '.ds-select__value');
    await expect(value).toHaveAttribute('data-placeholder');
    await expect(getComputedStyle(value).color).toBe(tokenColour('--ds-color-fg-muted'));
    await expect(canvasElement.querySelector('input[name="room"]')).toHaveValue('');
  },
};

export const WithLeads: Story = {
  args: { label: 'Your partner', options: players, defaultValue: 'ana', name: 'partner' },
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('combobox', { name: 'Your partner' });
    await expect(trigger).toHaveTextContent('Ana');
    const lead = one(trigger, '.ds-select__lead');
    await expect(lead.querySelector('svg')).not.toBeNull();
    await expect(getComputedStyle(lead).color).toBe(tokenColour('--ds-color-fg-muted'));
    await expect(box(lead).right).toBeLessThan(box(one(trigger, '.ds-select__text')).left);

    await userEvent.click(trigger);
    const list = await opened();
    for (const option of within(list).getAllByRole('option')) {
      await expect(option.querySelector('.ds-select__lead svg')).not.toBeNull();
    }
    await userEvent.keyboard('c');
    const carlos = within(list).getByRole('option', { name: 'Carlos' });
    await waitFor(() => expect(carlos).toHaveAttribute('data-highlighted'));
    await userEvent.keyboard('{Enter}');
    await closed();
    await expect(trigger).toHaveTextContent('Carlos');
    await expect(choose).toHaveBeenCalledWith('carlos');
  },
};

export const WithAnError: Story = {
  args: {
    label: 'How often',
    options: often,
    defaultValue: null,
    placeholder: 'Choose how often',
    name: 'often',
    description: 'The task comes back on its own.',
    error: 'Choose how often the task comes back.',
  },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('combobox', { name: 'How often' });
    await expect(trigger).toHaveAttribute('aria-invalid', 'true');
    await expect(trigger).toHaveAccessibleDescription(
      expect.stringContaining('The task comes back on its own.')
    );
    await expect(trigger).toHaveAccessibleDescription(
      expect.stringContaining('Choose how often the task comes back.')
    );
    await expect(getComputedStyle(trigger).borderTopColor).toBe(
      tokenColour('--ds-color-danger-border-strong')
    );
    await expect(
      getComputedStyle(canvas.getByText('Choose how often the task comes back.')).color
    ).toBe(tokenColour('--ds-color-danger-text'));
    const description = canvas.getByText('The task comes back on its own.');
    await expect(getComputedStyle(description).color).toBe(tokenColour('--ds-color-fg-muted'));
    await expect(box(description).top - box(trigger).bottom).toBeCloseTo(4, 0);
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('combobox', { name: 'Room' });
    await expect(trigger).toBeDisabled();
    await expect(getComputedStyle(trigger).color).toBe(tokenColour('--ds-color-fg-disabled'));
    await expect(getComputedStyle(one(trigger, '.ds-select__icon')).color).toBe(
      tokenColour('--ds-color-fg-disabled')
    );
    await userEvent.click(trigger);
    await expect(screen.queryByRole('listbox')).toBeNull();
  },
};

export const InAForm: Story = {
  render: (args) => (
    <form
      style={stack}
      onSubmit={(event) => {
        event.preventDefault();
        submitted(Object.fromEntries(new FormData(event.currentTarget)));
      }}
    >
      <Select {...args} />
      <Button type="submit">Save</Button>
    </form>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('combobox', { name: 'Room' }));
    const list = await opened();
    await userEvent.click(within(list).getByRole('option', { name: 'Living room' }));
    await closed();
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
    await expect(submitted).toHaveBeenCalledWith({ room: 'living-room' });
  },
};

export const OnAPhone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  args: {
    options: [
      { value: 'upstairs', label: "The small bathroom upstairs, next to the children's bedroom" },
      ...rooms,
    ],
    defaultValue: 'upstairs',
  },
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('combobox', { name: 'Room' });
    const text = one(trigger, '.ds-select__text');
    await expect(getComputedStyle(text).textOverflow).toBe('ellipsis');
    await expect(text.scrollWidth).toBeGreaterThan(text.clientWidth);
    await expect(box(trigger).height).toBeLessThan(48);

    await userEvent.click(trigger);
    const list = await opened();
    const popup = one(document.body, '.ds-select__popup');
    await expect(box(popup).left).toBeGreaterThanOrEqual(0);
    await expect(box(popup).right).toBeLessThanOrEqual(window.innerWidth);
    const long = within(list).getByRole('option', { name: /small bathroom/ });
    const longText = one(long, '.ds-select__item-text');
    await expect(longText.scrollWidth).toBeLessThanOrEqual(longText.clientWidth);
    await expect(box(long).height).toBeGreaterThan(48);
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  },
};

export const InASheet: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  parameters: { layout: 'fullscreen' },
  render: (args) => (
    <Sheet title="Clean the kitchen" closeLabel="Close" defaultOpen>
      <Select {...args} />
    </Sheet>
  ),
  play: async ({ userEvent }) => {
    const sheet = await screen.findByRole('dialog', { name: 'Clean the kitchen' });
    await waitFor(() => expect(document.getAnimations()).toHaveLength(0));
    const trigger = within(sheet).getByRole('combobox', { name: 'Room' });

    await userEvent.click(trigger);
    const list = await opened();
    await expect(sheet.contains(list)).toBe(true);
    await userEvent.keyboard('{Escape}');
    await closed();
    await expect(screen.getByRole('dialog', { name: 'Clean the kitchen' })).toBeVisible();
    await expect(trigger).toHaveFocus();

    await userEvent.click(trigger);
    const again = await opened();
    const bathroom = within(again).getByRole('option', { name: 'Bathroom' });
    const middle = box(bathroom);
    const hit = document.elementFromPoint(
      middle.left + middle.width / 2,
      middle.top + middle.height / 2
    );
    await expect(bathroom.contains(hit)).toBe(true);
    await userEvent.click(bathroom);
    await closed();
    await expect(trigger).toHaveTextContent('Bathroom');
    await expect(screen.getByRole('dialog', { name: 'Clean the kitchen' })).toBeVisible();
  },
};

export const AddsNoStyleElement: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('combobox', { name: 'Room' }));
    await opened();
    await expect(document.querySelector('style[data-href^="base-ui"]')).toBeNull();
  },
};

export const ServerMarkup: Story = {
  play: async ({ canvasElement, userEvent }) => {
    const element = (
      <Select
        label="Room"
        options={rooms}
        defaultValue="kitchen"
        name="room"
        description="Where the task is done."
        error="Choose a room."
      />
    );
    const html = renderToString(element);
    await expect(html).not.toContain('style=');
    await expect(html).not.toContain('<input');

    const host = document.createElement('div');
    host.innerHTML = html;
    canvasElement.append(host);
    const before = one(host, '[role="combobox"]');
    const label = one(host, '.ds-field__label');
    await expect(before).toHaveAttribute('aria-labelledby', label.id);
    await expect(before).toHaveAccessibleName('Room');
    await expect(
      before
        .getAttribute('aria-describedby')
        ?.split(' ')
        .map((id) => host.querySelector(`[id="${id}"]`)?.textContent)
    ).toEqual(['Where the task is done.', 'Choose a room.']);
    await expect(before).toHaveTextContent('Kitchen');
    await expect(before).toHaveAttribute('aria-invalid', 'true');
    await expect(before).toHaveAttribute('aria-expanded', 'false');
    await expect(before).toHaveAttribute('aria-haspopup', 'listbox');
    await expect(before).toHaveClass('ds-field__control', 'ds-select__trigger');
    const shape = box(before);

    const errors: unknown[] = [];
    const root = hydrateRoot(host, element, {
      onRecoverableError: (error) => errors.push(error),
    });
    await waitFor(() => expect(host.querySelector('input[name="room"]')).not.toBeNull());
    await expect(errors).toEqual([]);
    const after = one(host, '[role="combobox"]');
    await expect(after).toHaveAccessibleName('Room');
    await expect(after).toHaveTextContent('Kitchen');
    await expect(box(after).height).toBeCloseTo(shape.height, 0);
    await expect(box(after).width).toBeCloseTo(shape.width, 0);
    await userEvent.click(after);
    const list = await opened();
    await userEvent.click(within(list).getByRole('option', { name: 'Bathroom' }));
    await closed();
    await expect(after).toHaveTextContent('Bathroom');
    root.unmount();
    host.remove();

    const empty = renderToString(<Select label="Room" options={rooms} placeholder="Pick one" />);
    await expect(empty).not.toContain('style=');
    await expect(empty).toContain('data-placeholder=""');
    await expect(empty).toContain('Pick one');
    await expect(empty).not.toContain('aria-describedby');
    const chosen = renderToString(
      <Select label="Room" options={players} value="bea" defaultValue="ana" disabled />
    );
    await expect(chosen).toContain('Bea');
    await expect(chosen).not.toContain('Ana');
    await expect(chosen).toContain('disabled=""');
    await expect(chosen).toContain('ds-select__lead');
  },
};
