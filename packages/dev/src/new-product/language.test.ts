import { describe, expect, it } from 'vitest';
import { startingIn } from './language.ts';

const manual = 'Each page has two addresses: English at `/notes`, Spanish at `/es/notes`.';

describe('startingIn', () => {
  it('turns the addresses around with Spanish first, and nothing with English first', () => {
    expect(startingIn('es', 'docs/user-manual.md', manual)).toBe(
      'Each page has two addresses: Spanish at `/notes`, English at `/en/notes`.'
    );
    expect(startingIn('en', 'docs/user-manual.md', manual)).toBe(manual);
  });

  it('leaves a file alone that it has no change for', () => {
    expect(startingIn('es', 'docs/local-first-start.md', manual)).toBe(manual);
  });

  it('names the file that lost the words it turns around', () => {
    expect(() => startingIn('es', 'docs/user-manual.md', 'One address.')).toThrow(
      '"English at `/notes`, Spanish at `/es/notes`" stands 0 times in docs/user-manual.md where it should stand once'
    );
  });
});
