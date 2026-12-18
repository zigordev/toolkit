import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, fn, waitFor } from 'storybook/test';
import { Button } from '../button/button.tsx';
import { CodeInput } from './code-input.tsx';

const confirmed = fn();

const stack: CSSProperties = {
  display: 'grid',
  gap: 'var(--ds-space-4)',
};

const meta = {
  title: 'Components/CodeInput',
  component: CodeInput,
  args: {
    label: 'Code',
    name: 'code',
    required: true,
    description: 'We sent a six-digit code to ana@example.com.',
  },
  parameters: { layout: 'padded' },
  globals: { viewport: { value: 'phone', isRotated: false } },
  render: (args) => (
    <form
      aria-label="Check your email"
      style={stack}
      onSubmit={(event) => {
        event.preventDefault();
        confirmed(new FormData(event.currentTarget).get('code'));
      }}
    >
      <CodeInput {...args} />
      <Button type="submit">Confirm</Button>
    </form>
  ),
} satisfies Meta<typeof CodeInput>;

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

function frameOf(control: HTMLElement): HTMLElement {
  const frame = control.closest<HTMLElement>('.ds-code-input__frame');
  if (!frame) throw new Error('The control is not in a code input');
  return frame;
}

function boxesOf(control: HTMLElement): HTMLElement[] {
  return Array.from(frameOf(control).querySelectorAll<HTMLElement>('.ds-code-input__box'));
}

async function settled() {
  await document.fonts.ready;
  await waitFor(() => expect(document.getAnimations()).toHaveLength(0));
}

function advanceOf(control: HTMLElement): number {
  const style = getComputedStyle(control);
  const probe = document.createElement('span');
  probe.textContent = '0'.repeat(10);
  for (const property of ['font-family', 'font-size', 'font-weight', 'text-rendering']) {
    probe.style.setProperty(property, style.getPropertyValue(property));
  }
  probe.style.setProperty('position', 'absolute');
  probe.style.setProperty('white-space', 'pre');
  document.body.append(probe);
  const width = box(probe).width;
  probe.remove();
  return width / 10;
}

async function expectGeometry(control: HTMLElement, size: number, gap: number, digit: number) {
  await settled();
  const boxes = boxesOf(control);
  await expect(boxes).toHaveLength(6);
  let left = box(frameOf(control)).left;
  for (const cell of boxes) {
    await expect(box(cell).left).toBeCloseTo(left, 0);
    await expect(box(cell).width).toBe(size);
    await expect(box(cell).height).toBe(size + 8);
    left = box(cell).right + gap;
  }
  const frame = box(frameOf(control));
  await expect(frame.width).toBe(6 * size + 5 * gap);
  await expect(box(control).left).toBe(frame.left);
  await expect(box(control).top).toBe(frame.top);
  await expect(box(control).height).toBe(size + 8);
  await expect(box(control).width).toBe(frame.width + size);
  const style = getComputedStyle(control);
  await expect(style.fontFamily).toBe(tokenValue('font-family', '--ds-font-family-mono'));
  await expect(style.fontSize).toBe(`${digit}px`);
  await expect(style.textRendering).toBe('geometricprecision');
  const advance = advanceOf(control);
  await expect(advance).toBeCloseTo(digit * 0.6, 1);
  await expect(advance + Number.parseFloat(style.letterSpacing)).toBeCloseTo(size + gap, 1);
  await expect(Number.parseFloat(style.paddingLeft) + advance / 2).toBeCloseTo(size / 2, 1);
}

async function expectBoxes(control: HTMLElement, border: string, background: string) {
  for (const cell of boxesOf(control)) {
    const style = getComputedStyle(cell);
    await expect(style.borderTopColor).toBe(tokenColour(border));
    await expect(style.backgroundColor).toBe(tokenColour(background));
    await expect(style.borderTopLeftRadius).toBe(
      tokenValue('border-top-left-radius', '--ds-radius-field')
    );
  }
}

export const EmailCode: Story = {
  play: async ({ canvas, userEvent }) => {
    confirmed.mockClear();
    const code = canvas.getByRole('textbox', { name: 'Code' });
    await expect(code).toHaveAccessibleDescription('We sent a six-digit code to ana@example.com.');
    await expect(code).toHaveAttribute('type', 'text');
    await expect(code).toHaveAttribute('inputmode', 'numeric');
    await expect(code).toHaveAttribute('autocomplete', 'one-time-code');
    await expect(code).toHaveAttribute('pattern', '[0-9]{6}');
    await expect(code).toHaveAttribute('maxlength', '6');
    await expect(code).toHaveAttribute('spellcheck', 'false');
    await expect(code).not.toHaveAttribute('aria-invalid');
    await expectGeometry(code, 48, 8, 24);
    await expectBoxes(code, '--ds-color-border-field', '--ds-color-bg-field');
    await expect(getComputedStyle(code).backgroundColor).toBe('rgba(0, 0, 0, 0)');
    const third = box(boxesOf(code)[2] ?? code);
    await expect(document.elementFromPoint(third.left + 24, third.top + 28)).toBe(code);

    await userEvent.tab();
    await expect(code).toHaveFocus();
    await settled();
    await expect(getComputedStyle(code).outlineStyle).toBe('none');
    const ring = tokenColour('--ds-color-focus-ring');
    for (const cell of boxesOf(code)) {
      await expect(getComputedStyle(cell).borderTopColor).toBe(ring);
      await expect(getComputedStyle(cell).boxShadow).toBe(`${ring} 0px 0px 0px 1px inset`);
    }

    await userEvent.click(canvas.getByRole('button', { name: 'Confirm' }));
    await expect(confirmed).not.toHaveBeenCalled();
    await expect(code).toBeInvalid();

    await userEvent.type(code, '4829');
    await expect(code).toHaveValue('4829');
    await userEvent.click(canvas.getByRole('button', { name: 'Confirm' }));
    await expect(confirmed).not.toHaveBeenCalled();

    await userEvent.type(code, '137');
    await expect(code).toHaveValue('482913');
    await expect(code.scrollLeft).toBe(0);
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
    await userEvent.keyboard('{Backspace}');
    await expect(code).toHaveValue('48291');
    await userEvent.clear(code);
    await userEvent.paste('482913');
    await expect(code).toHaveValue('482913');
    await expect(code).toBeValid();
    await expectGeometry(code, 48, 8, 24);

    await userEvent.click(canvas.getByRole('button', { name: 'Confirm' }));
    await expect(confirmed).toHaveBeenCalledWith('482913');
  },
};

export const NamedByTheTitle: Story = {
  render: () => (
    <form aria-labelledby="check" style={stack}>
      <h1 id="check" style={{ margin: 0 }}>
        Check your email
      </h1>
      <CodeInput
        aria-labelledby="check"
        name="code"
        description="We sent a six-digit code to ana@example.com."
      />
      <Button type="submit">Confirm</Button>
    </form>
  ),
  play: async ({ canvas }) => {
    const code = canvas.getByRole('textbox', { name: 'Check your email' });
    await expect(code).toHaveAccessibleDescription('We sent a six-digit code to ana@example.com.');
    await expect(code.closest('.ds-code-input')?.querySelector('label')).toBeNull();
    await expectGeometry(code, 48, 8, 24);
  },
};

export const Expired: Story = {
  args: { defaultValue: '482913', error: 'That code has expired. Ask for a new one.' },
  play: async ({ canvas }) => {
    const code = canvas.getByRole('textbox', { name: 'Code' });
    await expect(code).toHaveValue('482913');
    await expect(code).toHaveAttribute('aria-invalid', 'true');
    await expect(code).toHaveAccessibleDescription(
      expect.stringContaining('That code has expired. Ask for a new one.')
    );
    const error = canvas.getByText('That code has expired. Ask for a new one.');
    await expect(error).toHaveClass('ds-field__error');
    await expect(getComputedStyle(error).color).toBe(tokenColour('--ds-color-danger-text'));
    await settled();
    await expectBoxes(code, '--ds-color-danger-border-strong', '--ds-color-bg-field');
  },
};

export const Disabled: Story = {
  args: { defaultValue: '4829', disabled: true },
  play: async ({ canvas, userEvent }) => {
    const code = canvas.getByRole('textbox', { name: 'Code' });
    await expect(code).toBeDisabled();
    await userEvent.type(code, '13');
    await expect(code).toHaveValue('4829');
    await settled();
    await expectBoxes(code, '--ds-color-border-subtle', '--ds-color-bg-disabled');
    await expect(getComputedStyle(code).color).toBe(tokenColour('--ds-color-fg-disabled'));
    await expect(getComputedStyle(code).cursor).toBe('not-allowed');
  },
};

export const OnANarrowScreen: Story = {
  render: (args) => (
    <div style={{ inlineSize: '18rem' }}>
      <CodeInput {...args} />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const code = canvas.getByRole('textbox', { name: 'Code' });
    await expectGeometry(code, 40, 4, 20);
    await userEvent.type(code, '482913');
    await expect(code).toHaveValue('482913');
    await expect(code.scrollLeft).toBe(0);
    const field = code.closest<HTMLElement>('.ds-code-input');
    if (!field) throw new Error('No field');
    await expect(box(frameOf(code)).right).toBeLessThanOrEqual(box(field).right);
  },
};

export const ServerMarkup: Story = {
  render: () => <p>The play function renders code inputs on the server.</p>,
  play: async () => {
    const markup = renderToStaticMarkup(
      <CodeInput
        label="Code"
        name="code"
        defaultValue="4829"
        description="We sent a six-digit code to ana@example.com."
        className="mine"
      />
    );
    await expect(markup).not.toContain('style=');
    await expect(markup).toContain('class="ds-field ds-code-input mine"');
    await expect(markup).toContain('<div class="ds-code-input__frame"><input');
    await expect(markup.match(/<span class="ds-code-input__box"><\/span>/g)).toHaveLength(6);
    for (const attribute of [
      'type="text"',
      'name="code"',
      'value="4829"',
      'maxLength="6"',
      'pattern="[0-9]{6}"',
      'spellCheck="false"',
    ]) {
      await expect(markup).toContain(attribute);
    }
    const plain = renderToStaticMarkup(<CodeInput aria-label="Code" error={false} />);
    await expect(plain).not.toContain('<label');
    await expect(plain).not.toContain('ds-field__description');
    await expect(plain).not.toContain('ds-field__error');
    await expect(plain).toContain('aria-label="Code"');
  },
};
