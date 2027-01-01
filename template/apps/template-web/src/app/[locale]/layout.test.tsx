import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { otherLocale, testLocale } from '../../../test/locale.ts';
import { textsIn } from '../../../test/texts.ts';
import { defaultLocale } from '../../i18n/locales.ts';
import { generateMetadata } from './layout.tsx';

const request = vi.hoisted(() => ({ mode: undefined as string | undefined }));

vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) =>
      name === 'template.mode' && request.mode !== undefined ? { value: request.mode } : undefined,
  }),
}));

beforeEach(() => {
  vi.stubEnv('OTEL_SERVICE_NAME', 'template-web');
  vi.stubEnv('APP_URL', 'http://template.localhost');
  vi.stubEnv('API_URL', 'http://template-api:3000');
});

afterEach(() => {
  request.mode = undefined;
  vi.unstubAllEnvs();
  vi.resetModules();
});

async function layout(children: string): Promise<string> {
  const { default: LocaleLayout } = await import('./layout.tsx');
  return renderToStaticMarkup(
    await LocaleLayout({ children, params: Promise.resolve({ locale: testLocale.current }) })
  );
}

describe('the language layout', () => {
  it("gives every page its language, the product's colours and its title, and no shell", async () => {
    expect(await layout('page')).toBe(
      `<html lang="${defaultLocale}" data-product="template" data-mode="system"><head></head><body>page</body></html>`
    );
    expect(await generateMetadata()).toEqual({ title: textsIn(defaultLocale)('app.name') });
  });

  it('says that the page is in the other language when that is chosen', async () => {
    testLocale.current = otherLocale;

    expect((await layout('page')).startsWith(`<html lang="${otherLocale}" `)).toBe(true);
  });

  it('renders the same with browser monitoring on, which starts in the browser only', async () => {
    const without = await layout('page');
    vi.resetModules();
    vi.stubEnv('RUM_URL', '/rum');
    vi.stubEnv('OTEL_RESOURCE_ATTRIBUTES', 'deployment.environment.name=local');

    expect(await layout('page')).toBe(without);
  });

  it('draws the page in the mode the person chose, and in the system setting otherwise', async () => {
    request.mode = 'dark';
    expect(await layout('page')).toContain('data-product="template" data-mode="dark">');

    request.mode = 'sepia';
    expect(await layout('page')).toContain('data-product="template" data-mode="system">');
  });

  it('answers 404 for a language the app does not have', async () => {
    const { default: LocaleLayout } = await import('./layout.tsx');

    await expect(
      LocaleLayout({ children: 'page', params: Promise.resolve({ locale: 'fr' }) })
    ).rejects.toHaveProperty('digest', 'NEXT_HTTP_ERROR_FALLBACK;404');
  });
});
