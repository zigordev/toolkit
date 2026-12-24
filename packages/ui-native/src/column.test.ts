import { describe, expect, it } from 'vitest';
import { measuredStyle, widestOf, withWidth } from './column.ts';

describe('widestOf', () => {
  it('takes the widest of the widths the items measured', () => {
    expect(widestOf({ a: 31.5, b: 48.25, c: 40 })).toBe(48.25);
  });

  it('is 0 before any item has measured itself', () => {
    expect(widestOf({})).toBe(0);
  });
});

describe('withWidth', () => {
  it('adds the width an item measured', () => {
    expect(withWidth({ a: 30 }, 'b', 42)).toEqual({ a: 30, b: 42 });
  });

  it('keeps the same record when the width did not change, so nothing draws again', () => {
    const widths = { a: 30 };
    expect(withWidth(widths, 'a', 30)).toBe(widths);
  });

  it('replaces the width of an item that measured itself again', () => {
    expect(withWidth({ a: 30, b: 42 }, 'b', 36)).toEqual({ a: 30, b: 36 });
  });

  it('forgets an item that left, so the column can narrow again', () => {
    const widths = withWidth({ a: 30, b: 42 }, 'b', undefined);
    expect(widths).toEqual({ a: 30 });
    expect(widestOf(widths)).toBe(30);
  });

  it('keeps the same record when an item it never had leaves', () => {
    const widths = { a: 30 };
    expect(withWidth(widths, 'b', undefined)).toBe(widths);
  });
});

describe('measuredStyle', () => {
  it('lets measured words keep their own width inside a wider column', () => {
    expect(measuredStyle).toEqual({ alignSelf: 'flex-start' });
  });
});
