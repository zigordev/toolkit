import { nativeTokens } from '@zigordev/tokens/native';
import { describe, expect, it } from 'vitest';
import { sheetEdge } from './style.ts';

const light = nativeTokens.default.light;

describe('sheetEdge', () => {
  it('keeps 16 points at the sides of a sheet on a phone, and 20 from 600 points', () => {
    expect(sheetEdge(light, false)).toBe(light['space-4']);
    expect(sheetEdge(light, true)).toBe(light['space-5']);
  });
});
