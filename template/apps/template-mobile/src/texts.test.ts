import { createTranslator } from 'use-intl';
import { describe, expect, it } from 'vitest';
import type { CodeProblem, EmailedCodeKind } from './emailed-code';
import { messages } from './messages';
import { codeText, fieldText, googleText, problemText } from './texts';

const t = createTranslator({ locale: 'en', messages: messages.en });
const es = createTranslator({ locale: 'es', messages: messages.es });

describe('fieldText', () => {
  it('says nothing about a field without a problem', () => {
    expect(fieldText(t, undefined)).toBeUndefined();
  });

  it('says what a field needs, in the web app’s words', () => {
    expect(fieldText(t, 'required')).toBe(messages.en.fields.required);
    expect(fieldText(t, 'email')).toBe(messages.en.fields.email);
    expect(fieldText(es, 'required')).toBe(messages.es.fields.required);
  });

  it('gives the longest length of a note’s title and text', () => {
    expect(fieldText(t, 'title-too-long')).toBe(t('fields.tooLong', { max: 200 }));
    expect(fieldText(t, 'body-too-long')).toBe(t('fields.tooLong', { max: 10_000 }));
    expect(fieldText(t, 'title-too-long')).toContain('200');
  });

  it('gives the lengths of a password', () => {
    expect(fieldText(t, 'password-too-short')).toBe(t('fields.tooShort', { min: 15 }));
    expect(fieldText(t, 'password-too-long')).toBe(t('fields.tooLong', { max: 128 }));
    expect(fieldText(es, 'password-too-short')).toContain('15');
  });

  it('asks for all six digits of a code', () => {
    expect(fieldText(t, 'code-too-short')).toBe(messages.en.phone.codeTooShort);
  });

  it('asks to check the value for any other problem', () => {
    expect(fieldText(t, 'too_small')).toBe(messages.en.fields.invalid);
  });
});

describe('problemText', () => {
  it('names each problem of sign-in, in the web app’s words', () => {
    expect(problemText(t, 'wrong-credentials', 'x')).toBe(messages.en.problems.wrongCredentials);
    expect(problemText(t, 'not-verified', 'x')).toBe(messages.en.problems.notVerified);
    expect(problemText(t, 'wrong-code', 'x')).toBe(messages.en.problems.wrongCode);
    expect(problemText(t, 'too-many', 'x')).toBe(messages.en.problems.tooMany);
  });

  it('uses the screen’s own words when sign-in just failed', () => {
    expect(problemText(t, 'failed', messages.en.signIn.failed)).toBe(messages.en.signIn.failed);
  });
});

describe('codeText', () => {
  it('names the problems of sign-in as the other screens do', () => {
    const text = (problem: CodeProblem) => codeText(t, 'verify-email', problem, 'It failed.');

    expect(text('wrong-code')).toBe(messages.en.problems.wrongCode);
    expect(text('too-many')).toBe(messages.en.problems.tooMany);
    expect(text('failed')).toBe('It failed.');
  });

  it('tells a person whose address has an account already where to choose a new password', () => {
    expect(codeText(es, 'verify-email', 'wrong-credentials', '')).toBe(
      messages.es.phone.otherPassword
    );
  });

  it('names the way out after too many wrong codes, and where the link for a deletion works', () => {
    const locked = (kind: EmailedCodeKind) => codeText(t, kind, 'locked', '');

    expect(locked('verify-email')).toBe(messages.en.phone.tooManyCodes);
    expect(locked('reset-password')).toBe(messages.en.phone.tooManyCodes);
    expect(locked('delete-account')).toBe(messages.en.phone.tooManyCodesToDelete);
  });
});

describe('googleText', () => {
  it('says that Google is not available only when the API has no Google', () => {
    expect(googleText(t, 'unavailable')).toBe(messages.en.signIn.googleFailed);
    expect(googleText(t, 'failed')).toBe(messages.en.signIn.failed);
    expect(googleText(es, 'failed')).toBe(messages.es.signIn.failed);
  });

  it('names the other problems as sign-in with a password does', () => {
    expect(googleText(t, 'not-verified')).toBe(messages.en.problems.notVerified);
    expect(googleText(t, 'too-many')).toBe(messages.en.problems.tooMany);
  });
});
