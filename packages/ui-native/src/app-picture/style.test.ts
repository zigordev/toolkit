import { nativeTokens } from '@zigordev/tokens/native';
import { describe, expect, it } from 'vitest';
import { appPictureStyles, pictureWidth } from './style.ts';

const light = nativeTokens.default.light;
const dark = nativeTokens.default.dark;

function scaleOf(styles: ReturnType<typeof appPictureStyles>): number {
  const [first] = styles.screen.transform as readonly { readonly scale: number }[];
  return first?.scale ?? 0;
}

describe('appPictureStyles', () => {
  it("draws a phone's screen smaller, so that its whole width fits in the window", () => {
    const styles = appPictureStyles(light);
    const lines = 2 * light['border-width-hairline'];
    expect(styles.window.width).toBe(pictureWidth);
    expect(Number(styles.screen.width) * scaleOf(styles)).toBeCloseTo(pictureWidth - lines);
    expect(styles.screen.transformOrigin).toBe('top left');
    expect(styles.screen.position).toBe('absolute');
  });

  it('fills the height that its place leaves, up to a whole phone, and cuts the rest off', () => {
    const { window } = appPictureStyles(light);
    expect([window.flexGrow, window.flexShrink, window.flexBasis]).toEqual([1, 1, 0]);
    expect(window.maxHeight).toBe(Math.round(844 * scaleOf(appPictureStyles(light))));
    expect(window.overflow).toBe('hidden');
  });

  it('is round at the top and open at the bottom, and floats over what is behind it', () => {
    const { window } = appPictureStyles(light);
    expect(window.borderTopLeftRadius).toBe(26);
    expect(window.borderTopRightRadius).toBe(26);
    expect(window.borderBottomWidth).toBe(0);
    expect(window.boxShadow).toBe(light['shadow-overlay']);
  });

  it('has a bar over a hairline and a page with a bold title, as a screen of the app', () => {
    const { bar, name, page, title } = appPictureStyles(light);
    expect(bar.borderBottomColor).toBe(light['color-border-subtle']);
    expect(bar.justifyContent).toBe('space-between');
    expect(name.fontWeight).toBe(light['font-weight-semibold']);
    expect(page.padding).toBe(light['space-4']);
    expect(title.fontSize).toBe(light['font-size-2xl']);
    expect(title.fontWeight).toBe(light['font-weight-bold']);
  });

  it('takes the dark colours in dark mode', () => {
    const { window, title } = appPictureStyles(dark);
    expect(window.backgroundColor).toBe(dark['color-bg-page']);
    expect(window.borderColor).toBe(dark['color-border-default']);
    expect(title.color).toBe(dark['color-fg-default']);
  });
});
