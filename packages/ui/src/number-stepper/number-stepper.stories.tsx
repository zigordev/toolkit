import type { Decorator, Meta, StoryContext, StoryObj } from '@storybook/react-vite';
import { type CSSProperties, useState } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { expect, fireEvent, fn, spyOn, waitFor, within } from 'storybook/test';
import { Button } from '../button/button.tsx';
import { Card } from '../card/card.tsx';
import { List, ListRow } from '../list/list.tsx';
import { NumberStepper } from './number-stepper.tsx';

const change = fn();
const commit = fn();
const submitted = fn();

const column: CSSProperties = {
  inlineSize: 'var(--ds-size-column-lg)',
  maxInlineSize: '100%',
  padding: 'var(--ds-space-4)',
};

const stack: CSSProperties = {
  display: 'grid',
  gap: 'var(--ds-space-4)',
  justifyItems: 'start',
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

function tokenLength(token: string): number {
  const probe = document.createElement('div');
  probe.style.setProperty('inline-size', `var(${token})`);
  document.body.append(probe);
  const length = probe.getBoundingClientRect().width;
  probe.remove();
  return length;
}

function onATouchScreen(): boolean {
  return window.matchMedia('(pointer: coarse)').matches;
}

function box(element: Element): DOMRect {
  return element.getBoundingClientRect();
}

function selected(input: HTMLInputElement): string {
  return input.value.slice(input.selectionStart ?? 0, input.selectionEnd ?? 0);
}

async function pressAsInSafari(input: HTMLInputElement, at: number): Promise<void> {
  await fireEvent.mouseDown(input);
  input.focus();
  await fireEvent.mouseUp(input);
  input.setSelectionRange(at, at);
  await fireEvent.click(input);
}

function pause(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

function one(root: ParentNode, selector: string): HTMLElement {
  const element = root.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`Nothing matches ${selector}`);
  return element;
}

const meta = {
  title: 'Components/NumberStepper',
  component: NumberStepper,
  args: {
    label: 'Juegos to win',
    decrementLabel: 'One juego fewer',
    incrementLabel: 'One juego more',
    defaultValue: 3,
    min: 1,
    max: 9,
    name: 'juegos',
    onValueChange: change,
    onValueCommitted: commit,
  },
  parameters: { layout: 'padded' },
  decorators: [inColumn],
  beforeEach: () => {
    change.mockClear();
    commit.mockClear();
    submitted.mockClear();
  },
} satisfies Meta<typeof NumberStepper>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Plain: Story = {
  play: async ({ canvas, canvasElement }) => {
    const group = canvas.getByRole('group', { name: 'Juegos to win' });
    const input = canvas.getByRole('textbox', { name: 'Juegos to win' });
    await expect(group.tagName).toBe('FIELDSET');
    await expect(group.contains(input)).toBe(true);
    await expect(getComputedStyle(group).borderTopWidth).toBe('0px');
    await expect(getComputedStyle(group).paddingTop).toBe('0px');
    await expect(input).toHaveValue('3');
    await expect(input).toHaveAttribute('inputmode', 'numeric');
    await expect(input).not.toHaveAttribute('aria-roledescription');
    await expect(canvasElement.querySelector('input[name="juegos"]')).toHaveValue(3);

    const less = canvas.getByRole('button', { name: 'One juego fewer' });
    const more = canvas.getByRole('button', { name: 'One juego more' });
    for (const button of [less, more]) {
      await expect(button).toHaveClass('ds-button');
      await expect(button).toHaveAttribute('data-variant', 'outline');
      await expect(button).toHaveAttribute('data-tone', 'neutral');
      await expect(button).toHaveAttribute('tabindex', '-1');
      await expect(button.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
      await expect(box(button).height).toBeCloseTo(
        tokenLength(onATouchScreen() ? '--ds-size-control-lg' : '--ds-size-control-md'),
        0
      );
      await expect(box(button).width).toBeCloseTo(box(button).height, 0);
    }

    const text = getComputedStyle(input);
    await expect(text.fontSize).toBe(`${tokenLength('--ds-font-size-xl')}px`);
    await expect(text.fontWeight).toBe('700');
    await expect(text.fontVariantNumeric).toBe('tabular-nums');
    await expect(text.textAlign).toBe('center');
    await expect(box(input).width).toBe(tokenLength('--ds-size-control-lg'));
    await expect(text.paddingInline).toBe('0px');
    await expect(text.color).toBe(tokenColour('--ds-color-fg-default'));
    await expect(text.backgroundColor).toBe('rgba(0, 0, 0, 0)');
    await expect(text.borderTopWidth).toBe('0px');
    await expect(box(input).width).toBeGreaterThanOrEqual(tokenLength('--ds-size-control-lg') - 1);
    await expect(box(less).right).toBeLessThan(box(input).left);
    await expect(box(input).right).toBeLessThan(box(more).left);
    await expect(box(input).top + box(input).height / 2).toBeCloseTo(
      box(less).top + box(less).height / 2,
      0
    );
  },
};

export const StepWithTheButtons: Story = {
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole<HTMLInputElement>('textbox', { name: 'Juegos to win' });
    await userEvent.click(canvas.getByRole('button', { name: 'One juego more' }));
    await expect(input).toHaveValue('4');
    await expect(input).toHaveFocus();
    await expect(selected(input)).toBe('');
    await expect(input.selectionStart).toBe(1);
    await expect(change).toHaveBeenLastCalledWith(4);
    await expect(commit).toHaveBeenLastCalledWith(4);
    await userEvent.click(canvas.getByRole('button', { name: 'One juego fewer' }));
    await userEvent.click(canvas.getByRole('button', { name: 'One juego fewer' }));
    await expect(input).toHaveValue('2');
    await expect(change).toHaveBeenLastCalledWith(2);
  },
};

export const TypeOverTheNumber: Story = {
  args: { defaultValue: 120, max: 999 },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole<HTMLInputElement>('textbox', { name: 'Juegos to win' });
    for (const offset of [0, 1, 3]) {
      await userEvent.pointer({ keys: '[MouseLeft]', target: input, offset });
      await expect(input).toHaveFocus();
      await expect(selected(input)).toBe('120');
      input.blur();
      await pressAsInSafari(input, offset);
      await expect(selected(input)).toBe('120');
      input.blur();
    }

    await userEvent.pointer({ keys: '[MouseLeft]', target: input, offset: 3 });
    await userEvent.keyboard('25');
    await expect(input).toHaveValue('25');
    await expect(change).toHaveBeenLastCalledWith(25);

    await userEvent.pointer({ keys: '[MouseLeft]', target: input, offset: 1 });
    await expect(selected(input)).toBe('');
    await expect(input.selectionStart).toBe(1);
    await userEvent.keyboard('7');
    await expect(input).toHaveValue('275');
    input.blur();

    await userEvent.pointer([
      { keys: '[MouseLeft>]', target: input, offset: 0 },
      { target: input, offset: 2 },
      { keys: '[/MouseLeft]' },
    ]);
    await expect(selected(input)).toBe('27');
    await userEvent.keyboard('3');
    await expect(input).toHaveValue('35');
  },
};

export const TypeOverTheNumberWithAFinger: Story = {
  args: { defaultValue: 120, max: 999 },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole<HTMLInputElement>('textbox', { name: 'Juegos to win' });
    await userEvent.pointer({ keys: '[TouchA]', target: input, offset: 3 });
    await userEvent.keyboard('25');
    await expect(input).toHaveValue('25');
    input.blur();

    await userEvent.pointer({ keys: '[TouchA]', target: input, offset: 2 });
    await fireEvent.pointerDown(input, { pointerType: 'touch' });
    await expect(selected(input)).toBe('25');

    await pause(600);
    await fireEvent.pointerDown(input, { pointerType: 'mouse' });
    await expect(selected(input)).toBe('25');
    await fireEvent.pointerDown(input, { pointerType: 'touch' });
    await expect(selected(input)).toBe('');
    await fireEvent.pointerCancel(input, { pointerType: 'touch' });
    await expect(selected(input)).toBe('25');

    await userEvent.pointer({ keys: '[TouchA]', target: input, offset: 1 });
    await userEvent.keyboard('7');
    await expect(input).toHaveValue('275');
  },
};

export const FocusWithoutAPress: Story = {
  args: { defaultValue: 120, max: 999 },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole<HTMLInputElement>('textbox', { name: 'Juegos to win' });
    await userEvent.tab();
    await expect(input).toHaveFocus();
    await expect(selected(input)).toBe('120');
    await userEvent.keyboard('{ArrowLeft}');
    await expect(selected(input)).toBe('');

    await fireEvent.focusOut(input);
    await fireEvent.focusIn(input);
    await expect(selected(input)).toBe('');

    input.blur();
    input.focus();
    await expect(selected(input)).toBe('120');
  },
};

function PriceIn({
  languages,
  ...props
}: Parameters<typeof NumberStepper>[0] & { languages: readonly string[] }) {
  return (
    <div style={stack}>
      {languages.map((locale) => (
        <NumberStepper key={locale} {...props} label={`Price in ${locale}`} locale={locale} />
      ))}
    </div>
  );
}

const price = {
  defaultValue: 9.5,
  min: 0,
  max: 9_999_999,
  step: 0.5,
  format: { style: 'currency', currency: 'EUR' },
} as const;

interface Entry {
  readonly locale: string;
  readonly text: string;
  readonly number: number;
  readonly left: string;
}

async function enterEach(
  { canvas, userEvent }: Pick<StoryContext, 'canvas' | 'userEvent'>,
  how: 'keyboard' | 'paste',
  entries: readonly Entry[]
): Promise<void> {
  for (const { locale, text, number, left } of entries) {
    const input = canvas.getByRole<HTMLInputElement>('textbox', { name: `Price in ${locale}` });
    await userEvent.tripleClick(input);
    await userEvent[how](text);
    await expect(input).toHaveValue(text);
    await expect(input.selectionStart).toBe(text.length);
    await expect(change).toHaveBeenLastCalledWith(number);
    await userEvent.tab();
    await expect(input).toHaveValue(left);
  }
}

export const TypeEitherDecimalSign: Story = {
  args: price,
  render: (args) => <PriceIn {...args} languages={['en', 'es']} />,
  play: async ({ canvas, userEvent }) => {
    for (const { locale, text, left } of [
      { locale: 'en', text: '12.5', left: '€12.50' },
      { locale: 'en', text: '12,5', left: '€12.50' },
      { locale: 'es', text: '12,5', left: '12,50\u00a0€' },
      { locale: 'es', text: '12.5', left: '12,50\u00a0€' },
    ]) {
      const input = canvas.getByRole<HTMLInputElement>('textbox', { name: `Price in ${locale}` });
      await userEvent.tripleClick(input);
      change.mockClear();
      await userEvent.keyboard(text);
      await expect(input).toHaveValue(text);
      await expect(change.mock.calls.map(([number]) => number)).toEqual([1, 12, 12, 12.5]);
      await userEvent.tab();
      await expect(input).toHaveValue(left);
      await expect(commit).toHaveBeenLastCalledWith(12.5);
    }
  },
};

export const TypeAThousand: Story = {
  args: price,
  render: (args) => <PriceIn {...args} languages={['en', 'es']} />,
  play: async (context) => {
    await enterEach(context, 'keyboard', [
      { locale: 'en', text: '1,000', number: 1000, left: '€1,000.00' },
      { locale: 'en', text: '01,000', number: 1000, left: '€1,000.00' },
      { locale: 'en', text: '1,234.5', number: 1234.5, left: '€1,234.50' },
      { locale: 'en', text: '1.234,5', number: 1234.5, left: '€1,234.50' },
      { locale: 'en', text: '1,234,567', number: 1_234_567, left: '€1,234,567.00' },
      { locale: 'es', text: '1.000', number: 1000, left: '1000,00\u00a0€' },
      { locale: 'es', text: '12.345,5', number: 12_345.5, left: '12.345,50\u00a0€' },
      { locale: 'es', text: '12,345.5', number: 12_345.5, left: '12.345,50\u00a0€' },
    ]);
  },
};

export const TypeThreeDecimals: Story = {
  args: price,
  render: (args) => <PriceIn {...args} languages={['en', 'es', 'de-CH']} />,
  play: async (context) => {
    await enterEach(context, 'keyboard', [
      { locale: 'en', text: '0,500', number: 0.5, left: '€0.50' },
      { locale: 'en', text: ',500', number: 0.5, left: '€0.50' },
      { locale: 'en', text: '1234,500', number: 1234.5, left: '€1,234.50' },
      { locale: 'es', text: '0.500', number: 0.5, left: '0,50\u00a0€' },
      { locale: 'de-CH', text: '1,250', number: 1.25, left: 'EUR\u00a01.25' },
    ]);
  },
};

export const PasteEitherDecimalSign: Story = {
  args: price,
  render: (args) => <PriceIn {...args} languages={['en', 'es', 'en-ES', 'en-IN', 'de-AT']} />,
  play: async (context) => {
    await enterEach(context, 'paste', [
      { locale: 'en', text: '12,5', number: 12.5, left: '€12.50' },
      { locale: 'en', text: '12,5,', number: 12.5, left: '€12.50' },
      { locale: 'en', text: '1.234,50 €', number: 1234.5, left: '€1,234.50' },
      { locale: 'en', text: '€1,000', number: 1000, left: '€1,000.00' },
      { locale: 'es', text: '€12.50', number: 12.5, left: '12,50\u00a0€' },
      { locale: 'es', text: '1.000 €', number: 1000, left: '1000,00\u00a0€' },
      { locale: 'en-ES', text: '€12.50', number: 12.5, left: '€12.50' },
      { locale: 'en-IN', text: '1,00,000', number: 100_000, left: '€1,00,000.00' },
      { locale: 'de-AT', text: '1.000', number: 1000, left: '€\u00a01.000,00' },
    ]);
  },
};

export const TypeAYear: Story = {
  args: { defaultValue: 2000, min: 0, max: 3000, locale: 'en', format: { useGrouping: false } },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole<HTMLInputElement>('textbox', { name: 'Juegos to win' });
    await userEvent.tripleClick(input);
    await userEvent.keyboard('2,026');
    await expect(change).toHaveBeenLastCalledWith(2026);
    await userEvent.tab();
    await expect(input).toHaveValue('2026');
  },
};

export const PutADecimalSignInside: Story = {
  args: { defaultValue: 7, min: 0, max: 999, step: 0.5, locale: 'en' },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole<HTMLInputElement>('textbox', { name: 'Juegos to win' });
    await userEvent.tripleClick(input);
    await userEvent.keyboard('125{ArrowLeft},');
    await expect(input).toHaveValue('12,5');
    await expect(input.selectionStart).toBe(3);
    await expect(change).toHaveBeenLastCalledWith(12.5);

    await fireEvent.input(input, { target: { value: '12,5 ' } });
    await expect(input).toHaveValue('12,5');

    await userEvent.tab();
    await expect(input).toHaveValue('12.5');
  },
};

export const StepFromATypedDecimal: Story = {
  args: { defaultValue: 7, min: 0, max: 999, step: 0.5, locale: 'en' },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole<HTMLInputElement>('textbox', { name: 'Juegos to win' });
    await userEvent.tripleClick(input);
    await userEvent.keyboard('12,5{ArrowUp}');
    await expect(input).toHaveValue('13');
    await expect(change).toHaveBeenLastCalledWith(13);

    await userEvent.tripleClick(input);
    await userEvent.keyboard('12,5');
    await userEvent.click(canvas.getByRole('button', { name: 'One juego fewer' }));
    await expect(input).toHaveValue('12');
    await expect(change).toHaveBeenLastCalledWith(12);
  },
};

export const EditTheShownThousand: Story = {
  args: { defaultValue: 1234, min: 0, max: 99_999, step: 0.5, locale: 'en' },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole<HTMLInputElement>('textbox', { name: 'Juegos to win' });
    await userEvent.click(input);
    await userEvent.keyboard('{ArrowRight}{Backspace}');
    await expect(input).toHaveValue('1,23');
    await expect(change).toHaveBeenLastCalledWith(123);
    await userEvent.keyboard('95');
    await expect(change).toHaveBeenLastCalledWith(12_395);
    await userEvent.keyboard(',5');
    await expect(input).toHaveValue('1,2395,5');
    await expect(change).toHaveBeenLastCalledWith(12_395.5);
    await userEvent.tab();
    await expect(input).toHaveValue('12,395.5');

    await userEvent.click(input);
    input.setSelectionRange(1, input.value.length);
    await userEvent.keyboard(',5');
    await expect(input).toHaveValue('1,5');
    await expect(change).toHaveBeenLastCalledWith(1.5);
  },
};

function widthOf(text: string, input: HTMLInputElement): number {
  const { fontFamily, fontSize, fontVariantNumeric, fontWeight } = getComputedStyle(input);
  const probe = document.createElement('span');
  Object.assign(probe.style, { fontFamily, fontSize, fontVariantNumeric, fontWeight });
  probe.style.whiteSpace = 'pre';
  probe.textContent = text;
  document.body.append(probe);
  const { width } = box(probe);
  probe.remove();
  return width;
}

function roomFor(input: HTMLInputElement, ...texts: readonly string[]): number {
  const widest = Math.max(...texts.map((text) => widthOf(text, input)));
  return Math.max(tokenLength('--ds-size-control-lg'), widest + 2 * tokenLength('--ds-space-1'));
}

export const ShowTheWholeNumber: Story = {
  args: { ...price, locale: 'en' },
  render: (args) => (
    <div style={{ display: 'grid', gridTemplateColumns: '0', gap: 'var(--ds-space-4)' }}>
      <NumberStepper {...args} label="Price" />
      <NumberStepper {...args} label="Small price" size="sm" />
      <NumberStepper {...args} label="Any price" defaultValue={null} placeholder="Any price" />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await document.fonts.ready;
    for (const label of ['Price', 'Small price', 'Any price']) {
      const input = canvas.getByRole<HTMLInputElement>('textbox', { name: label });
      input.style.setProperty('field-sizing', 'fixed');
      await expect(box(input).width).toBeCloseTo(
        roomFor(input, input.value || input.placeholder),
        0
      );
      for (const [text, whole] of [
        ['9', '€9.00'],
        ['1234567.5', '€1,234,567.50'],
        ['12.500000', '€12.50'],
      ] as const) {
        await userEvent.tripleClick(input);
        await userEvent.keyboard(text);
        await expect(input).toHaveValue(text);
        await expect(box(input).width).toBeCloseTo(roomFor(input, text, whole), 0);
        await expect(input.scrollWidth).toBe(input.clientWidth);
        await userEvent.tab();
        await expect(input).toHaveValue(whole);
        await expect(box(input).width).toBeCloseTo(roomFor(input, whole), 0);
        await expect(input.scrollWidth).toBe(input.clientWidth);
      }
      const group = canvas.getByRole('group', { name: label });
      const more = within(group).getByRole('button', { name: 'One juego more' });
      await expect(box(input).right).toBeLessThan(box(more).left);
      for (const twin of ['::before', '::after']) {
        const field = one(group, '.ds-number-stepper__field');
        await expect(getComputedStyle(field, twin).visibility).toBe('hidden');
      }
    }
  },
};

export const PressAButtonAfterTyping: Story = {
  args: { ...price, locale: 'en' },
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--ds-space-4)' }}>
      {(['start', 'end'] as const).map((edge) => (
        <div key={edge} style={{ display: 'flex', justifyContent: edge }}>
          <NumberStepper {...args} label={`Price at the ${edge}`} />
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await document.fonts.ready;
    for (const { edge, name, text, number } of [
      { edge: 'end', name: 'One juego fewer', text: '12.5', number: 12 },
      { edge: 'start', name: 'One juego more', text: '12.5', number: 13 },
      { edge: 'end', name: 'One juego fewer', text: '12.500000', number: 12 },
      { edge: 'start', name: 'One juego more', text: '12.500000', number: 13 },
    ]) {
      const group = canvas.getByRole('group', { name: `Price at the ${edge}` });
      const input = within(group).getByRole<HTMLInputElement>('textbox');
      const button = within(group).getByRole('button', { name });
      await userEvent.tripleClick(input);
      await userEvent.keyboard(text);
      const { left } = box(button);
      const places: number[] = [];
      for (const type of ['pointerup', 'mouseup']) {
        button.addEventListener(type, () => places.push(box(button).left), { once: true });
      }
      await userEvent.pointer({ keys: '[TouchA]', target: button });
      await expect(places).toEqual([expect.closeTo(left, 1), expect.closeTo(left, 1)]);
      await expect(input).not.toHaveFocus();
      await expect(change).toHaveBeenLastCalledWith(number);
    }
    for (const input of canvas.getAllByRole<HTMLInputElement>('textbox')) {
      const room = roomFor(input, input.value);
      await waitFor(() => expect(box(input).width).toBeCloseTo(room, 0));
    }
  },
};

export const AtTheLimits: Story = {
  args: { defaultValue: 1, min: 1, max: 3 },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: 'Juegos to win' });
    const less = canvas.getByRole('button', { name: 'One juego fewer' });
    const more = canvas.getByRole('button', { name: 'One juego more' });
    await expect(less).toBeDisabled();
    await expect(getComputedStyle(less).color).toBe(tokenColour('--ds-color-fg-disabled'));
    await expect(more).toBeEnabled();

    await userEvent.click(more);
    await userEvent.click(more);
    await expect(input).toHaveValue('3');
    await expect(more).toBeDisabled();
    await expect(less).toBeEnabled();
    await expect(change).toHaveBeenCalledTimes(2);
  },
};

export const WithTheKeyboard: Story = {
  args: { max: 20 },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: 'Juegos to win' });
    await userEvent.tab();
    await expect(input).toHaveFocus();
    await expect(getComputedStyle(input).outlineColor).toBe(tokenColour('--ds-color-focus-ring'));
    await expect(getComputedStyle(input).outlineStyle).toBe('solid');

    await userEvent.keyboard('{ArrowUp}');
    await expect(input).toHaveValue('4');
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    await expect(input).toHaveValue('2');
    await userEvent.keyboard('{Shift>}{ArrowUp}{/Shift}');
    await expect(input).toHaveValue('12');
    await userEvent.keyboard('{Alt>}{ArrowUp}{/Alt}');
    await expect(input).toHaveValue('13');
    await userEvent.keyboard('{End}');
    await expect(input).toHaveValue('20');
    await userEvent.keyboard('{Home}');
    await expect(input).toHaveValue('1');

    commit.mockClear();
    await userEvent.tripleClick(input);
    await userEvent.keyboard('7');
    await expect(input).toHaveValue('7');
    await userEvent.tab();
    await expect(input).not.toHaveFocus();
    await expect(commit).toHaveBeenLastCalledWith(7);

    await userEvent.tripleClick(input);
    await userEvent.keyboard('2.6');
    await userEvent.tab();
    await expect(input).toHaveValue('3');
    await expect(commit).toHaveBeenLastCalledWith(3);

    await userEvent.tripleClick(input);
    await userEvent.keyboard('99');
    await userEvent.tab();
    await expect(input).toHaveValue('20');
  },
};

export const NothingChosenYet: Story = {
  args: {
    label: 'Scotland goals',
    decrementLabel: 'One goal less',
    incrementLabel: 'One goal more',
    defaultValue: null,
    min: 0,
    max: 20,
    name: 'scotland',
    placeholder: '–',
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: 'Scotland goals' });
    await expect(input).toHaveValue('');
    await expect(input).toHaveAttribute('placeholder', '–');
    await expect(getComputedStyle(input, '::placeholder').color).toBe(
      tokenColour('--ds-color-fg-muted')
    );
    await expect(canvasElement.querySelector('input[name="scotland"]')).toHaveValue(null);

    await userEvent.click(input);
    await userEvent.keyboard('4');
    await expect(input).toHaveValue('4');
    await expect(change).toHaveBeenLastCalledWith(4);
    await userEvent.keyboard('{Backspace}');
    await expect(input).toHaveValue('');
    await expect(change).toHaveBeenLastCalledWith(null);

    await userEvent.click(canvas.getByRole('button', { name: 'One goal more' }));
    await expect(input).toHaveValue('0');
    await expect(change).toHaveBeenLastCalledWith(0);
    await userEvent.click(canvas.getByRole('button', { name: 'One goal more' }));
    await expect(input).toHaveValue('1');
    await expect(canvasElement.querySelector('input[name="scotland"]')).toHaveValue(1);
  },
};

export const SmallInARow: Story = {
  args: {
    label: "Ana's share",
    decrementLabel: 'Less for Ana',
    incrementLabel: 'More for Ana',
    size: 'sm',
    defaultValue: 40,
    min: 0,
    max: 100,
    step: 5,
    format: { style: 'unit', unit: 'percent' },
    locale: 'en',
    name: 'ana',
  },
  render: (args) => (
    <Card>
      <List>
        <ListRow title="Ana" end={<NumberStepper {...args} />} />
        <ListRow title="Ben" end={<NumberStepper {...args} label="Ben's share" />} />
      </List>
    </Card>
  ),
  play: async ({ canvas, userEvent }) => {
    const [ana] = canvas.getAllByRole('textbox', { name: "Ana's share" });
    if (!ana) throw new Error('No stepper for Ana');
    await expect(ana).toHaveValue('40%');
    const text = getComputedStyle(ana);
    await expect(text.fontSize).toBe(`${tokenLength('--ds-font-size-field')}px`);
    await expect(text.fontWeight).toBe('600');
    const [more] = canvas.getAllByRole('button', { name: 'More for Ana' });
    if (!more) throw new Error('No button for Ana');
    await expect(box(more).height).toBeCloseTo(
      tokenLength(onATouchScreen() ? '--ds-size-control-md' : '--ds-size-control-sm'),
      0
    );

    await userEvent.click(more);
    await expect(ana).toHaveValue('45%');
    await expect(change).toHaveBeenLastCalledWith(45);
    await expect(box(ana).width).toBeGreaterThanOrEqual(ana.scrollWidth);
  },
};

function HeldByTheApp(props: Parameters<typeof NumberStepper>[0]) {
  const [juegos, setJuegos] = useState<number | null>(3);
  return (
    <div style={stack}>
      <NumberStepper
        {...props}
        defaultValue={undefined}
        value={juegos}
        onValueChange={(next) => {
          change(next);
          setJuegos(next);
        }}
      />
      <output aria-label="Held">{juegos === null ? 'none' : juegos}</output>
      <Button variant="outline" tone="neutral" onClick={() => setJuegos(5)}>
        Five
      </Button>
    </div>
  );
}

export const HeldByTheApp_: Story = {
  name: 'Held by the app',
  render: (args) => <HeldByTheApp {...args} />,
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: 'Juegos to win' });
    const held = canvas.getByLabelText('Held');
    await userEvent.click(canvas.getByRole('button', { name: 'One juego more' }));
    await expect(held).toHaveTextContent('4');
    await expect(input).toHaveValue('4');
    await userEvent.click(canvas.getByRole('button', { name: 'Five' }));
    await expect(input).toHaveValue('5');
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: 'Juegos to win' });
    await expect(input).toBeDisabled();
    await expect(getComputedStyle(input).color).toBe(tokenColour('--ds-color-fg-disabled'));
    for (const name of ['One juego fewer', 'One juego more']) {
      const button = canvas.getByRole('button', { name });
      await expect(button).toBeDisabled();
      await userEvent.click(button);
    }
    await expect(input).toHaveValue('3');
    await expect(change).not.toHaveBeenCalled();
  },
};

export const ReadOnly: Story = {
  args: { readOnly: true },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole<HTMLInputElement>('textbox', { name: 'Juegos to win' });
    await expect(input).toHaveAttribute('readonly');
    for (const name of ['One juego fewer', 'One juego more']) {
      const button = canvas.getByRole('button', { name });
      await expect(button).toHaveAttribute('aria-disabled', 'true');
      await expect(getComputedStyle(button).color).toBe(tokenColour('--ds-color-fg-disabled'));
      await userEvent.click(button);
    }
    await userEvent.click(input);
    await expect(input).toHaveFocus();
    await expect(selected(input)).toBe('');
    await userEvent.keyboard('{ArrowUp}8');
    await expect(input).toHaveValue('3');
    await expect(getComputedStyle(input).backgroundColor).toBe('rgba(0, 0, 0, 0)');
    await expect(change).not.toHaveBeenCalled();
  },
};

export const InACard: Story = {
  render: (args) => (
    <form
      style={stack}
      onSubmit={(event) => {
        event.preventDefault();
        submitted(Object.fromEntries(new FormData(event.currentTarget)));
      }}
    >
      <Card title={<h2>Juegos to win</h2>} end={<NumberStepper {...args} />}>
        As in the group's last partida.
      </Card>
      <Button type="submit">Start</Button>
    </form>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'One juego more' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Start' }));
    await expect(submitted).toHaveBeenCalledWith({ juegos: '4' });
  },
};

export const OnAPhone: Story = {
  globals: { viewport: { value: 'phone', isRotated: false } },
  args: {
    label: 'Points for the exact score',
    decrementLabel: 'One point less',
    incrementLabel: 'One point more',
    defaultValue: 120,
    min: 0,
    max: 999,
  },
  render: (args) => (
    <Card>
      <List>
        <ListRow
          title="Points for the exact score, when both teams scored"
          end={<NumberStepper {...args} />}
        />
      </List>
    </Card>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Points for the exact score' });
    await expect(input).toHaveValue('120');
    await expect(box(input).width).toBeGreaterThanOrEqual(input.scrollWidth);
    const group = canvas.getByRole('group', { name: 'Points for the exact score' });
    const row = group.closest('.ds-list-row');
    if (!row) throw new Error('The stepper is not in a row');
    await expect(box(group).right).toBeLessThanOrEqual(box(row).right);
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  },
};

export const ServerMarkup: Story = {
  play: async ({ canvasElement, userEvent }) => {
    const element = (
      <NumberStepper
        label="Juegos to win"
        decrementLabel="One juego fewer"
        incrementLabel="One juego more"
        defaultValue={3}
        min={1}
        max={9}
        name="juegos"
      />
    );
    const html = renderToString(element);
    await expect(html).not.toContain('style=');
    await expect(html).not.toContain('name="juegos"');
    await expect(html).not.toContain('aria-roledescription');

    const host = document.createElement('div');
    host.innerHTML = html;
    canvasElement.append(host);
    const before = one(host, 'input');
    await expect(before).toHaveAccessibleName('Juegos to win');
    await expect(before).toHaveValue('3');
    await expect(before).toHaveAttribute('readonly');
    await expect(one(host, 'fieldset')).toHaveAccessibleName('Juegos to win');
    const group = box(one(host, '.ds-number-stepper'));

    const errors: unknown[] = [];
    const root = hydrateRoot(host, element, {
      onRecoverableError: (error) => errors.push(error),
    });
    await waitFor(() => expect(host.querySelector('input[name="juegos"]')).not.toBeNull());
    await expect(errors).toEqual([]);
    const after = one(host, '.ds-number-stepper__input');
    await expect(after).toHaveAccessibleName('Juegos to win');
    await expect(after).not.toHaveAttribute('readonly');
    await expect(box(one(host, '.ds-number-stepper')).width).toBeCloseTo(group.width, 0);
    await expect(box(one(host, '.ds-number-stepper')).height).toBeCloseTo(group.height, 0);
    const more = host.querySelector<HTMLElement>('[aria-label="One juego more"]');
    if (!more) throw new Error('No increment button');
    await userEvent.click(more);
    await expect(after).toHaveValue('4');
    root.unmount();
    host.remove();

    const atTheEnds = renderToString(
      <NumberStepper
        label="Juegos to win"
        decrementLabel="One juego fewer"
        incrementLabel="One juego more"
        value={9}
        defaultValue={1}
        min={1}
        max={9}
      />
    );
    await expect(atTheEnds).toContain('value="9"');
    await expect(atTheEnds.match(/disabled=""/g)).toHaveLength(1);
    const empty = renderToString(
      <NumberStepper
        label="Scotland goals"
        decrementLabel="One goal less"
        incrementLabel="One goal more"
        placeholder="–"
        disabled
        size="sm"
      />
    );
    await expect(empty).toContain('value=""');
    await expect(empty).toContain('placeholder="–"');
    await expect(empty.match(/disabled=""/g)).toHaveLength(3);
    await expect(empty).toContain('data-size="sm"');
    const spanish = renderToString(
      <NumberStepper
        label="Puntos"
        decrementLabel="Un punto menos"
        incrementLabel="Un punto más"
        defaultValue={12000}
        locale="es"
        step={0.5}
      />
    );
    await expect(spanish).toContain('value="12.000"');
    const fixed = renderToString(
      <NumberStepper
        label="Juegos to win"
        decrementLabel="One juego fewer"
        incrementLabel="One juego more"
        defaultValue={3}
        readOnly
      />
    );
    await expect(fixed.match(/aria-disabled="true"/g)).toHaveLength(2);
    await expect(fixed).not.toContain('disabled=""');
  },
};

export const ServerMarkupInAnotherLanguage: Story = {
  play: async ({ canvasElement }) => {
    const complaint = spyOn(console, 'error');
    const stepper = (locale: string) => (
      <NumberStepper
        label="Points"
        decrementLabel="One point less"
        incrementLabel="One point more"
        defaultValue={12_345.5}
        step={0.5}
        locale={locale}
      />
    );
    const host = document.createElement('div');
    host.innerHTML = renderToString(stepper('es'));
    canvasElement.append(host);
    await document.fonts.ready;
    const still = one(host, 'input') as HTMLInputElement;
    still.style.setProperty('field-sizing', 'fixed');
    await expect(still).toHaveValue('12.345,5');
    await expect(box(still).width).toBeCloseTo(roomFor(still, '12.345,5'), 0);
    still.removeAttribute('style');

    const root = hydrateRoot(host, stepper('en'));
    await waitFor(() => expect(one(host, 'input')).toHaveValue('12,345.5'));
    const live = one(host, 'input') as HTMLInputElement;
    await expect(box(live).width).toBeCloseTo(roomFor(live, '12,345.5'), 0);
    await expect(complaint).not.toHaveBeenCalled();
    root.unmount();
    host.remove();
  },
};
