import { nativeTokens } from '@zigordev/tokens/native';
import { describe, expect, it } from 'vitest';
import {
  checkTimeout,
  closeAction,
  holdsOpen,
  iconOf,
  type ShownToast,
  spokenText,
  swipeCloses,
  type ToastPlace,
  toastMotion,
  toastStyles,
  withLimit,
} from './style.ts';

const light = nativeTokens.default.light;
const dark = nativeTokens.default.dark;
const insets = { top: 47, right: 0, bottom: 34, left: 0 };
const phone: ToastPlace = { wide: false, insets, bar: 0 };

function toast(id: string, closing = false, hidden = false): ShownToast {
  return { id, message: `Goal ${id} saved`, tone: 'neutral', timeout: 5000, hidden, closing };
}

function hiddenOf(list: readonly ShownToast[]): string[] {
  return list.filter((each) => each.hidden).map(({ id }) => id);
}

describe('checkTimeout', () => {
  it('takes no timeout, or one above 0', () => {
    expect(() => checkTimeout(undefined)).not.toThrow();
    expect(() => checkTimeout(5000)).not.toThrow();
  });

  it('refuses a toast that would never close, because a message that stays is an alert', () => {
    expect(() => checkTimeout(0)).toThrow(RangeError);
    expect(() => checkTimeout(-1)).toThrow(/above 0, not -1/);
    expect(() => checkTimeout(Number.NaN)).toThrow(RangeError);
  });
});

describe('withLimit', () => {
  it('hides the oldest toasts past the limit, as the web does', () => {
    const four = [toast('1'), toast('2'), toast('3'), toast('4')];

    expect(hiddenOf(withLimit(four, 3))).toEqual(['1']);
    expect(hiddenOf(withLimit([...four, toast('5')], 3))).toEqual(['1', '2']);
  });

  it('hides none while the toasts fit', () => {
    expect(hiddenOf(withLimit([toast('1'), toast('2'), toast('3')], 3))).toEqual([]);
    expect(withLimit([], 3)).toEqual([]);
  });

  it('shows a hidden toast again when a newer one closes, and leaves a closing toast as it was', () => {
    const list = withLimit([toast('1', false, true), toast('2'), toast('3'), toast('4', true)], 3);

    expect(hiddenOf(list)).toEqual([]);
    expect(
      hiddenOf(withLimit([toast('1', true, true), toast('2'), toast('3'), toast('4')], 3))
    ).toEqual(['1']);
  });

  it('keeps each toast that does not change, so it does not draw again', () => {
    const list = [toast('1'), toast('2')];
    const [first, second] = withLimit(list, 3);

    expect(first).toBe(list[0]);
    expect(second).toBe(list[1]);
  });
});

describe('spokenText', () => {
  it('reads the message, then the description', () => {
    expect(spokenText({ message: 'Note saved' })).toBe('Note saved');
    expect(spokenText({ message: '+28 points', description: 'For the kitchen' })).toBe(
      '+28 points. For the kitchen'
    );
  });

  it("ends with the button's label, so VoiceOver says there is a button to reach", () => {
    const undo = { label: 'Undo', onPress: () => undefined };

    expect(spokenText({ message: 'Note deleted', action: undo })).toBe('Note deleted. Undo');
    expect(
      spokenText({ message: 'Note deleted', description: 'It went to the bin', action: undo })
    ).toBe('Note deleted. It went to the bin. Undo');
  });
});

describe('holdsOpen', () => {
  const undo = { label: 'Undo', onPress: () => undefined };

  it('keeps a toast with a button while a screen reader is on, so the button can be reached in time', () => {
    expect(holdsOpen({ message: 'Note deleted', action: undo }, true)).toBe(true);
  });

  it('lets every other toast close by itself', () => {
    expect(holdsOpen({ message: 'Note deleted', action: undo }, false)).toBe(false);
    expect(holdsOpen({ message: 'Note saved' }, true)).toBe(false);
    expect(holdsOpen({ message: 'Note saved' }, false)).toBe(false);
  });
});

describe('closeAction', () => {
  it("gives the screen reader an action that closes a toast without its button, named in the app's words", () => {
    expect(closeAction('Close')).toEqual({ name: 'close', label: 'Close' });
    expect(closeAction('Cerrar')).toEqual({ name: 'close', label: 'Cerrar' });
  });
});

describe('iconOf', () => {
  it('draws a check in a circle for a success and an exclamation mark in a circle for a danger, as on the web', () => {
    expect(iconOf('success')).toBe('circle-check');
    expect(iconOf('danger')).toBe('circle-alert');
    expect(iconOf('neutral')).toBeUndefined();
  });
});

describe('swipeCloses', () => {
  it('closes a toast swiped a third of the way to the side, or down', () => {
    expect(swipeCloses(140, 0, 0, 390)).toBe(true);
    expect(swipeCloses(-140, 0, 0, 390)).toBe(true);
    expect(swipeCloses(0, 33, 0, 390)).toBe(true);
    expect(swipeCloses(0, 10, 0.8, 390)).toBe(true);
  });

  it('keeps a toast after a short swipe, or a swipe up', () => {
    expect(swipeCloses(100, 0, 0, 390)).toBe(false);
    expect(swipeCloses(0, 20, 0.2, 390)).toBe(false);
    expect(swipeCloses(0, -60, 2, 390)).toBe(false);
  });
});

describe('toastStyles', () => {
  it('fills the width of a phone, 16 points from its edges, above the home indicator', () => {
    const { viewport } = toastStyles(light, phone, false);

    expect(viewport.position).toBe('absolute');
    expect(viewport.left).toBe(light['space-4']);
    expect(viewport.right).toBe(light['space-4']);
    expect(viewport.bottom).toBe(insets.bottom + light['space-4']);
    expect(viewport.gap).toBe(light['space-2']);
  });

  it('rises above a bottom bar when the app has one', () => {
    const { viewport } = toastStyles(light, { ...phone, bar: 80 }, false);

    expect(viewport.bottom).toBe(insets.bottom + 80 + light['space-4']);
  });

  it('sits 384 points wide in the bottom corner from 600 points, with no bar under it', () => {
    const { viewport } = toastStyles(light, { wide: true, insets, bar: 80 }, false);

    expect(viewport.width).toBe(light['size-overlay-dialog-sm']);
    expect(viewport.right).toBe(light['space-6']);
    expect(viewport.bottom).toBe(insets.bottom + light['space-6']);
    expect(viewport.left).toBeUndefined();
  });

  it('writes on the inverse surface, so it stands out from the page and the cards', () => {
    const styles = toastStyles(light, phone, false);

    expect(styles.toast.backgroundColor).toBe(light['color-bg-inverse']);
    expect(styles.toast.borderRadius).toBe(light['radius-lg']);
    expect(styles.toast.boxShadow).toBe(light['shadow-overlay']);
    expect(styles.message.color).toBe(light['color-fg-inverse']);
    expect(styles.message.fontWeight).toBe(light['font-weight-semibold']);
    expect(styles.description.color).toBe(light['color-fg-inverse']);
    expect(styles.description.fontSize).toBe(light['font-size-sm']);
    expect(styles.iconColor).toBe(light['color-fg-inverse']);
  });

  it('puts the icon of its button before the words, 8 points apart, as on the web', () => {
    const { action } = toastStyles(light, phone, true);

    expect(action.flexDirection).toBe('row');
    expect(action.alignItems).toBe('center');
    expect(action.gap).toBe(light['space-2']);
  });

  it('is at least 48 points high, and its button looks as on a touch screen on the web, with a 48-point touch', () => {
    const styles = toastStyles(light, phone, true);
    const height = Number(styles.action.minHeight);

    expect(styles.content.minHeight).toBe(light['size-control-lg']);
    expect(height).toBe(light['size-control-md']);
    expect(height + 2 * styles.actionSlop).toBe(light['size-control-lg']);
    expect(styles.actionSlop).toBeLessThanOrEqual(Number(styles.content.paddingVertical));
    expect(styles.action.paddingHorizontal).toBe(light['space-3']);
    expect(styles.actionLabel.color).toBe(light['color-fg-inverse']);
  });

  it('brings its button closer to the edge than its words', () => {
    expect(toastStyles(light, phone, true).content.paddingRight).toBe(light['space-2']);
    expect(toastStyles(light, phone, false).content.paddingRight).toBe(light['space-4']);
    expect(toastStyles(light, phone, true).content.paddingLeft).toBe(light['space-4']);
  });

  it('takes the dark colours in dark mode', () => {
    const styles = toastStyles(dark, phone, false);

    expect(styles.toast.backgroundColor).toBe(dark['color-bg-inverse']);
    expect(styles.message.color).toBe(dark['color-fg-inverse']);
  });
});

describe('toastMotion', () => {
  it('rises 16 points in with the emphasized curve, and fades out fast', () => {
    expect(toastMotion(light, false)).toEqual({
      enter: { duration: light['duration-base'], easing: light['easing-emphasized'] },
      exit: { duration: light['duration-fast'], easing: light['easing-exit'] },
      rise: light['space-4'],
    });
  });

  it('shows and hides at once when the phone asks for less motion', () => {
    const motion = toastMotion(light, true);

    expect(motion.enter.duration).toBe(0);
    expect(motion.exit.duration).toBe(0);
    expect(motion.rise).toBe(0);
  });
});
