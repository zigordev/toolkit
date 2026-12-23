import { describe, expect, it } from 'vitest';
import { currentHref, isCurrentPlace, tabRole } from './places.ts';

describe('tabRole', () => {
  it('makes each tab a tab for TalkBack', () => {
    expect(tabRole('android')).toBe('tab');
  });

  it('makes each tab a button for VoiceOver, because iOS has no tab role, as Expo Router does', () => {
    expect(tabRole('ios')).toBe('button');
  });
});

describe('isCurrentPlace', () => {
  it('takes the start page only for itself', () => {
    expect(isCurrentPlace('/', '/')).toBe(true);
    expect(isCurrentPlace('/', '/notes')).toBe(false);
  });

  it('takes a place for itself and for the pages under it', () => {
    expect(isCurrentPlace('/notes', '/notes')).toBe(true);
    expect(isCurrentPlace('/notes', '/notes/12')).toBe(true);
  });

  it('leaves a page whose path only starts with the same letters', () => {
    expect(isCurrentPlace('/notes', '/notesbook')).toBe(false);
    expect(isCurrentPlace('/notes', '/')).toBe(false);
  });
});

describe('currentHref', () => {
  it('picks the longest place that holds the page, as the web does', () => {
    const hrefs = ['/', '/games', '/games/pairs'];

    expect(currentHref(hrefs, '/games/pairs/3')).toBe('/games/pairs');
    expect(currentHref(hrefs, '/games/7')).toBe('/games');
    expect(currentHref(hrefs, '/')).toBe('/');
  });

  it('finds none for a page outside every place', () => {
    expect(currentHref(['/games', '/players'], '/settings')).toBeUndefined();
    expect(currentHref([], '/games')).toBeUndefined();
  });
});
