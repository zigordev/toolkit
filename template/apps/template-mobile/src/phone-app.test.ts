import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { isSupported } from '../../template-api/src/features/phone-app/versions';
import {
  type Answer,
  type AnswerMemory,
  keepAnswer,
  lastAnswer,
  questionOf,
  storeOf,
} from './phone-app';

const settings = {
  version: '1.4.0',
  ios: { appStoreUrl: 'https://apps.apple.com/app/id1' },
  android: { playStoreUrl: 'https://play.google.com/store/apps/details?id=com.example' },
};

const answer: Answer = { supported: true, features: { pushMessages: true } };

function memoryOf(text: string | null = null): AnswerMemory & { text: string | null } {
  return {
    text,
    read() {
      return this.text;
    },
    write(next) {
      this.text = next;
    },
  };
}

const broken: AnswerMemory = {
  read() {
    throw new Error('The phone is locked');
  },
  write() {
    throw new Error('The phone is locked');
  },
};

describe('questionOf', () => {
  it('names the phone and the version in app.json', () => {
    expect(questionOf(settings, 'ios')).toEqual({ platform: 'ios', version: '1.4.0' });
    expect(questionOf(settings, 'android')).toEqual({ platform: 'android', version: '1.4.0' });
  });

  it('asks without a version, which the API refuses, when the build has no settings', () => {
    expect(questionOf(null, 'ios')).toEqual({ platform: 'ios', version: '' });
  });
});

describe('storeOf', () => {
  it('gives each phone the address of its own store', () => {
    expect(storeOf(settings, 'ios')).toBe(settings.ios.appStoreUrl);
    expect(storeOf(settings, 'android')).toBe(settings.android.playStoreUrl);
  });

  it('gives nothing while the app is in no store', () => {
    expect(storeOf({ version: '1.4.0' }, 'ios')).toBeUndefined();
    expect(storeOf(null, 'android')).toBeUndefined();
  });
});

describe('the last answer', () => {
  it('comes back at the next start of the same version', () => {
    const memory = memoryOf();

    keepAnswer(memory, '1.4.0', answer);

    expect(lastAnswer(memory, '1.4.0')).toEqual(answer);
  });

  it('is gone after an update, so the new version never shows that it is too old', () => {
    const memory = memoryOf();

    keepAnswer(memory, '1.4.0', { supported: false, features: { pushMessages: false } });

    expect(lastAnswer(memory, '1.5.0')).toBeUndefined();
  });

  it.each([
    ['nothing', null],
    ['no JSON', '{"version":'],
    ['nothing as JSON', 'null'],
    ['no answer', '{"version":"1.4.0"}'],
    ['an answer that says too little', '{"version":"1.4.0","answer":{"supported":true}}'],
    [
      'an answer of another shape',
      '{"version":"1.4.0","answer":{"supported":"yes","features":{}}}',
    ],
  ])('is unknown when the phone kept %s', (_, text) => {
    expect(lastAnswer(memoryOf(text), '1.4.0')).toBeUndefined();
  });

  it('may miss a part that another build of the same version did not know', () => {
    const memory = memoryOf('{"version":"1.4.0","answer":{"supported":true,"features":{}}}');

    expect(lastAnswer(memory, '1.4.0')?.features.pushMessages).toBeUndefined();
  });

  it('is only a help: a phone that keeps nothing opens the app all the same', () => {
    expect(() => keepAnswer(broken, '1.4.0', answer)).not.toThrow();
    expect(lastAnswer(broken, '1.4.0')).toBeUndefined();
  });
});

describe('the version in app.json', () => {
  const { version } = JSON.parse(
    readFileSync(new URL('../app.json', import.meta.url), 'utf8')
  ).expo;

  it('has three numbers, as the API asks for', () => {
    expect(version).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it('is not older than the oldest one that the API takes, or nobody could use the app', () => {
    expect(isSupported('ios', version)).toBe(true);
    expect(isSupported('android', version)).toBe(true);
  });
});
