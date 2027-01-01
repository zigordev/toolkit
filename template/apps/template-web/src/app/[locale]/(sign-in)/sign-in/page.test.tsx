import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { linksIn, markupOf as render } from '../../../../../test/markup.tsx';
import { asHtml, textsIn } from '../../../../../test/texts.ts';
import { defaultLocale } from '../../../../i18n/locales.ts';
import type { AddressValue } from '../../../../lib/paths.ts';

const request = vi.hoisted(() => ({ cookie: '' }));

vi.mock('next/headers.js', () => ({
  headers: async () => new Headers(request.cookie === '' ? {} : { cookie: request.cookie }),
}));

const session = {
  user: {
    id: '01938c2e-0000-7000-8000-000000000001',
    email: 'ada@example.com',
    name: 'Ada Lovelace',
    emailVerified: true,
    image: null,
    createdAt: '2026-11-25T10:00:00.000Z',
    updatedAt: '2026-11-25T10:00:00.000Z',
  },
  session: {
    id: '01938c2e-0000-7000-8000-000000000002',
    userId: '01938c2e-0000-7000-8000-000000000001',
    expiresAt: '2026-12-02T10:00:00.000Z',
    createdAt: '2026-11-25T10:00:00.000Z',
    updatedAt: '2026-11-25T10:00:00.000Z',
  },
};

let server: Server;
const t = textsIn(defaultLocale);
const text = (value: string) => asHtml(value);

beforeEach(async () => {
  server = createServer((incoming, response) => {
    response.writeHead(200, { 'content-type': 'application/json' });
    response.end(JSON.stringify(incoming.headers.cookie === undefined ? null : session));
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  vi.stubEnv('OTEL_SERVICE_NAME', 'template-web');
  vi.stubEnv('LOG_LEVEL', 'error');
  vi.stubEnv('APP_URL', 'http://template.localhost');
  vi.stubEnv('API_URL', `http://127.0.0.1:${(server.address() as AddressInfo).port}`);
});

afterEach(async () => {
  request.cookie = '';
  await new Promise((resolve) => server.close(resolve));
  vi.unstubAllEnvs();
  vi.resetModules();
  Reflect.deleteProperty(globalThis, Symbol.for('zigordev.template-web.logger'));
});

describe('the sign-in page', () => {
  it('offers Google, a passkey and the password on a card, in that order, and the way to sign up', async () => {
    const { default: SignIn } = await import('./page.tsx');

    const html = render(await SignIn({ searchParams: Promise.resolve({}) }));

    const heading = t('signIn.heading', { product: t('app.name') });
    expect(html).toContain(`<h1 class="ds-sign-in-frame__title">${text(heading)}</h1>`);
    const order = [
      '<div class="ds-sign-in-frame__card">',
      `>${text(t('signIn.google'))}</button>`,
      `>${text(t('signIn.passkey'))}</button>`,
      `<div class="ds-divider">${text(t('signIn.or'))}</div>`,
      'name="email"',
      'name="password"',
      `<a href="/forgot-password">${text(t('signIn.forgot'))}</a>`,
      `>${text(t('signIn.submit'))}</button>`,
      `<p class="ds-sign-in-frame__foot">${text(t('signIn.noAccount'))} <a href="/sign-up">${text(t('signIn.signUp'))}</a></p>`,
    ].map((part) => html.indexOf(part));
    expect(order).not.toContain(-1);
    expect(order).toEqual([...order].sort((one, other) => one - other));
  });

  it('leads home from its logo', async () => {
    const { default: SignIn } = await import('./page.tsx');

    const html = render(await SignIn({ searchParams: Promise.resolve({}) }));

    expect(linksIn(html)).toEqual(['/', '/forgot-password', '/sign-up']);
    expect(html).toMatch(
      new RegExp(
        `<a aria-label="${text(t('app.home'))}" href="/"><img class="[^"]+" src="/icon.svg" alt="" width="56" height="56"/></a>`
      )
    );
  });

  it('keeps the page that a person asked for on the way to sign up or to a new password', async () => {
    const { default: SignIn } = await import('./page.tsx');

    const next = '/notes?status=open';
    const html = render(await SignIn({ searchParams: Promise.resolve({ next }) }));

    expect(html).toContain('href="/sign-up?next=%2Fnotes%3Fstatus%3Dopen"');
    expect(html).toContain('href="/forgot-password?next=%2Fnotes%3Fstatus%3Dopen"');
  });

  it('sends a person who is signed in on to where they were going', async () => {
    request.cookie = 'template.session_token=abc';
    const { default: SignIn } = await import('./page.tsx');

    await expect(
      SignIn({ searchParams: Promise.resolve({ next: '/notes' }) })
    ).rejects.toMatchObject({
      digest: expect.stringContaining(';/notes;'),
    });
  });

  it('sends them to the start page when the address names another site or two pages', async () => {
    request.cookie = 'template.session_token=abc';
    const { default: SignIn } = await import('./page.tsx');

    for (const next of ['/\\evil.example', ['/notes', '/account']]) {
      await expect(SignIn({ searchParams: Promise.resolve({ next }) })).rejects.toMatchObject({
        digest: expect.stringContaining(';/;'),
      });
    }
  });
});

describe('the account page', () => {
  it('shows who is signed in, with passkeys, two-factor, signing out and deletion', async () => {
    request.cookie = 'template.session_token=abc';
    const { default: Account } = await import('../../(app)/account/page.tsx');

    const html = render(await Account());

    expect(html).toContain(
      text(t('account.who', { name: 'Ada Lovelace', email: 'ada@example.com' }))
    );
    expect(html).toContain(text(t('account.addPasskey')));
    expect(html).toContain(text(t('account.turnOn')));
    expect(html).toContain(text(t('account.signOut')));
    expect(html).toContain(text(t('account.delete')));
  });

  it('sends a person who is not signed in to the sign-in page, and back afterwards', async () => {
    const { default: Account } = await import('../../(app)/account/page.tsx');

    await expect(Account()).rejects.toMatchObject({
      digest: expect.stringContaining('/sign-in?next=%2Faccount'),
    });
  });
});

describe('the sign-up and two-factor pages', () => {
  it('ask for a name, an email and a password of 15 to 128 characters', async () => {
    const { default: SignUp } = await import('../sign-up/page.tsx');

    const html = render(await SignUp({ searchParams: Promise.resolve({}) }));

    expect(html).toContain(`<h1 class="ds-sign-in-frame__title">${text(t('signUp.title'))}</h1>`);
    expect(html).toContain('name="name"');
    expect(html).toContain(text(t('signUp.passwordHint', { min: 15, max: 128 })));
    expect(html).toContain('minLength="15"');
    expect(html).toContain('maxLength="128"');
    expect(html).toContain('href="/sign-in"');
  });

  it('keep the page that a person asked for, and never one of another site', async () => {
    const { default: SignUp } = await import('../sign-up/page.tsx');
    const linkFor = async (next: AddressValue) =>
      render(await SignUp({ searchParams: Promise.resolve({ next }) })).match(
        /href="(\/sign-in[^"]*)"/
      )?.[1];

    expect(await linkFor('/notes?status=open')).toBe('/sign-in?next=%2Fnotes%3Fstatus%3Dopen');
    expect(await linkFor('//evil.example')).toBe('/sign-in?next=%2F');
    expect(await linkFor('/\\evil.example')).toBe('/sign-in?next=%2F');
    expect(await linkFor(['/notes', '/account'])).toBe('/sign-in?next=%2F');
  });

  it('take a code from the authenticator app or a backup code, and can trust the device', async () => {
    const { default: TwoFactor } = await import('../two-factor/page.tsx');

    const html = render(await TwoFactor({ searchParams: Promise.resolve({}) }));

    expect(html).toContain(
      `<h1 class="ds-sign-in-frame__title">${text(t('twoFactor.title'))}</h1>`
    );
    expect(html).toContain('name="code"');
    expect(html).toContain(text(t('twoFactor.trust', { days: 30 })));
  });
});
