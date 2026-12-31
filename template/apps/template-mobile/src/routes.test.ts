import { describe, expect, it } from 'vitest';
import {
  isFront,
  isOpening,
  returnAddress,
  screenOf,
  screensAfterSignIn,
  sessionViewOf,
} from './routes';

describe('screensAfterSignIn', () => {
  it('opens the notes when nobody asked for a screen', () => {
    expect(screensAfterSignIn(undefined)).toEqual(['/notes']);
    expect(screensAfterSignIn('')).toEqual(['/notes']);
    expect(screensAfterSignIn('/notes')).toEqual(['/notes']);
    expect(screensAfterSignIn('/')).toEqual(['/notes']);
  });

  it('opens the screen a person came for on top of the notes, so going back leads there', () => {
    expect(screensAfterSignIn('/notes/new')).toEqual(['/notes', '/notes/new']);
    expect(screensAfterSignIn('/account')).toEqual(['/notes', '/account']);
  });

  it('never leaves the app for an address that a link brought along', () => {
    expect(screensAfterSignIn('https://evil.example')).toEqual(['/notes']);
    expect(screensAfterSignIn('//evil.example')).toEqual(['/notes']);
    expect(screensAfterSignIn(['/account', '/notes/new'])).toEqual(['/notes']);
  });
});

describe('screenOf', () => {
  const back = returnAddress('shop');

  it('is the sign-in screen that Google comes back to', () => {
    expect(back).toBe('shop://sign-in');
  });

  it.each(['code=abc', 'error=access_denied', 'state=x&code=abc'])(
    'opens no second screen for the answer %s, which the waiting screen takes itself',
    (answer) => {
      expect(screenOf({ path: `${back}?${answer}`, initial: false }, 'shop')).toBeNull();
    }
  );

  it('opens a fresh sign-in, without the code, when the answer had to start the app', () => {
    expect(screenOf({ path: `${back}?code=abc`, initial: true }, 'shop')).toBe('/sign-in');
  });

  it.each([
    'shop://sign-in',
    'shop://sign-in?next=%2Fnotes%2Fnew',
    'shop://notes/new',
    'shop://sign-in-help?code=abc',
    'other://sign-in?code=abc',
    '/notes',
  ])('leaves %s as it is', (path) => {
    expect(screenOf({ path, initial: false }, 'shop')).toBe(path);
    expect(screenOf({ path, initial: true }, 'shop')).toBe(path);
  });
});

describe('sessionViewOf', () => {
  it('goes on to the app as soon as the phone knows the person', () => {
    expect(sessionViewOf({ signedIn: true, asking: true, saved: undefined })).toBe('signed-in');
    expect(sessionViewOf({ signedIn: true, asking: false, saved: true })).toBe('signed-in');
  });

  it('greets a new person at once, without waiting for the API', () => {
    expect(sessionViewOf({ signedIn: false, asking: true, saved: false })).toBe('signed-out');
  });

  it('waits while the phone looks for a saved session, and while the API checks it', () => {
    expect(sessionViewOf({ signedIn: false, asking: true, saved: undefined })).toBe('waiting');
    expect(sessionViewOf({ signedIn: false, asking: false, saved: undefined })).toBe('waiting');
    expect(sessionViewOf({ signedIn: false, asking: true, saved: true })).toBe('waiting');
  });

  it('shows the start screen when the saved session is over, or the API gave no answer', () => {
    expect(sessionViewOf({ signedIn: false, asking: false, saved: true })).toBe('signed-out');
  });
});

describe('isOpening', () => {
  it('keeps the logo up until the phone knows whether somebody is signed in', () => {
    expect(isOpening('waiting', '/')).toBe(true);
    expect(isOpening('waiting', '/notes/new')).toBe(true);
  });

  it.each(['/', '/sign-in', '/sign-up', '/forgot-password', '/two-factor'])(
    'keeps it up for a signed-in person until the app has left %s',
    (path) => {
      expect(isFront(path)).toBe(true);
      expect(isOpening('signed-in', path)).toBe(true);
      expect(isOpening('signed-out', path)).toBe(false);
    }
  );

  it.each(['/notes', '/notes/new', '/account', '/a-page-that-is-not-there'])(
    'shows %s to everybody',
    (path) => {
      expect(isFront(path)).toBe(false);
      expect(isOpening('signed-in', path)).toBe(false);
      expect(isOpening('signed-out', path)).toBe(false);
    }
  );
});
