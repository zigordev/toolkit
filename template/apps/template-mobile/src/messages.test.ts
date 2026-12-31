import { describe, expect, it } from 'vitest';
import { messages } from './messages';

describe('the messages', () => {
  it('are the web app’s texts, in both languages, with the same keys', () => {
    expect(messages.en.signIn.title).toBe('Sign in');
    expect(messages.es.signIn.title).toBe('Entrar');
    expect(Object.keys(messages.es).sort()).toEqual(Object.keys(messages.en).sort());
  });
});
