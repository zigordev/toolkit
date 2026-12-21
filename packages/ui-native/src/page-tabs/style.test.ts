import { nativeTokens } from '@zigordev/tokens/native';
import { describe, expect, it } from 'vitest';
import { lineHeight } from '../theme.ts';
import { type PageTabLook, pageTabsStyles, scrollToShow } from './style.ts';

const light = nativeTokens.default.light;
const dark = nativeTokens.default.dark;
const rest: PageTabLook = { current: false, pressed: false };

describe('scrollToShow', () => {
  it('keeps the row where it is while the current tab shows, as the web does', () => {
    expect(scrollToShow(0, 300, 100, 80)).toBe(0);
  });

  it('scrolls just enough to show a tab past either edge', () => {
    expect(scrollToShow(0, 300, 280, 80)).toBe(60);
    expect(scrollToShow(200, 300, 120, 80)).toBe(120);
  });

  it('shows the start of a tab wider than the row', () => {
    expect(scrollToShow(0, 300, 400, 500)).toBe(400);
  });
});

describe('pageTabsStyles', () => {
  it('ends the row on a hairline, with 4 points between the tabs', () => {
    const { bar, list } = pageTabsStyles(light, rest);

    expect(bar.borderBottomWidth).toBe(light['border-width-hairline']);
    expect(bar.borderBottomColor).toBe(light['color-border-subtle']);
    expect(list.flexDirection).toBe('row');
    expect(list.gap).toBe(light['space-1']);
  });

  it('gives each tab a 48-point touch, as tall as on the web', () => {
    const { tab } = pageTabsStyles(light, rest);

    expect(tab.minHeight).toBe(light['size-control-lg']);
    expect(tab.paddingHorizontal).toBe(light['space-3']);
    expect(tab.justifyContent).toBe('center');
  });

  it('marks the current tab with a thick rounded line in the accent, inside its padding', () => {
    const { mark } = pageTabsStyles(light, rest);

    expect(mark.position).toBe('absolute');
    expect(mark.bottom).toBe(0);
    expect(mark.left).toBe(light['space-3']);
    expect(mark.right).toBe(light['space-3']);
    expect(mark.height).toBe(light['border-width-thick']);
    expect(mark.borderRadius).toBe(light['radius-full']);
    expect(mark.backgroundColor).toBe(light['color-accent-solid']);
  });

  it('takes the dark colours in dark mode', () => {
    expect(pageTabsStyles(dark, rest).mark.backgroundColor).toBe(dark['color-accent-solid']);
    expect(pageTabsStyles(dark, rest).bar.borderBottomColor).toBe(dark['color-border-subtle']);
  });
});

describe('the label', () => {
  it('writes the other tabs in the muted colour, in small medium type', () => {
    const { label } = pageTabsStyles(light, rest);

    expect(label.color).toBe(light['color-fg-muted']);
    expect(label.fontSize).toBe(light['font-size-sm']);
    expect(label.fontWeight).toBe(light['font-weight-medium']);
    expect(label.lineHeight).toBe(
      lineHeight(light['font-size-sm'], light['font-line-height-tight'])
    );
  });

  it('writes the current tab in the text colour and semibold', () => {
    const { label } = pageTabsStyles(light, { current: true, pressed: false });

    expect(label.color).toBe(light['color-fg-default']);
    expect(label.fontWeight).toBe(light['font-weight-semibold']);
  });

  it('darkens a pressed tab as the web darkens one under the pointer', () => {
    const { label } = pageTabsStyles(light, { current: false, pressed: true });

    expect(label.color).toBe(light['color-fg-default']);
    expect(label.fontWeight).toBe(light['font-weight-medium']);
  });

  it('takes the dark colours in dark mode', () => {
    expect(pageTabsStyles(dark, rest).label.color).toBe(dark['color-fg-muted']);
  });
});
