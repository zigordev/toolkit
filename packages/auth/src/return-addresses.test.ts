import { describe, expect, it } from 'vitest';
import { encodedAddress } from './return-addresses.ts';

const site = 'http://localhost:3000';

describe('encodedAddress', () => {
  it.each([
    '/\u65e5\u672c?q=\u00f1#\u{1f600}',
    '/\u00f1and\u00fa/../\u65e5',
    '/%E6%97%A5\u65e5',
    '/a%\u65e5%2\u65e5',
    '/a b|\u65e5"\u65e5?<\u65e5>',
    '/\u00a0\u2028\ufeff\u{10ffff}',
    '/\uff0f\uff3c\u2215evil.example',
    'http://localhost:3000/\u65e5?q=\u65e5',
    'http://\uff4cocalhost:3000/\u65e5',
    'template://\u65e5/\u65e5?q=\u65e5',
    '/half\ud83d',
    '/\ude00half',
    '/\ud83d\ud83d\ude00\ude00',
    'http://localhost:3000/a\0b\u0001c\td\re\nf\u007fg\u0085h',
    '\u0001http://local\nhost:3000/\u65e5?q=\u0001#\u0001',
  ])('writes %j as a browser does, in ASCII alone', (address) => {
    const encoded = encodedAddress(address);

    expect(encoded).toMatch(/^\p{ASCII}+$/u);
    expect(new URL(encoded, site).href).toBe(new URL(address, site).href);
  });

  it('leaves an address in ASCII as it is', () => {
    const ascii = String.fromCodePoint(...Array.from({ length: 95 }, (_none, n) => 0x20 + n));

    expect(encodedAddress(ascii)).toBe(ascii);
    expect(encodedAddress(`${site}/${ascii}`)).toBe(`${site}/${ascii}`);
  });

  it.each(['/a\nb', '//evil.example/\u0001', '/a\u0085b', 'template://a\u0001', 'a\u007f'])(
    'leaves a control character to Better Auth, which refuses it there: %j',
    (address) => {
      expect(encodedAddress(address)).toBe(address);
    }
  );
});
