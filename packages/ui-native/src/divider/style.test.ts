import { nativeTokens } from '@zigordev/tokens/native';
import { describe, expect, it } from 'vitest';
import { dividerStyles } from './style.ts';

const light = nativeTokens.default.light;
const dark = nativeTokens.default.dark;

describe('dividerStyles', () => {
  it('sets a small muted word between two lines that share the rest of the row', () => {
    const { divider, line, word } = dividerStyles(light);
    expect(divider).toEqual({ flexDirection: 'row', alignItems: 'center', gap: light['space-3'] });
    expect(line.flexGrow).toBe(1);
    expect(line.flexBasis).toBe(0);
    expect(line.height).toBe(light['border-width-hairline']);
    expect(word.fontSize).toBe(light['font-size-sm']);
    expect(word.color).toBe(light['color-fg-muted']);
    expect(word.textAlign).toBe('center');
  });

  it('takes the dark colours in dark mode', () => {
    expect(dividerStyles(dark).line.backgroundColor).toBe(dark['color-border-default']);
    expect(dividerStyles(dark).word.color).toBe(dark['color-fg-muted']);
  });
});
