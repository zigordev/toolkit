import type { Meta, StoryObj } from '@storybook/react-vite';
import { type CSSProperties, useRef } from 'react';
import { expect, fn } from 'storybook/test';
import { Button } from '../button/button.tsx';
import { TextArea, TextField } from './text-field.tsx';

const stack: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--ds-space-4)',
  inlineSize: 'var(--ds-size-column-sm)',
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

const meta = {
  title: 'Components/TextField',
  component: TextField,
  args: { label: 'Title', name: 'title' },
  decorators: [
    (Story) => (
      <div style={stack}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TextField>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { onChange: fn() },
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: 'Title' });
    await expect(input).toHaveAttribute('name', 'title');
    await expect(input).not.toHaveAttribute('aria-invalid');
    await userEvent.type(input, 'Buy milk');
    await expect(input).toHaveValue('Buy milk');
    await expect(args.onChange).toHaveBeenCalled();
  },
};

export const WithDescription: Story = {
  args: { description: 'It shows in the list of notes.' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'Title' })).toHaveAccessibleDescription(
      'It shows in the list of notes.'
    );
  },
};

export const Invalid: Story = {
  args: { description: 'It shows in the list of notes.', error: 'Give the note a title.' },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Title' });
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input).toHaveAccessibleDescription(
      expect.stringContaining('Give the note a title.')
    );
    await expect(canvas.getByText('Give the note a title.')).toHaveClass('ds-field__error');
  },
};

export const WithALinkBesideTheLabel: Story = {
  render: () => (
    <>
      <TextField label="Email" name="email" type="email" autoComplete="off" />
      <div style={{ ...stack, inlineSize: 'var(--ds-size-column-lg)' }}>
        <TextField
          label="Password"
          labelEnd={<a href="#forgot">Forgot your password?</a>}
          name="password"
          type="password"
          autoComplete="off"
          description="At least 12 characters."
          error="Type your password."
        />
      </div>
      <TextArea label="Body" labelEnd="Optional" name="body" />
    </>
  ),
  play: async ({ canvas, userEvent }) => {
    const label = canvas.getByText('Password');
    const input = canvas.getByLabelText('Password');
    const link = canvas.getByRole('link', { name: 'Forgot your password?' });
    const description = canvas.getByText('At least 12 characters.');
    const error = canvas.getByText('Type your password.');
    await expect(input).toHaveAccessibleName('Password');
    await expect(box(link).right).toBeCloseTo(box(input).right, 0);
    await expect(box(label).left).toBeCloseTo(box(input).left, 0);
    await expect(box(link).bottom).toBeCloseTo(box(label).bottom, 0);
    await expect(box(input).top - box(label).bottom).toBeCloseTo(4, 0);
    await expect(box(description).top - box(input).bottom).toBeCloseTo(4, 0);
    await expect(box(error).top - box(description).bottom).toBeCloseTo(4, 0);
    await expect(getComputedStyle(link).color).toBe(tokenColour('--ds-color-accent-text'));
    await userEvent.click(canvas.getByRole('textbox', { name: 'Email' }));
    await userEvent.tab();
    await expect(input).toHaveFocus();
    await userEvent.tab();
    await expect(link).toHaveFocus();
    const note = canvas.getByText('Optional');
    await expect(box(note).right).toBeCloseTo(
      box(canvas.getByRole('textbox', { name: 'Body' })).right,
      0
    );
  },
};

export const ALongLinkBesideTheLabel: Story = {
  render: () => (
    <TextField
      label="Contraseña"
      labelEnd={<a href="#forgot">¿Has olvidado tu contraseña?</a>}
      name="password"
      type="password"
      autoComplete="off"
    />
  ),
  play: async ({ canvas }) => {
    const label = canvas.getByText('Contraseña');
    const input = canvas.getByLabelText('Contraseña');
    const link = canvas.getByRole('link', { name: '¿Has olvidado tu contraseña?' });
    await expect(label.scrollWidth).toBeLessThanOrEqual(label.clientWidth);
    await expect(box(link).left).toBeGreaterThan(box(label).right);
    await expect(box(link).right).toBeLessThanOrEqual(box(input).right + 1);
    await expect(box(link).height).toBeGreaterThan(box(label).height);
    await expect(box(link).bottom).toBeCloseTo(box(label).bottom, 0);
  },
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: 'Kept as it is' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'Title' })).toBeDisabled();
  },
};

export const Types: Story = {
  render: () => (
    <>
      <TextField label="Email" name="email" type="email" autoComplete="email" />
      <TextField label="Password" name="password" type="password" autoComplete="current-password" />
      <TextField label="Search the notes" name="q" type="search" placeholder="Milk" />
    </>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'Email' })).toHaveAttribute('type', 'email');
    await expect(canvas.getByLabelText('Password')).toHaveAttribute('type', 'password');
    await expect(canvas.getByRole('searchbox', { name: 'Search the notes' })).toHaveAttribute(
      'placeholder',
      'Milk'
    );
  },
};

function Focusable() {
  const input = useRef<HTMLInputElement>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  return (
    <>
      <TextField label="Title" name="title" ref={input} />
      <TextArea label="Body" name="body" ref={area} />
      <Button variant="outline" tone="neutral" onClick={() => input.current?.focus()}>
        Focus the title
      </Button>
      <Button variant="outline" tone="neutral" onClick={() => area.current?.focus()}>
        Focus the body
      </Button>
    </>
  );
}

export const PassesItsRef: Story = {
  render: () => <Focusable />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Focus the title' }));
    await expect(canvas.getByRole('textbox', { name: 'Title' })).toHaveFocus();
    await userEvent.click(canvas.getByRole('button', { name: 'Focus the body' }));
    await expect(canvas.getByRole('textbox', { name: 'Body' })).toHaveFocus();
  },
};
