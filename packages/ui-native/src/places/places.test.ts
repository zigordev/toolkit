import { describe, expect, it } from 'vitest';
import {
  currentHref,
  isCurrentPlace,
  type Place,
  placeLabel,
  shownBadge,
  tabListRole,
  tabRole,
} from './places.ts';

const picks: Place = { href: '/picks', label: 'Picks', icon: 'list-checks' };

describe('tabRole', () => {
  it('makes each tab a tab for TalkBack', () => {
    expect(tabRole('android')).toBe('tab');
  });

  it('makes each tab a button for VoiceOver, because iOS has no tab role, as Expo Router does', () => {
    expect(tabRole('ios')).toBe('button');
  });
});

describe('tabListRole', () => {
  it('makes the row of tabs a tab list for TalkBack', () => {
    expect(tabListRole('android')).toBe('tablist');
  });

  it('makes it a tab bar on iOS, where React Native gives the tab list no meaning', () => {
    expect(tabListRole('ios')).toBe('tabbar');
  });
});

describe('placeLabel', () => {
  it('says the name of a place, and the words of its badge after it', () => {
    expect(placeLabel(picks)).toBe('Picks');
    expect(placeLabel({ ...picks, badge: { count: 3, label: '3 picks missing' } })).toBe(
      'Picks, 3 picks missing'
    );
    expect(placeLabel({ ...picks, badge: { label: 'New picks' } })).toBe('Picks, New picks');
  });

  it('leaves out the words of a badge that counts 0, which nobody sees, as on the web', () => {
    const none = { ...picks, badge: { count: 0, label: '0 picks missing' } };

    expect(shownBadge(none)).toBeUndefined();
    expect(placeLabel(none)).toBe('Picks');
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
