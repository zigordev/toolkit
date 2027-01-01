import { describe, expect, it } from 'vitest';
import { defaultRetry, nextDelay } from './retry.ts';

describe('nextDelay', () => {
  it('doubles the pause after each failed try, up to the most, with a random half', () => {
    expect(nextDelay(defaultRetry, 0, 0)).toBe(500);
    expect(nextDelay(defaultRetry, 0, 1)).toBe(1_000);
    expect(nextDelay(defaultRetry, 3, 1)).toBe(8_000);
    expect(nextDelay(defaultRetry, 10, 1)).toBe(30_000);
    expect(nextDelay(defaultRetry, 10, 0)).toBe(15_000);
  });
});
