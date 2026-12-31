import { nativeTokens } from '@zigordev/tokens/native';
import { describe, expect, it } from 'vitest';
import { headerHeight, type StartFrameLook, startFrameStyles } from './style.ts';

const light = nativeTokens.default.light;
const dark = nativeTokens.default.dark;
const none = { top: 0, right: 0, bottom: 0, left: 0 };
const base: StartFrameLook = { os: 'ios', insets: none };

describe('startFrameStyles', () => {
  it("sets the logo where a screen's header has it, on each phone", () => {
    expect(headerHeight('ios')).toBe(44);
    expect(headerHeight('android')).toBe(56);
    expect(startFrameStyles(light, base).logo.minHeight).toBe(44);
    expect(startFrameStyles(light, { ...base, os: 'android' }).logo.minHeight).toBe(56);
  });

  it('gives the panel all the room that the words and the buttons leave', () => {
    const { content, panel } = startFrameStyles(light, base);
    expect(content).toEqual({ flexGrow: 1 });
    expect(panel.flexGrow).toBe(1);
    expect(panel.overflow).toBe('hidden');
    expect(panel.backgroundColor).toBe(light['color-accent-soft']);
  });

  it('keeps a part of the panel when large words need the room, and then scrolls', () => {
    const phone = { ...base, insets: { ...none, top: 59 } };
    expect(startFrameStyles(light, base).panel.minHeight).toBe(256);
    expect(startFrameStyles(light, phone).panel.minHeight).toBe(59 + 256);
  });

  it("keeps clear of the phone's own bars", () => {
    const { panel, text } = startFrameStyles(light, {
      ...base,
      insets: { ...none, top: 59, bottom: 34 },
    });
    expect(panel.paddingTop).toBe(59);
    expect(text.paddingBottom).toBe(34 + light['space-2']);
    expect(startFrameStyles(light, base).text.paddingBottom).toBe(
      light['space-3'] + light['space-2']
    );
  });

  it('centres a large bold title over a muted line', () => {
    const { title, description } = startFrameStyles(light, base);
    expect(title.fontSize).toBe(light['font-size-3xl']);
    expect(title.fontWeight).toBe(light['font-weight-bold']);
    expect(title.textAlign).toBe('center');
    expect(description.fontSize).toBe(light['font-size-lg']);
    expect(description.color).toBe(light['color-fg-muted']);
    expect(description.textAlign).toBe('center');
  });

  it('keeps the words and the buttons in a column on a tablet', () => {
    const { text } = startFrameStyles(light, base);
    expect(text.alignSelf).toBe('center');
    expect(text.maxWidth).toBe(light['size-container-xs'] + 2 * light['space-6']);
  });

  it('takes the dark colours in dark mode', () => {
    const { frame, panel } = startFrameStyles(dark, base);
    expect(frame.backgroundColor).toBe(dark['color-bg-page']);
    expect(panel.backgroundColor).toBe(dark['color-accent-soft']);
  });
});
