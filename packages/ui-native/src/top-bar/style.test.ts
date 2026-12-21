import { nativeTokens } from '@zigordev/tokens/native';
import { describe, expect, it } from 'vitest';
import { topBarStyles } from './style.ts';

const light = nativeTokens.default.light;
const dark = nativeTokens.default.dark;
const none = { top: 0, right: 0, bottom: 0, left: 0 };

describe('topBarStyles', () => {
  it('lays out the start, the nav and the end in one row that wraps, as the web does', () => {
    const { bar } = topBarStyles(light, none);

    expect(bar.flexDirection).toBe('row');
    expect(bar.flexWrap).toBe('wrap');
    expect(bar.alignItems).toBe('center');
    expect(bar.justifyContent).toBe('space-between');
    expect(bar.gap).toBe(light['space-3']);
  });

  it('pads like the web, and ends on a hairline over the page colour', () => {
    const { bar } = topBarStyles(light, none);

    expect(bar.paddingTop).toBe(light['space-3']);
    expect(bar.paddingBottom).toBe(light['space-3']);
    expect(bar.paddingLeft).toBe(light['space-4']);
    expect(bar.paddingRight).toBe(light['space-4']);
    expect(bar.borderBottomWidth).toBe(light['border-width-hairline']);
    expect(bar.borderBottomColor).toBe(light['color-border-subtle']);
    expect(bar.backgroundColor).toBe(light['color-bg-page']);
  });

  it('reaches under the status bar and keeps clear of a notch at the side', () => {
    const { bar } = topBarStyles(light, { top: 59, right: 47, bottom: 21, left: 47 });

    expect(bar.paddingTop).toBe(59 + light['space-3']);
    expect(bar.paddingLeft).toBe(47 + light['space-4']);
    expect(bar.paddingRight).toBe(47 + light['space-4']);
    expect(bar.paddingBottom).toBe(light['space-3']);
  });

  it('sets the start and the end in rows that shrink, and lets the nav take the room between', () => {
    const { start, nav, end } = topBarStyles(light, none);

    expect(start).toEqual(end);
    expect(start.flexDirection).toBe('row');
    expect(start.gap).toBe(light['space-2']);
    expect(start.minWidth).toBe(0);
    expect(nav.flexGrow).toBe(1);
    expect(nav.flexBasis).toBe(0);
    expect(nav.minWidth).toBe(0);
  });

  it('takes the dark colours in dark mode', () => {
    const { bar } = topBarStyles(dark, none);

    expect(bar.backgroundColor).toBe(dark['color-bg-page']);
    expect(bar.borderBottomColor).toBe(dark['color-border-subtle']);
  });
});
