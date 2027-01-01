import { describe, expect, it } from 'vitest';
import {
  canStep,
  clamp,
  decimalsOf,
  numberFormat,
  parsed,
  plain,
  shown,
  stepped,
} from './stepper.ts';

const goals = { min: 0, max: 20, step: 1 };
const euros = { style: 'currency', currency: 'EUR' } as const;

describe('stepped', () => {
  it('adds or takes away one step, within the bounds', () => {
    expect(stepped(3, 1, goals)).toBe(4);
    expect(stepped(3, -1, goals)).toBe(2);
    expect(stepped(20, 1, goals)).toBe(20);
    expect(stepped(0, -1, goals)).toBe(0);
    expect(stepped(10, 1, { step: 5 })).toBe(15);
  });

  it('starts an empty stepper at its lowest value, or at 0 without one', () => {
    expect(stepped(null, 1, { min: 2, step: 1 })).toBe(2);
    expect(stepped(null, -1, { step: 1 })).toBe(0);
    expect(stepped(null, 1, { min: -5, max: -1, step: 1 })).toBe(-5);
  });

  it('adds decimals exactly, and keeps every decimal the number had', () => {
    expect(stepped(0.2, 1, { step: 0.1 })).toBe(0.3);
    expect(stepped(10.1, -1, { step: 10 })).toBe(0.1);
    expect(stepped(12.5, 1, { step: 0.5 })).toBe(13);
    expect(stepped(12.345, 1, { step: 0.5 })).toBe(12.845);
  });
});

describe('canStep', () => {
  it('stops at the edge it would cross', () => {
    expect(canStep(20, 1, goals)).toBe(false);
    expect(canStep(20, -1, goals)).toBe(true);
    expect(canStep(0, -1, goals)).toBe(false);
    expect(canStep(5, 1, { step: 1 })).toBe(true);
    expect(canStep(null, -1, goals)).toBe(true);
  });
});

describe('clamp', () => {
  it('keeps a value between the bounds', () => {
    expect(clamp(25, goals)).toBe(20);
    expect(clamp(-3, goals)).toBe(0);
    expect(clamp(-3, { step: 1 })).toBe(-3);
  });
});

describe('decimalsOf', () => {
  it('has none in a stepper of whole numbers', () => {
    expect(decimalsOf(numberFormat(1, undefined, 'en'))).toBe(0);
    expect(decimalsOf(numberFormat(5, undefined, 'es'))).toBe(0);
  });

  it('has some with a step that is not whole', () => {
    expect(decimalsOf(numberFormat(0.5, undefined, 'en'))).toBe(3);
  });

  it('has those the format shows, whatever the step', () => {
    expect(decimalsOf(numberFormat(1, euros, 'en'))).toBe(2);
    expect(decimalsOf(numberFormat(0.5, euros, 'es'))).toBe(2);
    expect(decimalsOf(numberFormat(1, { style: 'currency', currency: 'JPY' }, 'en'))).toBe(0);
    expect(decimalsOf(numberFormat(0.05, { style: 'percent' }, 'en'))).toBe(2);
    expect(decimalsOf(numberFormat(1, { maximumSignificantDigits: 4 }, 'en'))).toBe(3);
  });
});

describe('parsed', () => {
  it('reads a whole number, within the bounds', () => {
    expect(parsed('7', goals, 0)).toBe(7);
    expect(parsed(' 12 ', goals, 0)).toBe(12);
    expect(parsed('99', goals, 0)).toBe(20);
    expect(parsed('-4', { step: 1 }, 0)).toBe(-4);
  });

  it('reads decimals with a point or a comma, also before the last digit is typed', () => {
    const half = { min: 0, max: 100, step: 0.5 };

    expect(parsed('12.5', half, 2)).toBe(12.5);
    expect(parsed('12,5', half, 2)).toBe(12.5);
    expect(parsed('12,', half, 2)).toBe(12);
    expect(parsed('.5', half, 2)).toBe(0.5);
    expect(parsed('100.5', half, 2)).toBe(100);
  });

  it('rounds to the decimals the stepper shows', () => {
    expect(parsed('12.349', { step: 1 }, 2)).toBe(12.35);
    expect(parsed('2.6', goals, 0)).toBe(3);
    expect(parsed('2.5', goals, 0)).toBe(3);
    expect(parsed('2,4', goals, 0)).toBe(2);
  });

  it('empties the stepper on an empty field, and refuses anything else', () => {
    expect(parsed('', goals, 0)).toBeNull();
    for (const text of ['two', '-', '.', '1.2.3', '1.500,5', '1 500']) {
      expect(parsed(text, goals, 2)).toBeUndefined();
    }
  });
});

describe('shown', () => {
  it('writes whole numbers in the language of the screen', () => {
    expect(shown(1500, numberFormat(1, undefined, 'en'))).toBe('1,500');
    expect(shown(1500, numberFormat(1, undefined, 'de'))).toBe('1.500');
    expect(shown(null, numberFormat(1, undefined, 'en'))).toBe('');
  });

  it('writes decimals with a step that is not whole', () => {
    expect(shown(0.2, numberFormat(0.1, undefined, 'en'))).toBe('0.2');
    expect(shown(7.5, numberFormat(0.5, undefined, 'es'))).toBe('7,5');
  });

  it('takes a format of its own', () => {
    expect(shown(3, numberFormat(1, { style: 'unit', unit: 'kilogram' }, 'en'))).toBe('3 kg');
  });
});

describe('plain', () => {
  it('writes the bare number for the field, with the decimal sign of the language', () => {
    expect(plain(12.5, numberFormat(1, euros, 'en'))).toBe('12.5');
    expect(plain(12.5, numberFormat(1, euros, 'es'))).toBe('12,5');
    expect(plain(1500, numberFormat(1, undefined, 'es'))).toBe('1500');
    expect(plain(null, numberFormat(1, undefined, 'en'))).toBe('');
  });

  it('writes what the stepper can read back', () => {
    for (const locale of ['en', 'es']) {
      const numbers = numberFormat(0.5, euros, locale);

      expect(parsed(plain(1234.5, numbers), { step: 0.5 }, decimalsOf(numbers))).toBe(1234.5);
    }
  });
});
