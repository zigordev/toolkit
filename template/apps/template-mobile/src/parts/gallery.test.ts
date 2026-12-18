import { describe, expect, it } from 'vitest';
import { inOrder, modeOf, nextPart, partsScreenOn } from './gallery';

describe('partsScreenOn', () => {
  it('opens the parts screen only in a build made with the flag set to 1', () => {
    expect(partsScreenOn('1')).toBe(true);
    expect(partsScreenOn(undefined)).toBe(false);
    expect(partsScreenOn('')).toBe(false);
    expect(partsScreenOn('0')).toBe(false);
    expect(partsScreenOn('true')).toBe(false);
  });

  it('reads EXPO_PUBLIC_PARTS_SCREEN when it is called with nothing', () => {
    const before = process.env.EXPO_PUBLIC_PARTS_SCREEN;
    try {
      delete process.env.EXPO_PUBLIC_PARTS_SCREEN;
      expect(partsScreenOn()).toBe(false);
      process.env.EXPO_PUBLIC_PARTS_SCREEN = '1';
      expect(partsScreenOn()).toBe(true);
    } finally {
      if (before === undefined) {
        delete process.env.EXPO_PUBLIC_PARTS_SCREEN;
      } else {
        process.env.EXPO_PUBLIC_PARTS_SCREEN = before;
      }
    }
  });
});

describe('modeOf', () => {
  it('takes light or dark from the link', () => {
    expect(modeOf('light')).toBe('light');
    expect(modeOf('dark')).toBe('dark');
  });

  it("follows the phone's setting when the link names no mode, or one it does not know", () => {
    expect(modeOf(undefined)).toBe('system');
    expect(modeOf('')).toBe('system');
    expect(modeOf('Dark')).toBe('system');
    expect(modeOf(['dark', 'light'])).toBe('system');
  });
});

describe('inOrder', () => {
  it('puts the parts in the order of their names, and leaves the list it was given as it was', () => {
    const given = [
      { name: 'TextField' },
      { name: 'Alert' },
      { name: 'TextArea' },
      { name: 'Checkbox' },
      { name: 'Button' },
    ];

    expect(inOrder(given).map((part) => part.name)).toEqual([
      'Alert',
      'Button',
      'Checkbox',
      'TextArea',
      'TextField',
    ]);
    expect(given[0]?.name).toBe('TextField');
  });

  it('keeps two parts of the same name', () => {
    expect(inOrder([{ name: 'Alert' }, { name: 'Alert' }])).toHaveLength(2);
  });
});

describe('nextPart', () => {
  it('goes to the next part, and from the last one back to the first', () => {
    expect(nextPart(0, 5)).toBe(1);
    expect(nextPart(3, 5)).toBe(4);
    expect(nextPart(4, 5)).toBe(0);
  });

  it('stays on the first part of a screen with one part or none', () => {
    expect(nextPart(0, 1)).toBe(0);
    expect(nextPart(0, 0)).toBe(0);
  });
});
