import { describe, expect, it } from 'vitest';
import { canStep, clamp, parsed, shown, stepped } from './stepper.ts';

const goals = { min: 0, max: 20, step: 1 };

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

describe('parsed', () => {
  it('reads a whole number, within the bounds', () => {
    expect(parsed('7', goals)).toBe(7);
    expect(parsed(' 12 ', goals)).toBe(12);
    expect(parsed('99', goals)).toBe(20);
    expect(parsed('-4', { step: 1 })).toBe(-4);
  });

  it('empties the stepper on an empty field, and refuses anything else', () => {
    expect(parsed('', goals)).toBeNull();
    expect(parsed('2.5', goals)).toBeUndefined();
    expect(parsed('two', goals)).toBeUndefined();
  });
});

describe('shown', () => {
  it('writes whole numbers in the language of the screen', () => {
    expect(shown(1500, undefined, 'en')).toBe('1,500');
    expect(shown(1500, undefined, 'de')).toBe('1.500');
    expect(shown(null, undefined, 'en')).toBe('');
  });

  it('takes a format of its own', () => {
    expect(shown(3, { style: 'unit', unit: 'kilogram' }, 'en')).toBe('3 kg');
  });
});
