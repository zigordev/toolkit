import { type Product, products } from '@zigordev/tokens';

export function coloursOf(name: string): { readonly product?: Product } {
  const product = products.find((known) => known === name);
  return product === undefined ? {} : { product };
}

export const ownColours = coloursOf('template');
