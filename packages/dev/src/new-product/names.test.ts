import { describe, expect, it } from 'vitest';
import { namesOf } from './names.ts';

describe('the names of a new product', () => {
  it('follow from its one name and the name that people see', () => {
    expect(namesOf('my-shop', 'My shop')).toEqual({
      name: 'my-shop',
      shown: 'My shop',
      snake: 'my_shop',
      upper: 'MY_SHOP',
      pascal: 'MyShop',
      bare: 'myshop',
    });
  });

  it('are all the same for a name of one word', () => {
    const { name, snake, bare, pascal } = namesOf('kini', 'Kini');

    expect([name, snake, bare, pascal]).toEqual(['kini', 'kini', 'kini', 'Kini']);
  });

  it.each(['My-shop', '1shop', 'my_shop', 'my--shop', 'shop-', ''])(
    'refuse the name "%s"',
    (name) => {
      expect(() => namesOf(name, 'My shop')).toThrow("cannot be a product's name");
    }
  );

  it.each(['', ' Shop', 'My  shop', "The owner's", 'a "shop"', 'Shop!'])(
    'refuse to show "%s"',
    (shown) => {
      expect(() => namesOf('my-shop', shown)).toThrow('cannot be the name that people see');
    }
  );

  it.each(['Co-Live', 'Trading bot', 'Ópera 2'])('show "%s"', (shown) => {
    expect(namesOf('my-shop', shown).shown).toBe(shown);
  });

  it("refuse a name that cannot be told from the template's own", () => {
    expect(() => namesOf('template-shop', 'Shop')).toThrow('a name with template in it');
    expect(() => namesOf('shop', 'Template shop')).toThrow('a name with template in it');
  });
});
