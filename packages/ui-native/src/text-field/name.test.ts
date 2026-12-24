import { describe, expect, it } from 'vitest';
import { fieldName } from './name.ts';

describe('fieldName', () => {
  it('points at the label on Android, where TalkBack reads a filled field without its own label', () => {
    expect(fieldName('android', 'Email', 'label-1')).toEqual({
      accessibilityLabelledBy: 'label-1',
    });
  });

  it('gives the words themselves on iOS, which has no link from a field to its label', () => {
    expect(fieldName('ios', 'Email', 'label-1')).toEqual({ accessibilityLabel: 'Email' });
  });
});
