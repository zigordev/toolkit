import { describe, expect, it } from 'vitest';
import { type SheetView, scrollToMiddle } from './scroll.ts';

const view: SheetView = { scroll: 0, height: 600, content: 1800 };

describe('scrollToMiddle', () => {
  it('leaves the content where it is while the row shows', () => {
    expect(scrollToMiddle(view, 0, 48)).toBe(0);
    expect(scrollToMiddle(view, 552, 48)).toBe(0);
    expect(scrollToMiddle({ ...view, scroll: 700 }, 700, 48)).toBe(700);
  });

  it('brings a row past either edge to the middle, so its neighbours show on both sides', () => {
    expect(scrollToMiddle(view, 1000, 48)).toBe(724);
    expect(scrollToMiddle({ ...view, scroll: 1100 }, 500, 48)).toBe(224);
  });

  it('brings a row that is cut by an edge to the middle', () => {
    expect(scrollToMiddle(view, 553, 48)).toBe(277);
  });

  it('never scrolls past the start or the end of the content', () => {
    expect(scrollToMiddle(view, 1752, 48)).toBe(1200);
    expect(scrollToMiddle({ ...view, scroll: 900 }, 12, 48)).toBe(0);
  });

  it('keeps to whole points', () => {
    expect(scrollToMiddle({ ...view, height: 601 }, 1000, 48)).toBe(724);
  });
});
