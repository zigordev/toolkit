import { describe, expect, it } from 'vitest';
import { otherLocale } from '../../test/locale.ts';
import { defaultLocale } from './locales.ts';
import { messagesOf } from './messages.ts';

interface Config {
  readonly locale: string;
  readonly messages: unknown;
  readonly timeZone: string;
}

type Make = (params: { readonly requestLocale: Promise<string | undefined> }) => Promise<Config>;

async function configFor(requested: string | undefined): Promise<Config> {
  const { default: config } = await import('./request.ts');
  return (config as unknown as Make)({ requestLocale: Promise.resolve(requested) });
}

describe('the request config', () => {
  it('gives the language of the address and its messages', async () => {
    const config = await configFor(otherLocale);

    expect(config.locale).toBe(otherLocale);
    expect(config.timeZone).toBe('UTC');
    expect(config.messages).toBe(messagesOf(otherLocale));
  });

  it('gives the first language for an address without a language the app knows', async () => {
    for (const requested of [undefined, 'fr', 'es-ES']) {
      const config = await configFor(requested);

      expect(config.locale).toBe(defaultLocale);
      expect(config.messages).toBe(messagesOf(defaultLocale));
    }
  });
});
