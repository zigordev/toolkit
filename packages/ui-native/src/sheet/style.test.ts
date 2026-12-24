import { nativeTokens } from '@zigordev/tokens/native';
import { describe, expect, it } from 'vitest';
import {
  closesOnRelease,
  isWide,
  type SheetLook,
  sheetEdge,
  sheetMotion,
  sheetStyles,
  startsDrag,
  wideFrom,
} from './style.ts';

const light = nativeTokens.default.light;
const dark = nativeTokens.default.dark;
const insets = { top: 47, right: 0, bottom: 34, left: 0 };
const phone: SheetLook = { wide: false, size: 'md', insets };
const tablet: SheetLook = { wide: true, size: 'md', insets };

describe('isWide', () => {
  it('turns the sheet into a card from 600 points, where the web turns it into a dialog', () => {
    expect(wideFrom).toBe(600);
    expect(isWide(599)).toBe(false);
    expect(isWide(600)).toBe(true);
  });
});

describe('sheetEdge', () => {
  it('keeps 16 points at the sides of a sheet on a phone, and 20 from 600 points', () => {
    expect(sheetEdge(light, false)).toBe(light['space-4']);
    expect(sheetEdge(light, true)).toBe(light['space-5']);
  });
});

describe('sheetStyles on a phone', () => {
  it('rises from the bottom, full width, and keeps 48 points of the page above it', () => {
    const { root, sheet } = sheetStyles(light, phone);

    expect(root.justifyContent).toBe('flex-end');
    expect(root.paddingTop).toBe(insets.top + light['space-12']);
    expect(sheet.width).toBe('100%');
    expect(sheet.flexShrink).toBe(1);
  });

  it('rounds only its top corners and clears the home indicator and the side bars', () => {
    const { sheet } = sheetStyles(light, { ...phone, insets: { ...insets, left: 20, right: 30 } });

    expect(sheet.borderTopLeftRadius).toBe(light['radius-2xl']);
    expect(sheet.borderTopRightRadius).toBe(light['radius-2xl']);
    expect(sheet.borderRadius).toBeUndefined();
    expect(sheet.borderBottomWidth).toBe(0);
    expect(sheet.paddingBottom).toBe(insets.bottom);
    expect(sheet.paddingLeft).toBe(20);
    expect(sheet.paddingRight).toBe(30);
  });

  it('draws a short grab bar at the top', () => {
    const { handle } = sheetStyles(light, phone);

    expect(handle.width).toBe(light['space-10']);
    expect(handle.height).toBe(light['space-1']);
    expect(handle.marginTop).toBe(light['space-2']);
    expect(handle.borderRadius).toBe(light['radius-full']);
    expect(handle.backgroundColor).toBe(light['color-border-default']);
  });

  it('keeps 16 points to the edges of the head, the content and the buttons', () => {
    const { head, body, foot } = sheetStyles(light, phone);

    expect(head.paddingLeft).toBe(light['space-4']);
    expect(head.paddingRight).toBe(light['space-2']);
    expect(head.paddingTop).toBe(light['space-2']);
    expect(body.paddingHorizontal).toBe(light['space-4']);
    expect(body.paddingBottom).toBe(light['space-6']);
    expect(foot.paddingHorizontal).toBe(light['space-4']);
  });
});

describe('sheetStyles from 600 points', () => {
  it('sits as a card in the middle, 48 points below the top', () => {
    const { root, sheet } = sheetStyles(light, tablet);

    expect(root.alignItems).toBe('center');
    expect(root.justifyContent).toBe('flex-start');
    expect(root.paddingTop).toBe(insets.top + light['space-12']);
    expect(root.paddingBottom).toBe(insets.bottom + light['space-12']);
    expect(root.paddingLeft).toBe(light['space-6']);
    expect(sheet.borderRadius).toBe(light['radius-xl']);
    expect(sheet.paddingBottom).toBeUndefined();
    expect(sheet.maxWidth).toBe('100%');
  });

  it.each([
    ['md', 'size-overlay-dialog-md'],
    ['sm', 'size-overlay-dialog-sm'],
  ] as const)('makes the %s card as wide as %s', (size, token) => {
    expect(sheetStyles(light, { ...tablet, size }).sheet.width).toBe(light[token]);
  });

  it('keeps 20 points to the edges inside the card', () => {
    const { head, body, foot } = sheetStyles(light, tablet);

    expect(head.paddingLeft).toBe(light['space-5']);
    expect(head.paddingRight).toBe(light['space-3']);
    expect(head.paddingTop).toBe(light['space-3']);
    expect(body.paddingHorizontal).toBe(light['space-5']);
    expect(body.paddingBottom).toBe(light['space-5']);
    expect(foot.paddingHorizontal).toBe(light['space-5']);
  });
});

describe('sheetStyles on both', () => {
  it('lays a raised surface with a hairline and the overlay shadow over a scrim', () => {
    const { sheet, scrim } = sheetStyles(light, phone);

    expect(sheet.backgroundColor).toBe(light['color-bg-raised']);
    expect(sheet.borderColor).toBe(light['color-border-subtle']);
    expect(sheet.borderWidth).toBe(light['border-width-hairline']);
    expect(sheet.boxShadow).toBe(light['shadow-overlay']);
    expect(scrim).toEqual({
      position: 'absolute',
      inset: 0,
      backgroundColor: light['color-bg-scrim'],
    });
  });

  it('writes a muted label over a bold title, and a muted description', () => {
    const { label, title, description } = sheetStyles(light, phone);

    expect(label.color).toBe(light['color-fg-muted']);
    expect(label.fontSize).toBe(light['font-size-sm']);
    expect(title.color).toBe(light['color-fg-default']);
    expect(title.fontSize).toBe(light['font-size-xl']);
    expect(title.fontWeight).toBe(light['font-weight-bold']);
    expect(title.lineHeight).toBe(
      Math.round(light['font-size-xl'] * light['font-line-height-snug'])
    );
    expect(description.color).toBe(light['color-fg-muted']);
    expect(description.marginBottom).toBe(light['space-4']);
  });

  it('sets words given straight to it as running text, in light and in dark', () => {
    expect(sheetStyles(light, phone).text).toEqual({
      color: light['color-fg-default'],
      fontSize: light['font-size-md'],
      lineHeight: Math.round(light['font-size-md'] * light['font-line-height-normal']),
    });
    expect(sheetStyles(dark, phone).text.color).toBe(dark['color-fg-default']);
  });

  it('lets the content scroll by itself, and sets the buttons at the end under a hairline', () => {
    const { scroll, foot } = sheetStyles(light, phone);

    expect(scroll).toEqual({ flexGrow: 0, flexShrink: 1 });
    expect(foot.justifyContent).toBe('flex-end');
    expect(foot.flexWrap).toBe('wrap');
    expect(foot.gap).toBe(light['space-2']);
    expect(foot.borderTopWidth).toBe(light['border-width-hairline']);
    expect(foot.borderTopColor).toBe(light['color-border-subtle']);
  });

  it('takes the dark colours in dark mode', () => {
    const { sheet, scrim } = sheetStyles(dark, phone);

    expect(sheet.backgroundColor).toBe(dark['color-bg-raised']);
    expect(scrim.backgroundColor).toBe(dark['color-bg-scrim']);
  });
});

describe('sheetMotion', () => {
  it('slides a phone sheet in with the emphasized curve and out with the exit curve', () => {
    const motion = sheetMotion(light, false, false);

    expect(motion.slides).toBe(true);
    expect(motion.startScale).toBe(1);
    expect(motion.enter).toEqual({
      duration: light['duration-base'],
      easing: light['easing-emphasized'],
    });
    expect(motion.exit).toEqual({ duration: light['duration-base'], easing: light['easing-exit'] });
  });

  it('fades a card in from a little smaller, and out faster', () => {
    const motion = sheetMotion(light, true, false);

    expect(motion.slides).toBe(false);
    expect(motion.startScale).toBe(0.96);
    expect(motion.exit.duration).toBe(light['duration-fast']);
  });

  it('moves at once when the phone asks for less motion', () => {
    const motion = sheetMotion(light, false, true);

    expect(motion.enter.duration).toBe(0);
    expect(motion.exit.duration).toBe(0);
  });
});

describe('startsDrag', () => {
  it('takes a move of more than 8 points down as a drag, so a tap on the close button stays a tap', () => {
    expect(startsDrag(0, 9)).toBe(true);
    expect(startsDrag(0, 8)).toBe(false);
  });

  it('leaves a move up or sideways to the content', () => {
    expect(startsDrag(0, -20)).toBe(false);
    expect(startsDrag(30, 20)).toBe(false);
  });
});

describe('closesOnRelease', () => {
  it('closes after a drag of more than a quarter of the sheet, or a quick flick down', () => {
    expect(closesOnRelease(101, 0, 400)).toBe(true);
    expect(closesOnRelease(20, 0.8, 400)).toBe(true);
  });

  it('springs back after a short, slow drag, or a drag up', () => {
    expect(closesOnRelease(99, 0.2, 400)).toBe(false);
    expect(closesOnRelease(-50, 1, 400)).toBe(false);
  });
});
