import { nativeTokens } from '@zigordev/tokens/native';
import { describe, expect, it } from 'vitest';
import { pillStyles } from './style.ts';

const light = nativeTokens.default.light;
const dark = nativeTokens.default.dark;

describe('pillStyles', () => {
  it.each(['accent', 'info', 'success', 'warning', 'danger'] as const)(
    'fills the %s pill with its soft colour and writes in its text colour',
    (tone) => {
      const styles = pillStyles(light, tone);

      expect(styles.pill.backgroundColor).toBe(light[`color-${tone}-soft`]);
      expect(styles.label.color).toBe(light[`color-${tone}-text`]);
    }
  );

  it('fills the neutral pill with the neutral soft colour and the page text', () => {
    const styles = pillStyles(light, 'neutral');

    expect(styles.pill.backgroundColor).toBe(light['color-neutral-soft']);
    expect(styles.label.color).toBe(light['color-fg-default']);
  });

  it('rounds the ends and writes in small semibold type, as on the web', () => {
    const styles = pillStyles(light, 'accent');

    expect(styles.pill.borderRadius).toBe(light['radius-full']);
    expect(styles.pill.paddingHorizontal).toBe(light['space-2']);
    expect(styles.pill.borderWidth).toBe(light['border-width-hairline']);
    expect(styles.pill.borderColor).toBe('transparent');
    expect(styles.label.fontSize).toBe(light['font-size-xs']);
    expect(styles.label.fontWeight).toBe(light['font-weight-semibold']);
    expect(styles.label.lineHeight).toBe(
      Math.round(light['font-size-xs'] * light['font-line-height-normal'])
    );
  });

  it('hugs its words in a column, sits in the middle of a row and shrinks before it overflows', () => {
    const styles = pillStyles(light, 'accent');

    expect(styles.holder).toEqual({ flexDirection: 'row', flexShrink: 1, alignItems: 'center' });
    expect(styles.pill.flexShrink).toBe(1);
  });

  it('takes the dark colours in dark mode', () => {
    const styles = pillStyles(dark, 'success');

    expect(styles.pill.backgroundColor).toBe(dark['color-success-soft']);
    expect(styles.label.color).toBe(dark['color-success-text']);
  });
});
