import { products } from '@zigordev/tokens';
import { describe, expect, it } from 'vitest';
import { coloursOf } from './product';

describe('coloursOf', () => {
  it.each(products)('gives %s its own colours', (name) => {
    expect(coloursOf(name)).toEqual({ product: name });
  });

  it('gives a product without colours of its own nothing, so it wears the default ones', () => {
    expect(coloursOf('no-such-product')).toEqual({});
  });
});
