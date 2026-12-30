import { describe, expect, it } from 'vitest';
import { localPath, withNext } from './paths.ts';

describe('localPath', () => {
  it.each([
    ['/notes', '/notes'],
    ['/notes?status=open', '/notes?status=open'],
    ['/notes/new?from=/account#title', '/notes/new?from=/account#title'],
    ['/notes?q=Peña', '/notes?q=Pe%C3%B1a'],
    ['/notes?next=%2Fjoin%5C', '/notes?next=%2Fjoin%5C'],
    ['/notes/../account', '/account'],
    ['/', '/'],
  ])('keeps %s, a page of this site', (value, page) => {
    expect(localPath(value)).toBe(page);
  });

  it.each([[undefined], ['']])('opens the account page when %j asks for no page', (value) => {
    expect(localPath(value)).toBe('/account');
  });

  it.each([
    ['https://evil.example'],
    ['javascript:alert(1)'],
    ['evil.example'],
    ['//'],
    ['//evil.example/steal'],
    ['/\\evil.example'],
    ['/\\/evil.example'],
    ['/\t/evil.example'],
    ['/\n/evil.example'],
    ['/.//evil.example'],
    ['/%2e//evil.example'],
    ['/notes/..//evil.example'],
  ])('opens the start page for %j, and never another site', (value) => {
    expect(localPath(value)).toBe('/');
  });

  it.each([['/notes%2Fnew'], ['/notes%5cnew'], ['/notes?q=a\\b'], ['/notes#a\\b']])(
    'opens the start page for %s, which the sign-in service refuses',
    (value) => {
      expect(localPath(value)).toBe('/');
    }
  );

  it('opens the start page for an address that names two pages', () => {
    expect(localPath(['/notes', '/account'])).toBe('/');
  });
});

describe('withNext', () => {
  it('carries the page along, unless it is the one that opens anyway', () => {
    expect(withNext('/sign-up', '/notes?status=open')).toBe(
      '/sign-up?next=%2Fnotes%3Fstatus%3Dopen'
    );
    expect(withNext('/sign-up', '/')).toBe('/sign-up?next=%2F');
    expect(withNext('/sign-up', '/account')).toBe('/sign-up');
  });

  it('gives back the same page when the next address is read', () => {
    const page = '/notes?status=open&q=a%26b#top';
    const { searchParams } = new URL(withNext('/sign-in', page), 'https://this-site.example');

    expect(localPath(searchParams.get('next') ?? undefined)).toBe(page);
  });
});
