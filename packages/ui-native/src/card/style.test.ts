import { nativeTokens } from '@zigordev/tokens/native';
import { describe, expect, it } from 'vitest';
import { listRowStyles } from '../list/style.ts';
import { lineHeight } from '../theme.ts';
import { type CardLook, cardListStyle, cardStyles, endRoom } from './style.ts';

const light = nativeTokens.default.light;
const dark = nativeTokens.default.dark;
const plain: CardLook = { pressable: false, pressed: false };

describe('cardStyles', () => {
  it('raises the card a step above the page, with a hairline and no shadow, as the web does', () => {
    const { card } = cardStyles(light, plain);

    expect(card.backgroundColor).toBe(light['color-bg-raised']);
    expect(card.borderWidth).toBe(light['border-width-hairline']);
    expect(card.borderColor).toBe(light['color-border-subtle']);
    expect(card.borderRadius).toBe(light['radius-card']);
    expect(card).not.toHaveProperty('shadowColor');
    expect(card).not.toHaveProperty('elevation');
  });

  it('pads the card like the web, with 4 points between its label, its row and its content', () => {
    const { card, body } = cardStyles(light, plain);

    expect(card.paddingVertical).toBe(light['space-3']);
    expect(card.paddingHorizontal).toBe(light['space-4']);
    expect(card.gap).toBe(light['space-1']);
    expect(body.marginTop).toBe(light['space-2']);
  });

  it('sets the label small and muted, and the title large and bold', () => {
    const { label, titleText } = cardStyles(light, plain);

    expect(label.color).toBe(light['color-fg-muted']);
    expect(label.fontSize).toBe(light['font-size-sm']);
    expect(label.lineHeight).toBe(
      lineHeight(light['font-size-sm'], light['font-line-height-snug'])
    );
    expect(titleText.color).toBe(light['color-fg-default']);
    expect(titleText.fontSize).toBe(light['font-size-lg']);
    expect(titleText.fontWeight).toBe(light['font-weight-bold']);
    expect(titleText.lineHeight).toBe(
      lineHeight(light['font-size-lg'], light['font-line-height-snug'])
    );
    expect(titleText).not.toHaveProperty('textDecorationLine');
  });

  it('lays the title and the end out in one row, the title giving way and the end keeping its size', () => {
    const { row, title, end } = cardStyles(light, plain);

    expect(row.flexDirection).toBe('row');
    expect(row.alignItems).toBe('center');
    expect(row.justifyContent).toBe('space-between');
    expect(row.gap).toBe(light['space-2']);
    expect(title.flexShrink).toBe(1);
    expect(title.minWidth).toBe(0);
    expect(end.flexDirection).toBe('row');
    expect(end.flexShrink).toBe(0);
    expect(end.gap).toBe(light['space-2']);
  });

  it("leaves room around the end for a small button's 48-point touch, and takes it back", () => {
    const { end } = cardStyles(light, plain);
    const room = endRoom(light);

    expect(room).toBe((light['size-control-lg'] - light['size-control-sm']) / 2);
    expect(light['size-control-sm'] + 2 * room).toBe(light['size-control-lg']);
    expect(end.padding).toBe(room);
    expect(end.margin).toBe(-room);
  });

  it('writes words in the end and in the content in the text of the page', () => {
    const { text } = cardStyles(light, plain);

    expect(text.color).toBe(light['color-fg-default']);
    expect(text.fontSize).toBe(light['font-size-md']);
    expect(text.lineHeight).toBe(
      lineHeight(light['font-size-md'], light['font-line-height-normal'])
    );
  });

  it('keeps a plain card as high as its content', () => {
    expect(cardStyles(light, plain).card).not.toHaveProperty('minHeight');
  });

  it('makes a card that is a button at least 48 points high, with its content in the middle', () => {
    const { card } = cardStyles(light, { pressable: true, pressed: false });

    expect(card.minHeight).toBe(light['size-control-lg']);
    expect(Number(card.minHeight)).toBeGreaterThanOrEqual(48);
    expect(card.justifyContent).toBe('center');
  });

  it('fills a pressed card as a pressed ListRow fills, and leaves its title as it is', () => {
    const pressed = cardStyles(light, { pressable: true, pressed: true });
    const row = listRowStyles(light, { current: false, pressed: true, disabled: false }).row;

    expect(pressed.card.backgroundColor).toBe(light['color-bg-hover']);
    expect(pressed.card.backgroundColor).toBe(row.backgroundColor);
    expect(pressed.card.borderColor).toBe(light['color-border-subtle']);
    expect(pressed.titleText).toEqual(cardStyles(light, plain).titleText);
  });

  it('keeps a card that is not a button raised, whatever it is told', () => {
    const card = cardStyles(light, { pressable: false, pressed: true }).card;

    expect(card.backgroundColor).toBe(light['color-bg-raised']);
  });

  it('takes the dark colours in dark mode', () => {
    const { card, label, titleText } = cardStyles(dark, plain);

    expect(card.backgroundColor).toBe(dark['color-bg-raised']);
    expect(card.borderColor).toBe(dark['color-border-subtle']);
    expect(label.color).toBe(dark['color-fg-muted']);
    expect(titleText.color).toBe(dark['color-fg-default']);
    expect(cardStyles(dark, { pressable: true, pressed: true }).card.backgroundColor).toBe(
      dark['color-bg-hover']
    );
  });
});

describe('cardListStyle', () => {
  const inner = light['radius-card'] - light['border-width-hairline'];

  it("reaches the card's edges, so the rows line up with the title", () => {
    const style = cardListStyle(light, { first: false, last: false, underHeading: true });

    expect(style.marginHorizontal).toBe(-light['space-4']);
    expect(style.overflow).toBe('hidden');
    expect(style).not.toHaveProperty('borderTopWidth');
    expect(style).not.toHaveProperty('marginTop');
    expect(style).not.toHaveProperty('marginBottom');
  });

  it('draws a hairline between the rows and the title above them', () => {
    const style = cardListStyle(light, { first: true, last: false, underHeading: true });

    expect(style.borderTopWidth).toBe(light['border-width-hairline']);
    expect(style.borderTopColor).toBe(light['color-border-subtle']);
    expect(style).not.toHaveProperty('marginTop');
  });

  it("reaches the card's top in a card without a title, with the card's corners", () => {
    const style = cardListStyle(light, { first: true, last: false, underHeading: false });

    expect(style.marginTop).toBe(-(light['space-3'] + light['space-2']));
    expect(style.borderTopLeftRadius).toBe(inner);
    expect(style.borderTopRightRadius).toBe(inner);
    expect(style).not.toHaveProperty('borderTopWidth');
  });

  it("reaches the card's bottom when it comes last, with the card's corners", () => {
    const style = cardListStyle(light, { first: false, last: true, underHeading: true });

    expect(style.marginBottom).toBe(-light['space-3']);
    expect(style.borderBottomLeftRadius).toBe(inner);
    expect(style.borderBottomRightRadius).toBe(inner);
  });

  it('takes the dark hairline in dark mode', () => {
    expect(
      cardListStyle(dark, { first: true, last: true, underHeading: true }).borderTopColor
    ).toBe(dark['color-border-subtle']);
  });
});
