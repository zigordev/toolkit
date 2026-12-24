import { nativeTokens } from '@zigordev/tokens/native';
import { describe, expect, it } from 'vitest';
import { radioCardStyles, radioGroupStyles, radioStyles } from './style.ts';

const light = nativeTokens.default.light;
const dark = nativeTokens.default.dark;

describe('radioStyles', () => {
  it('draws an empty ring as a field, and a chosen one in the accent with a dot', () => {
    const empty = radioStyles(light, { checked: false, disabled: false });
    const chosen = radioStyles(light, { checked: true, disabled: false });

    expect(empty.ring.width).toBe(light['size-icon-md']);
    expect(empty.ring.borderRadius).toBe(light['radius-full']);
    expect(empty.ring.borderColor).toBe(light['color-border-field']);
    expect(empty.ring.backgroundColor).toBe(light['color-bg-field']);
    expect(chosen.ring.borderColor).toBe(light['color-accent-solid']);
    expect(chosen.ring.borderWidth).toBe(light['border-width-thick']);
    expect(chosen.dot.backgroundColor).toBe(light['color-accent-solid']);
    expect(chosen.dot.width).toBe(light['size-icon-md'] / 2);
  });

  it('greys a disabled ring out', () => {
    const disabled = radioStyles(light, { checked: true, disabled: true });

    expect(disabled.ring.backgroundColor).toBe(light['color-bg-disabled']);
    expect(disabled.dot.backgroundColor).toBe(light['color-fg-disabled']);
  });
});

describe('radioCardStyles', () => {
  const base = { checked: false, disabled: false, pressed: false };

  it('draws a raised card at least 48 points high, with a semibold title', () => {
    const { card, title } = radioCardStyles(light, base);

    expect(card.minHeight).toBe(light['size-control-lg']);
    expect(card.borderRadius).toBe(light['radius-card']);
    expect(card.borderColor).toBe(light['color-border-subtle']);
    expect(card.backgroundColor).toBe(light['color-bg-raised']);
    expect(title.fontWeight).toBe(light['font-weight-semibold']);
    expect(title.color).toBe(light['color-fg-default']);
  });

  it("fills the chosen card with the accent's soft fill and accent text", () => {
    const { card, title } = radioCardStyles(light, { ...base, checked: true });

    expect(card.backgroundColor).toBe(light['color-accent-soft']);
    expect(card.borderColor).toBe(light['color-accent-border-strong']);
    expect(title.color).toBe(light['color-accent-text']);
  });

  it('takes the hover colours of the web while pressed', () => {
    expect(radioCardStyles(light, { ...base, pressed: true }).card.backgroundColor).toBe(
      light['color-bg-hover']
    );
    expect(
      radioCardStyles(light, { ...base, checked: true, pressed: true }).card.backgroundColor
    ).toBe(light['color-accent-soft-hover']);
  });

  it('greys a disabled card out, chosen or not', () => {
    const disabled = radioCardStyles(light, { checked: true, disabled: true, pressed: true });

    expect(disabled.card.backgroundColor).toBe(light['color-bg-disabled']);
    expect(disabled.card.borderColor).toBe(light['color-border-subtle']);
    expect(disabled.title.color).toBe(light['color-fg-disabled']);
  });

  it('takes the dark colours in dark mode', () => {
    expect(radioCardStyles(dark, base).card.backgroundColor).toBe(dark['color-bg-raised']);
  });
});

describe('radioGroupStyles', () => {
  it('stacks the options with a small gap', () => {
    const styles = radioGroupStyles(light, { columns: 1, width: 343 });

    expect(styles.options).toEqual({ gap: light['space-2'] });
    expect(styles.option).toEqual({});
    expect(styles.label.marginBottom).toBe(light['space-1']);
  });

  it('sets two equal columns once the group knows its width', () => {
    const two = radioGroupStyles(light, { columns: 2, width: 343 });

    expect(two.options.flexDirection).toBe('row');
    expect(two.options.flexWrap).toBe('wrap');
    expect(two.option.width).toBe((343 - light['space-2']) / 2);
    expect(radioGroupStyles(light, { columns: 2, width: 0 }).option).toEqual({});
  });
});
