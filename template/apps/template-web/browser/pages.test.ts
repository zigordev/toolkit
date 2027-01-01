import { type ChildProcess, spawn } from 'node:child_process';
import { lookup } from 'node:dns/promises';
import { existsSync } from 'node:fs';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { createRequire } from 'node:module';
import {
  type AddressInfo,
  createServer as createTcpServer,
  type Server as TcpServer,
} from 'node:net';
import { join } from 'node:path';
import { text } from 'node:stream/consumers';
import { fileURLToPath } from 'node:url';
import AxeBuilder from '@axe-core/playwright';
import {
  type Browser,
  type BrowserContext,
  type BrowserContextOptions,
  chromium,
  type Locator,
  type Page,
} from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { defaultLocale, type Locale, locales } from '../src/i18n/locales.ts';
import { otherLocale } from '../test/locale.ts';
import { textsIn } from '../test/texts.ts';

declare global {
  interface Window {
    blockedByPolicy: string[];
    ranWithoutNonce?: boolean;
    titles: string[];
  }
}

const folder = fileURLToPath(new URL('..', import.meta.url));
const next = createRequire(import.meta.url).resolve('next/dist/bin/next');
const sessionCookie = 'template.session_token';
const signedInNow = `${sessionCookie}=stand-in; Path=/; HttpOnly`;
const withSecondStep = 'grace@example.com';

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

const note = {
  id: '01938c2e-0000-7000-8000-0000000000aa',
  title: 'Buy milk',
  body: 'Two litres',
  status: 'open',
  createdAt: '2026-11-26T10:00:00.000Z',
  updatedAt: '2026-11-26T10:00:00.000Z',
};

const created = {
  ...note,
  id: '01938c2e-0000-7000-8000-0000000000bb',
  title: 'Bake bread',
  body: '',
};

interface Visit {
  readonly path: string;
  readonly signedIn: boolean;
  readonly status: number;
}

const visits: readonly Visit[] = [
  { path: '/', signedIn: false, status: 200 },
  { path: '/sign-in', signedIn: false, status: 200 },
  { path: '/sign-up', signedIn: false, status: 200 },
  { path: '/two-factor', signedIn: false, status: 200 },
  { path: '/forgot-password', signedIn: false, status: 200 },
  { path: '/reset-password?token=stand-in', signedIn: false, status: 200 },
  { path: '/reset-password?error=INVALID_TOKEN', signedIn: false, status: 200 },
  { path: '/account', signedIn: true, status: 200 },
  { path: '/notes', signedIn: true, status: 200 },
  { path: '/notes/new', signedIn: true, status: 200 },
  { path: `/notes/${note.id}`, signedIn: true, status: 200 },
  { path: '/no-such-page', signedIn: false, status: 404 },
];

const schemes = ['light', 'dark'] as const;

function addressIn(locale: Locale, path: string): string {
  if (locale === defaultLocale) {
    return path;
  }
  return path === '/' ? `/${locale}` : `/${locale}${path}`;
}

interface Live {
  visitor?: string;
  changedAt: number;
  readonly streams: Set<ServerResponse>;
}

const live: Live = { changedAt: 0, streams: new Set() };
const sessions = { refused: false };
const resetLink = { opens: '' };
const asked = { notes: 0 };
let listed = [note];

let api: Server;
let app: ChildProcess;
let output = '';
let base = '';
let browser: Browser;

function answer(response: ServerResponse, body: unknown, status = 200): void {
  response.writeHead(status, { 'content-type': 'application/json' });
  response.end(JSON.stringify(body));
}

async function signIn(request: IncomingMessage, response: ServerResponse): Promise<void> {
  const { email, callbackURL: url } = JSON.parse(await text(request));
  if (email === withSecondStep) {
    answer(response, { twoFactorRedirect: true, twoFactorMethods: ['totp'] });
    return;
  }
  response.setHeader('set-cookie', signedInNow);
  answer(response, { redirect: url !== undefined, url, token: 'stand-in', user: session.user });
}

async function sendResetLink(request: IncomingMessage, response: ServerResponse): Promise<void> {
  const { redirectTo } = JSON.parse(await text(request));
  resetLink.opens = redirectTo;
  answer(response, { status: true, message: 'The same for every address' });
}

function standInApi(): Server {
  return createServer((request, response) => {
    const { pathname: path, searchParams } = new URL(request.url ?? '/', 'http://stand-in');
    const signedIn = (request.headers.cookie ?? '').includes(`${sessionCookie}=`);
    if (path === '/api/auth/get-session') {
      answer(response, signedIn ? session : null, sessions.refused ? 500 : 200);
    } else if (path === '/api/auth/sign-in/email' && request.method === 'POST') {
      void signIn(request, response);
    } else if (path === '/api/auth/two-factor/verify-totp' && request.method === 'POST') {
      response.setHeader('set-cookie', signedInNow);
      answer(response, { token: 'stand-in', user: session.user });
    } else if (path === '/api/auth/request-password-reset' && request.method === 'POST') {
      void sendResetLink(request, response);
    } else if (path === '/api/auth/reset-password' && request.method === 'POST') {
      answer(response, { status: true });
    } else if (path === '/api/auth/sign-out' && request.method === 'POST') {
      response.setHeader('set-cookie', `${sessionCookie}=; Path=/; Max-Age=0; HttpOnly`);
      answer(response, { success: true });
    } else if (path === '/health') {
      answer(response, { status: 'ok' });
    } else if (path === '/api/v1/notes' && request.method === 'POST') {
      answer(response, created, 201);
    } else if (path === '/api/v1/live') {
      response.writeHead(200, {
        'content-type': 'text/event-stream; charset=utf-8',
        'cache-control': 'no-cache, no-transform',
      });
      response.write(': ready\n\n');
      const cookies = (request.headers.cookie ?? '').split('; ');
      if (live.visitor === undefined || !cookies.includes(`${sessionCookie}=${live.visitor}`)) {
        response.end();
        return;
      }
      live.streams.add(response);
      response.on('close', () => live.streams.delete(response));
      const drawnAt = searchParams.get('drawnAt');
      if (drawnAt !== null && Number(drawnAt) <= live.changedAt) {
        response.write('event: resync\ndata: {}\n\n');
      }
    } else if (path === '/api/v1/notes') {
      answer(response, { items: listed });
    } else if (path === '/api/v1/notes/counts') {
      const open = listed.filter((item) => item.status === 'open').length;
      answer(response, { open, done: listed.length - open });
    } else {
      asked.notes += 1;
      const found = [...listed, created].find(({ id }) => path === `/api/v1/notes/${id}`);
      answer(response, found ?? { title: 'Not found' }, found === undefined ? 404 : 200);
    }
  });
}

function listenOn(server: TcpServer, port: number, host: string): Promise<boolean> {
  return new Promise((resolve) => {
    server.once('error', () => resolve(false));
    server.listen(port, host, () => resolve(true));
  });
}

async function freePort(): Promise<number> {
  const found = await lookup('localhost', { all: true });
  const [first = 'localhost', ...others] = [...new Set(found.map((entry) => entry.address))];
  for (let tries = 0; tries < 100; tries += 1) {
    const probe = createTcpServer();
    await listenOn(probe, 0, first);
    const { port } = probe.address() as AddressInfo;
    const checks = others.map((host) => ({ host, server: createTcpServer() }));
    const free = await Promise.all(checks.map(({ host, server }) => listenOn(server, port, host)));
    await Promise.all(
      [probe, ...checks.map(({ server }) => server)].map(
        (server) => new Promise((resolve) => server.close(resolve))
      )
    );
    if (free.every(Boolean)) {
      return port;
    }
  }
  throw new Error('no port was free on every address of localhost');
}

async function ready(seconds: number): Promise<void> {
  const deadline = Date.now() + seconds * 1000;
  while (Date.now() < deadline) {
    const up = await fetch(`${base}/health`).then(
      (response) => response.ok,
      () => false
    );
    if (up) {
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error(`the web app did not get ready:\n${output}`);
}

beforeAll(async () => {
  if (!existsSync(join(folder, '.next', 'BUILD_ID'))) {
    throw new Error('run pnpm build first');
  }
  api = standInApi();
  await new Promise<void>((resolve) => api.listen(0, '127.0.0.1', resolve));
  const port = await freePort();
  base = `http://localhost:${port}`;
  app = spawn(process.execPath, [next, 'start', '-p', String(port), '-H', 'localhost'], {
    cwd: folder,
    env: {
      PATH: process.env.PATH,
      NODE_ENV: 'production',
      NEXT_TELEMETRY_DISABLED: '1',
      OTEL_SERVICE_NAME: 'template-web',
      LOG_LEVEL: 'warn',
      APP_URL: base,
      API_URL: `http://127.0.0.1:${(api.address() as AddressInfo).port}`,
      RUM_URL: '/rum',
      OTEL_RESOURCE_ATTRIBUTES: 'deployment.environment.name=test',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  app.stdout?.on('data', (chunk: Buffer) => {
    output += chunk.toString();
  });
  app.stderr?.on('data', (chunk: Buffer) => {
    output += chunk.toString();
  });
  await ready(30);
  browser = await chromium.launch();
});

afterAll(async () => {
  await browser?.close();
  app?.kill('SIGKILL');
  await new Promise((resolve) => api?.close(resolve));
});

async function watchedContext(options: BrowserContextOptions = {}): Promise<BrowserContext> {
  const context = await browser.newContext(options);
  await context.route(`${base}/rum`, (route) => route.fulfill({ status: 204 }));
  await context.addInitScript(() => {
    window.blockedByPolicy = [];
    document.addEventListener('securitypolicyviolation', (event) => {
      window.blockedByPolicy.push(`${event.violatedDirective} ${event.blockedURI}`);
    });
  });
  return context;
}

const cases = visits.flatMap((visit) =>
  locales.flatMap((locale) => schemes.map((scheme) => ({ ...visit, locale, scheme })))
);

describe('every page', () => {
  it.concurrent.for(cases)(
    '$path in $locale and $scheme has no axe finding and breaks no rule of the policy',
    async ({ path, signedIn, status, locale, scheme }, { expect }) => {
      const context = await watchedContext({ locale, colorScheme: scheme });
      if (signedIn) {
        await context.addCookies([{ name: sessionCookie, value: 'stand-in', url: base }]);
      }
      const page = await context.newPage();
      const errors: string[] = [];
      const ownStatus = `the server responded with a status of ${status}`;
      page.on('console', (message) => {
        if (message.type() === 'error' && !(status !== 200 && message.text().includes(ownStatus))) {
          errors.push(message.text());
        }
      });
      page.on('pageerror', (error) => errors.push(error.message));

      try {
        const response = await page.goto(`${base}${addressIn(locale, path)}`, {
          waitUntil: 'networkidle',
        });

        expect(response?.status()).toBe(status);
        expect(page.url()).toBe(`${base}${addressIn(locale, path)}`);
        if (status === 200) {
          const { pathname } = new URL(path, base);
          expect(response?.headers().link).toContain(
            `<${base}${addressIn(otherLocale, pathname)}>; rel="alternate"; hreflang="${otherLocale}"`
          );
          expect(response?.headers().link).toContain(
            `<${base}${pathname}>; rel="alternate"; hreflang="x-default"`
          );
        }
        expect(response?.headers()['content-security-policy']).toMatch(
          /script-src 'self' 'nonce-[^']+' 'strict-dynamic'/
        );
        expect(await page.getAttribute('html', 'lang')).toBe(locale);
        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(
          violations.map(
            (violation) =>
              `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`
          )
        ).toEqual([]);
        expect(await page.evaluate(() => window.blockedByPolicy)).toEqual([]);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    }
  );
});

function titleOf(locale: Locale, page: string): string {
  const t = textsIn(locale);
  return t('app.pageTitle', { page, product: t('app.name') });
}

function selectorIn(locale: Locale): string {
  const t = textsIn(locale);
  return `${t('language.label')} ${t(`language.${locale}`)}`;
}

async function firstTitles(path: string, signedIn: boolean): Promise<string[]> {
  const response = await fetch(`${base}${path}`, {
    headers: signedIn ? { cookie: `${sessionCookie}=stand-in` } : {},
  });
  const [head = ''] = (await response.text()).split('</head>');
  return [...head.matchAll(/<title>([^<]*)<\/title>/g)].map(([, title]) => title ?? '');
}

describe('the title of a page', () => {
  it.each(locales)('stands once in the first HTML, and no two are alike, in %s', async (locale) => {
    const pages = new Map(visits.map((visit) => [new URL(visit.path, base).pathname, visit]));
    const found = await Promise.all(
      [...pages].map(async ([page, { path, signedIn }]) => ({
        page,
        titles: await firstTitles(addressIn(locale, path), signedIn),
      }))
    );

    const name = textsIn(locale)('app.name');
    const says = ({ titles }: (typeof found)[number]) => titles.join(' + ');
    expect(
      found.filter(({ titles }) => titles.length !== 1 || !titles[0]?.replace(name, '').trim())
    ).toEqual([]);
    expect(found.filter((one) => !says(one).includes(name))).toEqual([]);
    expect(
      found.filter((one) => found.some((other) => other !== one && says(other) === says(one)))
    ).toEqual([]);
  });

  it('follows each move by a link, and a screen reader hears it', async () => {
    const context = await watchedContext({ locale: defaultLocale });
    await context.addCookies([{ name: sessionCookie, value: 'stand-in', url: base }]);
    const page = await context.newPage();
    const t = textsIn(defaultLocale);
    const heard = page.locator('#__next-route-announcer__');
    try {
      await page.goto(`${base}/account`, { waitUntil: 'networkidle' });
      expect(await heard.textContent()).toBe('');

      await page.getByRole('link', { name: t('nav.notes') }).click();
      await heard.getByText(titleOf(defaultLocale, t('notes.title')), { exact: true }).waitFor();
      expect(await page.title()).toBe(titleOf(defaultLocale, t('notes.title')));

      await page.getByRole('link', { name: note.title }).click();
      await heard.getByText(titleOf(defaultLocale, note.title), { exact: true }).waitFor();
      expect(await page.title()).toBe(titleOf(defaultLocale, note.title));
      expect(await page.evaluate(() => window.blockedByPolicy)).toEqual([]);
    } finally {
      await context.close();
    }
  });
});

describe('the front page', () => {
  it.each(locales)('sends someone who is signed in to their notes in %s', async (locale) => {
    const context = await watchedContext({ locale });
    await context.addCookies([{ name: sessionCookie, value: 'stand-in', url: base }]);
    const page = await context.newPage();
    try {
      await page.goto(`${base}${addressIn(locale, '/')}`, { waitUntil: 'networkidle' });

      expect(page.url()).toBe(`${base}${addressIn(locale, '/notes')}`);
      expect(await page.evaluate(() => window.blockedByPolicy)).toEqual([]);
    } finally {
      await context.close();
    }
  });
});

const visitorPages = visits
  .filter(({ signedIn, status }) => !signedIn && status === 200)
  .flatMap(({ path }) => locales.map((locale) => ({ path, locale })));

describe('the pages for a visitor', () => {
  it.concurrent.for(visitorPages)(
    'fit the narrowest phone: $path in $locale',
    async ({ path, locale }, { expect }) => {
      const context = await watchedContext({ locale, viewport: { width: 320, height: 640 } });
      const page = await context.newPage();
      try {
        await page.goto(`${base}${addressIn(locale, path)}`, { waitUntil: 'networkidle' });
        await page.evaluate(() => document.fonts.ready.then(() => undefined));

        const tooWide = await page.evaluate(() =>
          [document.documentElement, ...document.querySelectorAll('.ds-button')]
            .filter((element) => element.scrollWidth > element.clientWidth)
            .map((element) =>
              element === document.documentElement ? 'the page' : element.textContent
            )
        );
        expect(tooWide).toEqual([]);
      } finally {
        await context.close();
      }
    }
  );
});

const retried = [
  { path: '/sign-in', opens: '/account', heading: textsIn(defaultLocale)('account.title') },
  { path: '/account', opens: '/account', heading: textsIn(defaultLocale)('account.title') },
  { path: `/notes/${note.id}`, opens: `/notes/${note.id}`, heading: note.title },
];

describe('a page that could not load', () => {
  it.each(retried)('says so at $path, and loads on a new try', async ({ path, opens, heading }) => {
    const context = await watchedContext({ locale: defaultLocale });
    await context.addCookies([{ name: sessionCookie, value: 'stand-in', url: base }]);
    const page = await context.newPage();
    const t = textsIn(defaultLocale);
    sessions.refused = true;
    try {
      const response = await page.goto(`${base}${path}`, { waitUntil: 'networkidle' });

      expect(response?.status()).toBe(500);
      await page.getByRole('heading', { level: 1, name: t('failure.title') }).waitFor();
      expect(await page.title()).toBe(titleOf(defaultLocale, t('failure.title')));
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((violation) => violation.id)).toEqual([]);

      sessions.refused = false;
      await page.getByRole('button', { name: t('failure.retry') }).click();

      await page.getByRole('heading', { level: 1, name: heading }).waitFor();
      expect(page.url()).toBe(`${base}${opens}`);
      expect(await page.title()).toBe(titleOf(defaultLocale, heading));
      expect(await page.evaluate(() => window.blockedByPolicy)).toEqual([]);
    } finally {
      sessions.refused = false;
      await context.close();
    }
  });
});

async function holdScripts(page: Page): Promise<() => void> {
  const arrival = Promise.withResolvers<void>();
  await page.route('**/_next/static/**/*.js', async (route) => {
    await arrival.promise;
    await route.continue();
  });
  return arrival.resolve;
}

function fieldsOf(form: Locator): Promise<(string | boolean)[]> {
  return form
    .locator('input, textarea')
    .evaluateAll((fields: HTMLInputElement[]) =>
      fields.map(({ type, checked, value }) => (type === 'checkbox' ? checked : value))
    );
}

const early = { email: 'early@example.com', text: 'typed before the page was ready' } as const;

const earlyForms = [
  {
    path: '/sign-in?next=/notes',
    signedIn: false,
    button: 'signIn.submit',
    asks: '/api/auth/sign-in/email',
    sends: { email: early.email, password: early.text },
    says: 'signIn.failed',
  },
  {
    path: '/sign-up?next=/notes',
    signedIn: false,
    button: 'signUp.submit',
    asks: '/api/auth/sign-up/email',
    sends: { name: early.text, email: early.email, password: early.text },
    says: 'signUp.failed',
  },
  {
    path: '/two-factor?next=/notes',
    signedIn: false,
    button: 'twoFactor.submit',
    asks: '/api/auth/two-factor/verify-backup-code',
    sends: { code: early.text, trustDevice: true },
    says: 'twoFactor.failed',
  },
  {
    path: '/forgot-password?next=/notes',
    signedIn: false,
    button: 'forgotPassword.submit',
    asks: '/api/auth/request-password-reset',
    sends: { email: early.email },
    says: 'forgotPassword.failed',
  },
  {
    path: '/reset-password?token=stand-in&next=/notes',
    signedIn: false,
    button: 'resetPassword.submit',
    asks: '/api/auth/reset-password',
    sends: { newPassword: early.text, token: 'stand-in' },
    says: 'resetPassword.failed',
  },
  {
    path: '/account',
    signedIn: true,
    button: 'account.addPasskey',
    asks: '/api/auth/passkey/generate-register-options',
    sends: { name: early.text },
    says: 'account.passkeyFailed',
  },
  {
    path: '/account',
    signedIn: true,
    button: 'account.turnOn',
    asks: '/api/auth/two-factor/enable',
    sends: { password: early.text },
    says: 'account.turnOnFailed',
  },
  {
    path: '/notes/new',
    signedIn: true,
    button: 'notes.save',
    asks: '/api/v1/notes',
    sends: { title: early.text, body: early.text, status: 'open' },
    says: 'notes.saveFailed',
  },
  {
    path: `/notes/${note.id}`,
    signedIn: true,
    button: 'notes.save',
    asks: `/api/v1/notes/${note.id}`,
    sends: { title: early.text, body: early.text, status: 'done' },
    says: 'notes.saveFailed',
  },
] as const;

describe('a form sent before the scripts of its page have arrived', () => {
  it.each(earlyForms.flatMap((form) => locales.map((locale) => ({ ...form, locale }))))(
    'waits for them, goes once with what was typed, and keeps it, at $path in $locale with $button',
    async ({ path, signedIn, button, asks, sends, says, locale }) => {
      const context = await watchedContext({ locale });
      if (signedIn) {
        await context.addCookies([{ name: sessionCookie, value: 'stand-in', url: base }]);
      }
      const page = await context.newPage();
      const letScriptsIn = await holdScripts(page);
      const sent: unknown[] = [];
      await page.route(
        ({ pathname }) => pathname === asks,
        async (route) => {
          const request = route.request();
          const { searchParams } = new URL(request.url());
          sent.push(request.postDataJSON() ?? Object.fromEntries(searchParams));
          await route.fulfill({ status: 500, json: {} });
        }
      );
      const t = textsIn(locale);
      const address = `${base}${addressIn(locale, path)}`;
      try {
        await page.goto(address, { waitUntil: 'commit' });
        const send = page.getByRole('button', { name: t(button), exact: true });
        await send.waitFor();
        const form = page.locator('form').filter({ has: send });
        for (const field of await form.locator('input:not([type="checkbox"]), textarea').all()) {
          const type = await field.getAttribute('type');
          await field.fill(type === 'email' ? early.email : early.text);
        }
        for (const box of await form.getByRole('checkbox').all()) {
          await box.check();
        }
        const typed = await fieldsOf(form);
        await send.click();
        await send.click();
        expect(page.url()).toBe(address);
        expect(sent).toEqual([]);

        letScriptsIn();
        await page.getByRole('alert').getByText(t(says)).waitFor({ timeout: 10_000 });

        expect(sent).toEqual([expect.objectContaining(sends)]);
        expect(await fieldsOf(form)).toEqual(typed);
        expect(page.url()).toBe(address);
        expect(await page.evaluate(() => window.blockedByPolicy)).toEqual([]);
      } finally {
        await context.close();
      }
    }
  );
});

describe('the policy', () => {
  it('refuses a script that carries no nonce, and reports it', async () => {
    const context = await watchedContext();
    const page = await context.newPage();
    await page.route(`${base}/`, async (route) => {
      const response = await route.fetch();
      const body = (await response.text()).replace(
        '</head>',
        '<script>window.ranWithoutNonce = true;</script></head>'
      );
      await route.fulfill({ response, body });
    });
    try {
      await page.goto(`${base}/`, { waitUntil: 'networkidle' });

      expect(await page.evaluate(() => window.ranWithoutNonce)).toBeUndefined();
      expect(await page.evaluate(() => window.blockedByPolicy)).toEqual(['script-src-elem inline']);
    } finally {
      await context.close();
    }
  });
});

describe('the logo', () => {
  it('shows in the top bar, is named in the head, and every file of it is served', async () => {
    const context = await watchedContext({ locale: defaultLocale, colorScheme: 'light' });
    const page = await context.newPage();
    try {
      await page.goto(`${base}/`, { waitUntil: 'networkidle' });

      const t = textsIn(defaultLocale);
      const logo = page.getByRole('link', { name: t('app.home') }).locator('img');
      expect(
        await logo.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)
      ).toBe(true);
      expect(await logo.getAttribute('alt')).toBe('');
      const head = await page.evaluate(() => ({
        icons: [...document.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]')].map(
          (link) => ({
            rel: link.getAttribute('rel'),
            type: link.getAttribute('type'),
            sizes: link.getAttribute('sizes'),
            href: link.getAttribute('href') ?? '',
          })
        ),
        picture: document.querySelector('meta[property="og:image"]')?.getAttribute('content') ?? '',
      }));
      expect(head.icons.map(({ rel, type, sizes }) => `${rel} ${type} ${sizes}`)).toEqual([
        'icon image/x-icon 48x48',
        'icon image/svg+xml any',
        'apple-touch-icon image/png 180x180',
      ]);
      expect(head.picture.startsWith(`${base}/opengraph-image.png?`)).toBe(true);
      const files = [
        ...head.icons.map(({ href, type }) => [href, type ?? ''] as const),
        [head.picture, 'image/png'] as const,
        ['/logo/email.png', 'image/png'] as const,
      ];
      for (const [href, type] of files) {
        const response = await fetch(new URL(href, base));
        expect(`${href} ${response.status} ${response.headers.get('content-type')}`).toBe(
          `${href} 200 ${type}`
        );
      }
      expect(await page.evaluate(() => window.blockedByPolicy)).toEqual([]);
    } finally {
      await context.close();
    }
  });
});

const arrivals = [
  { search: '', opens: '/account' },
  { search: '?next=/notes?status=open', opens: '/notes?status=open' },
  { search: '?next=/\\evil.example', opens: '/notes' },
  { search: '?next=/notes&next=/account', opens: '/notes' },
].flatMap((arrival) => locales.map((locale) => ({ ...arrival, locale })));

async function sendSignIn(page: Page, locale: Locale, email: string) {
  const t = textsIn(locale);
  await page.getByRole('textbox', { name: t('signIn.email') }).fill(email);
  await page.getByLabel(t('signIn.password')).fill('correct horse battery staple');
  await page.getByRole('button', { name: t('signIn.submit'), exact: true }).click();
}

describe('signing in', () => {
  it.each(arrivals)(
    'at /sign-in$search in $locale opens $opens',
    async ({ search, opens, locale }) => {
      const context = await watchedContext({ locale });
      const page = await context.newPage();
      try {
        const address = `${base}${addressIn(locale, '/sign-in')}${search}`;
        const response = await page.goto(address, { waitUntil: 'networkidle' });
        expect(response?.status()).toBe(200);

        await sendSignIn(page, locale, session.user.email);

        await page.waitForURL(`${base}${addressIn(locale, opens)}`, { timeout: 10_000 });
        expect(await page.evaluate(() => window.blockedByPolicy)).toEqual([]);
      } finally {
        await context.close();
      }
    }
  );

  it.each(locales)('keeps a press made before the scripts arrive, in %s', async (locale) => {
    const context = await watchedContext({ locale });
    const page = await context.newPage();
    const letScriptsIn = await holdScripts(page);
    try {
      await page.goto(`${base}${addressIn(locale, '/sign-in')}?next=/notes`, {
        waitUntil: 'commit',
      });
      await sendSignIn(page, locale, session.user.email);
      letScriptsIn();

      await page.waitForURL(`${base}${addressIn(locale, '/notes')}`, { timeout: 10_000 });
      expect(await page.evaluate(() => window.blockedByPolicy)).toEqual([]);
    } finally {
      await context.close();
    }
  });

  it.each(locales)('keeps the page through the second step in %s', async (locale) => {
    const context = await watchedContext({ locale });
    const page = await context.newPage();
    const search = `?next=${encodeURIComponent('/notes?status=open')}`;
    try {
      await page.goto(`${base}${addressIn(locale, '/sign-in')}${search}`, {
        waitUntil: 'networkidle',
      });

      await sendSignIn(page, locale, withSecondStep);
      await page.waitForURL(`${base}${addressIn(locale, '/two-factor')}${search}`);
      const t = textsIn(locale);
      await page.getByRole('textbox', { name: t('twoFactor.code') }).fill('123456');
      await page.getByRole('button', { name: t('twoFactor.submit') }).click();

      await page.waitForURL(`${base}${addressIn(locale, '/notes')}?status=open`);
      expect(await page.evaluate(() => window.blockedByPolicy)).toEqual([]);
    } finally {
      await context.close();
    }
  });
});

describe('a forgotten password', () => {
  it.each(locales)('is replaced through the link, on the way to a page, in %s', async (locale) => {
    const context = await watchedContext({ locale });
    const page = await context.newPage();
    const t = textsIn(locale);
    const search = `?next=${encodeURIComponent('/notes?status=open')}`;
    try {
      await page.goto(`${base}${addressIn(locale, '/sign-in')}${search}`, {
        waitUntil: 'networkidle',
      });

      await page.getByRole('link', { name: t('signIn.forgot') }).click();
      await page.waitForURL(`${base}${addressIn(locale, '/forgot-password')}${search}`);
      await page.getByRole('textbox', { name: t('forgotPassword.email') }).fill(session.user.email);
      await page.getByRole('button', { name: t('forgotPassword.submit') }).click();
      await page.getByText(t('forgotPassword.sent')).waitFor();
      expect(resetLink.opens).toBe(`${addressIn(locale, '/reset-password')}${search}`);

      await page.goto(`${base}${resetLink.opens}&token=stand-in`, { waitUntil: 'networkidle' });
      await page.getByLabel(t('resetPassword.password')).fill('a brand new passphrase');
      await page.getByRole('button', { name: t('resetPassword.submit') }).click();
      await page.getByText(t('resetPassword.changed')).waitFor();
      await page.getByRole('link', { name: t('resetPassword.signIn') }).click();
      await page.waitForURL(`${base}${addressIn(locale, '/sign-in')}${search}`);

      await sendSignIn(page, locale, session.user.email);
      await page.waitForURL(`${base}${addressIn(locale, '/notes')}?status=open`);
      expect(await page.evaluate(() => window.blockedByPolicy)).toEqual([]);
    } finally {
      await context.close();
    }
  });
});

describe('the main navigation', () => {
  it('sits at the bottom of a phone, marks the current place and follows the person', async () => {
    const context = await watchedContext({
      locale: defaultLocale,
      colorScheme: 'dark',
      viewport: { width: 390, height: 844 },
    });
    await context.addCookies([{ name: sessionCookie, value: 'stand-in', url: base }]);
    const page = await context.newPage();
    try {
      await page.goto(`${base}/notes`, { waitUntil: 'networkidle' });

      const t = textsIn(defaultLocale);
      const nav = page.getByRole('navigation', { name: t('nav.label') });
      const box = await nav.boundingBox();
      expect(Math.round((box?.y ?? 0) + (box?.height ?? 0))).toBe(844);
      expect(
        await nav.getByRole('link', { name: t('nav.notes') }).getAttribute('aria-current')
      ).toBe('page');
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => document.activeElement?.textContent)).toBe(
        t('app.skipToContent')
      );
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((violation) => violation.id)).toEqual([]);

      await nav.getByRole('link', { name: t('nav.account') }).click();
      await page.waitForURL(`${base}/account`);
      await page.waitForFunction(
        (name) =>
          document.querySelector('[aria-current="page"] .ds-app-nav__label')?.textContent === name,
        t('nav.account')
      );
      expect(await page.evaluate(() => window.blockedByPolicy)).toEqual([]);
    } finally {
      await context.close();
    }
  });
});

describe('the account menu', () => {
  it('turns the page dark and keeps it, and signs out, under the policy', async () => {
    const context = await watchedContext({ locale: defaultLocale, colorScheme: 'light' });
    await context.addCookies([{ name: sessionCookie, value: 'stand-in', url: base }]);
    const page = await context.newPage();
    try {
      await page.goto(`${base}/account`, { waitUntil: 'networkidle' });

      const t = textsIn(defaultLocale);
      const label = t('accountMenu.label', { name: session.user.name });
      expect(await page.getAttribute('html', 'data-mode')).toBe('system');
      await page.getByRole('button', { name: label }).click();
      const menu = page.getByRole('menu', { name: label });
      await menu.waitFor();
      await page.waitForFunction(() => document.getAnimations().length === 0);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(
        violations.map(
          (violation) =>
            `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`
        )
      ).toEqual([]);
      expect(await menu.getByText(session.user.email).isVisible()).toBe(true);

      await menu.getByRole('menuitemradio', { name: t('accountMenu.dark') }).click();
      await page.waitForFunction(() => document.documentElement.dataset.mode === 'dark');
      await expect
        .poll(async () => (await context.cookies()).find((c) => c.name === 'template.mode')?.value)
        .toBe('dark');
      await page.reload({ waitUntil: 'networkidle' });
      expect(await page.getAttribute('html', 'data-mode')).toBe('dark');

      await page.getByRole('button', { name: label }).click();
      await menu.waitFor();
      expect(await menu.getByRole('menuitemradio').allTextContents()).toEqual([
        t('accountMenu.system'),
        t('accountMenu.light'),
        t('accountMenu.dark'),
      ]);
      await menu.getByRole('menuitem', { name: t('account.signOut') }).click();
      await page.waitForURL(`${base}/`);
      await page.getByRole('button', { name: selectorIn(defaultLocale) }).waitFor();
      expect(await page.getByRole('button', { name: label }).count()).toBe(0);
      expect((await context.cookies()).some((c) => c.name === sessionCookie)).toBe(false);
      expect(await page.evaluate(() => window.blockedByPolicy)).toEqual([]);
    } finally {
      await context.close();
    }
  });
});

describe('the breadcrumbs', () => {
  it('lead from a note back to the list, and shrink to the way back on a phone', async () => {
    const context = await watchedContext({ locale: otherLocale, colorScheme: 'light' });
    await context.addCookies([{ name: sessionCookie, value: 'stand-in', url: base }]);
    const page = await context.newPage();
    try {
      await page.goto(`${base}/${otherLocale}/notes/${note.id}`, { waitUntil: 'networkidle' });

      const t = textsIn(otherLocale);
      const trail = page.getByRole('navigation', { name: t('nav.breadcrumbs') });
      const current = trail.getByText(note.title);
      const back = trail.getByRole('link', { name: t('nav.notes') });
      expect(await current.getAttribute('aria-current')).toBe('page');
      expect(await current.isVisible()).toBe(true);
      expect(await back.getAttribute('href')).toBe(`/${otherLocale}/notes`);

      await page.setViewportSize({ width: 390, height: 844 });
      expect(await current.isVisible()).toBe(false);
      expect(await back.isVisible()).toBe(true);
      expect((await back.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(32);

      await back.click();
      await page.waitForURL(`${base}/${otherLocale}/notes`);
      expect(await page.evaluate(() => window.blockedByPolicy)).toEqual([]);
    } finally {
      await context.close();
    }
  });
});

describe('the notes', () => {
  it('make a new note through the form, through the API, under the policy', async () => {
    const context = await watchedContext({ locale: defaultLocale });
    await context.addCookies([{ name: sessionCookie, value: 'stand-in', url: base }]);
    const page = await context.newPage();
    try {
      await page.goto(`${base}/notes/new`, { waitUntil: 'networkidle' });

      const t = textsIn(defaultLocale);
      await page.getByRole('textbox', { name: t('notes.titleLabel') }).fill('Bake bread');
      await page.getByRole('button', { name: t('notes.save') }).click();
      await page.waitForURL(`${base}/notes/${created.id}`);

      expect(await page.getByRole('heading', { level: 1 }).textContent()).toBe('Bake bread');
      expect(await page.evaluate(() => window.blockedByPolicy)).toEqual([]);
    } finally {
      await context.close();
    }
  });
});

describe('the notes list', () => {
  it('reads no note before somebody opens it', async () => {
    const context = await watchedContext({ locale: defaultLocale });
    await context.addCookies([{ name: sessionCookie, value: 'stand-in', url: base }]);
    const page = await context.newPage();
    asked.notes = 0;
    try {
      await page.goto(`${base}/notes`, { waitUntil: 'networkidle' });
      expect(asked.notes).toBe(0);

      await page.getByRole('link', { name: note.title }).click();
      await page.getByRole('heading', { level: 1, name: note.title }).waitFor();
      expect(asked.notes).toBeGreaterThan(0);
    } finally {
      await context.close();
    }
  });

  it('counts the notes in tiles, filters them through links, and opens a note from its card', async () => {
    const context = await watchedContext({ locale: defaultLocale, colorScheme: 'light' });
    await context.addCookies([{ name: sessionCookie, value: 'stand-in', url: base }]);
    const page = await context.newPage();
    try {
      await page.goto(`${base}/notes`, { waitUntil: 'networkidle' });

      const t = textsIn(defaultLocale);
      expect(await page.getByRole('term').allTextContents()).toEqual([
        t('notes.countAll'),
        t('notes.countOpen'),
        t('notes.countDone'),
      ]);
      expect(await page.getByRole('definition').allTextContents()).toEqual(['1', '1', '0']);
      const filter = page.getByRole('group', { name: t('notes.filterLabel') });
      expect(
        await filter.getByRole('link', { name: t('notes.allNotes') }).getAttribute('aria-current')
      ).toBe('page');
      expect(await page.locator('.ds-card .ds-pill').textContent()).toBe(t('notes.open'));

      await filter.getByRole('link', { name: t('notes.openNotes') }).click();
      await page.waitForURL(`${base}/notes?status=open`);
      await expect
        .poll(() =>
          filter.getByRole('link', { name: t('notes.openNotes') }).getAttribute('aria-current')
        )
        .toBe('page');

      const label = await page.locator('.ds-card__label').boundingBox();
      if (label === null) {
        throw new Error('the card shows no label');
      }
      await page.mouse.click(label.x + label.width / 2, label.y + label.height / 2);
      await page.waitForURL(`${base}/notes/${note.id}`);
      expect(await page.getByRole('heading', { level: 1 }).textContent()).toBe(note.title);
      expect(await page.evaluate(() => window.blockedByPolicy)).toEqual([]);
    } finally {
      await context.close();
    }
  });
});

describe('the language selector', () => {
  it('turns the page into the other language for someone signed out, under the policy', async () => {
    const context = await watchedContext({ locale: defaultLocale, colorScheme: 'dark' });
    const page = await context.newPage();
    try {
      await page.goto(`${base}/`, { waitUntil: 'networkidle' });

      const t = textsIn(defaultLocale);
      await page.getByRole('button', { name: selectorIn(defaultLocale) }).click();
      const menu = page.getByRole('menu', { name: t('language.label') });
      await menu.waitFor();
      await page.waitForFunction(() => document.getAnimations().length === 0);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(
        violations.map(
          (violation) =>
            `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`
        )
      ).toEqual([]);
      expect(
        await menu
          .getByRole('menuitem', { name: t(`language.${defaultLocale}`) })
          .getAttribute('aria-current')
      ).toBe('page');

      await menu.getByRole('menuitem', { name: t(`language.${otherLocale}`) }).click();
      await page.waitForURL(`${base}/${otherLocale}`);
      expect(await page.getAttribute('html', 'lang')).toBe(otherLocale);

      await page.getByRole('button', { name: selectorIn(otherLocale) }).waitFor();
      expect(await context.cookies()).toEqual([]);
      expect(await page.evaluate(() => window.blockedByPolicy)).toEqual([]);
    } finally {
      await context.close();
    }
  });

  it('sits in the top bar beside the account menu on a phone, as an icon, and goes back to the first language', async () => {
    const context = await watchedContext({
      locale: otherLocale,
      colorScheme: 'light',
      viewport: { width: 390, height: 844 },
    });
    await context.addCookies([{ name: sessionCookie, value: 'stand-in', url: base }]);
    const page = await context.newPage();
    try {
      await page.goto(`${base}/${otherLocale}/notes`, { waitUntil: 'networkidle' });

      const t = textsIn(otherLocale);
      const selector = page.getByRole('button', { name: selectorIn(otherLocale) });
      const account = page.getByRole('button', {
        name: t('accountMenu.label', { name: session.user.name }),
      });
      const own = await selector.boundingBox();
      const beside = await account.boundingBox();
      if (own === null || beside === null) {
        throw new Error('the top bar lacks the selector or the account menu');
      }
      expect(Math.abs(own.y + own.height / 2 - (beside.y + beside.height / 2))).toBeLessThan(1);
      expect(own.x + own.width).toBeLessThanOrEqual(beside.x);
      expect(await page.locator('.ds-language-selector__current').isVisible()).toBe(false);

      await selector.click();
      const menu = page.getByRole('menu', { name: t('language.label') });
      await menu.getByRole('menuitem', { name: t(`language.${defaultLocale}`) }).click();
      await page.waitForURL(`${base}/notes`);
      expect(await page.getAttribute('html', 'lang')).toBe(defaultLocale);
      await page.getByRole('button', { name: selectorIn(defaultLocale) }).waitFor();
      expect(await page.evaluate(() => window.blockedByPolicy)).toEqual([]);
    } finally {
      await context.close();
    }
  });
});

describe('the language in the address', () => {
  it('stays the first one for a browser in the other, and drops the prefix of the first', async () => {
    const context = await watchedContext({ locale: otherLocale, colorScheme: 'light' });
    const page = await context.newPage();
    try {
      const start = await page.goto(`${base}/`, { waitUntil: 'networkidle' });

      expect(start?.request().redirectedFrom()).toBeNull();
      expect(page.url()).toBe(`${base}/`);
      expect(await page.getAttribute('html', 'lang')).toBe(defaultLocale);

      await page.goto(`${base}/${defaultLocale}/sign-in`, { waitUntil: 'networkidle' });

      expect(page.url()).toBe(`${base}/sign-in`);
      expect(await page.getAttribute('html', 'lang')).toBe(defaultLocale);
      expect(await context.cookies()).toEqual([]);
      expect(await page.evaluate(() => window.blockedByPolicy)).toEqual([]);
    } finally {
      await context.close();
    }
  });
});

async function asLiveVisitor(visitor: string, visit: (page: Page) => Promise<void>): Promise<void> {
  live.visitor = visitor;
  const context = await watchedContext({ locale: defaultLocale });
  await context.addCookies([{ name: sessionCookie, value: visitor, url: base }]);
  const page = await context.newPage();
  try {
    await visit(page);
    expect(await page.evaluate(() => window.blockedByPolicy)).toEqual([]);
  } finally {
    delete live.visitor;
    live.changedAt = 0;
    listed = [note];
    for (const stream of live.streams) {
      stream.end();
    }
    live.streams.clear();
    await context.close();
  }
}

function changeTheNote(): void {
  listed = [{ ...note, title: 'Buy oat milk' }];
  live.changedAt = Date.now();
}

async function watchTitles(page: Page): Promise<void> {
  await expect.poll(() => live.streams.size, { timeout: 10_000 }).toBe(1);
  await page.evaluate(() => {
    window.titles = [document.title];
    new MutationObserver(() => {
      if (document.title !== window.titles.at(-1)) {
        window.titles.push(document.title);
      }
    }).observe(document, { childList: true, subtree: true, characterData: true });
  });
}

function tellOpenPages(type: string): void {
  const change = { channel: 'notes:u1', changes: [{ type, id: note.id }] };
  for (const stream of live.streams) {
    stream.write(`event: change\ndata: ${JSON.stringify(change)}\n\n`);
  }
}

describe('live updates', () => {
  it('refresh the notes page when the API says a note changed, through the proxy, and keep its title', async () => {
    await asLiveVisitor('live-change', async (page) => {
      await page.goto(`${base}/notes`, { waitUntil: 'domcontentloaded' });
      await watchTitles(page);

      changeTheNote();
      tellOpenPages('note.updated');

      await page.getByText('Buy oat milk').waitFor({ timeout: 10_000 });
      await page.waitForTimeout(500);
      expect(await page.evaluate(() => window.titles)).toEqual([
        titleOf(defaultLocale, textsIn(defaultLocale)('notes.title')),
      ]);
    });
  });

  it('give an open note its new title, and a deleted one that of a missing page', async () => {
    await asLiveVisitor('live-note', async (page) => {
      const heading = page.getByRole('heading', { level: 1 });
      const missing = textsIn(defaultLocale)('notFound.title');
      await page.goto(`${base}/notes/${note.id}`, { waitUntil: 'domcontentloaded' });
      await watchTitles(page);

      changeTheNote();
      tellOpenPages('note.updated');
      await heading.getByText('Buy oat milk').waitFor({ timeout: 10_000 });

      listed = [];
      tellOpenPages('note.deleted');
      await heading.getByText(missing).waitFor({ timeout: 10_000 });

      expect(await page.evaluate(() => window.titles)).toEqual(
        [note.title, 'Buy oat milk', missing].map((title) => titleOf(defaultLocale, title))
      );
    });
  });

  it('catch up with a change that came after the page was drawn and before its stream opened', async () => {
    await asLiveVisitor('live-late', async (page) => {
      const late = Promise.withResolvers<void>();
      await page.route(/\/api\/v1\/live(\?|$)/, async (route) => {
        await late.promise;
        await route.continue();
      });
      await page.goto(`${base}/notes`, { waitUntil: 'domcontentloaded' });
      await page.locator('.ds-card').getByText(note.title).waitFor();

      changeTheNote();
      late.resolve();

      await page.getByText('Buy oat milk').waitFor({ timeout: 10_000 });
    });
  });

  it('catch up when the browser goes back to a page that was drawn before a change', async () => {
    await asLiveVisitor('live-back', async (page) => {
      await page.goto(`${base}/notes`, { waitUntil: 'networkidle' });
      await page.getByRole('link', { name: note.title }).click();
      await page.getByRole('heading', { level: 1, name: note.title }).waitFor();

      changeTheNote();
      await page.goBack();

      await page.waitForURL(`${base}/notes`);
      await page.getByText('Buy oat milk').waitFor({ timeout: 10_000 });
    });
  });
});

describe('a page that refreshes itself just as the network drops', () => {
  it('stays with what the person has typed, and catches up once the network is back', async () => {
    await asLiveVisitor('live-offline', async (page) => {
      const address = `${base}/notes/${note.id}`;
      const typed = 'Two litres, and a loaf of bread';
      const dropped = Promise.withResolvers<void>();
      await page.goto(address, { waitUntil: 'domcontentloaded' });
      await expect.poll(() => live.streams.size, { timeout: 10_000 }).toBe(1);
      const body = page.getByRole('textbox', { name: textsIn(defaultLocale)('notes.bodyLabel') });
      await body.fill(typed);
      await page.route(
        ({ pathname }) => pathname === `/notes/${note.id}`,
        async (route) => {
          await page.context().setOffline(true);
          await route.abort('internetdisconnected');
          dropped.resolve();
        },
        { times: 1 }
      );

      changeTheNote();
      tellOpenPages('note.updated');
      await dropped.promise;
      await page.waitForTimeout(1_000);

      expect(page.url()).toBe(address);
      expect(await body.inputValue()).toBe(typed);

      await page.context().setOffline(false);
      const heading = page.getByRole('heading', { level: 1, name: 'Buy oat milk' });
      await heading.waitFor({ timeout: 10_000 });
      expect(await body.inputValue()).toBe(typed);
    });
  });
});

describe('browser monitoring', () => {
  it('never sends the words of a note, which stand in its title', async () => {
    const context = await watchedContext({ locale: defaultLocale });
    await context.addCookies([{ name: sessionCookie, value: 'stand-in', url: base }]);
    const posts: string[] = [];
    await context.route(`${base}/rum`, async (route) => {
      posts.push(route.request().postData() ?? '');
      await route.fulfill({ status: 204 });
    });
    const page = await context.newPage();
    try {
      await page.goto(`${base}/notes/${note.id}`, { waitUntil: 'networkidle' });
      expect(await page.title()).toBe(titleOf(defaultLocale, note.title));
      await expect.poll(() => posts.length, { timeout: 10_000 }).toBeGreaterThan(0);

      expect(posts.join('\n')).toContain(note.id);
      expect(posts.join('\n')).not.toContain(note.title);
    } finally {
      await context.close();
    }
  });

  it("sends Faro's telemetry to the app's own address, naming the app, without the query", async () => {
    const context = await watchedContext();
    const posts: string[] = [];
    await context.route(`${base}/rum`, async (route) => {
      posts.push(route.request().postData() ?? '');
      await route.fulfill({ status: 204 });
    });
    const page = await context.newPage();
    try {
      await page.goto(`${base}/?email=ada%40example.com`, { waitUntil: 'networkidle' });
      const deadline = Date.now() + 10_000;
      while (posts.length === 0 && Date.now() < deadline) {
        await page.waitForTimeout(100);
      }

      const sent = posts.join('\n');
      expect(sent).toContain('"name":"template-web"');
      expect(sent).toContain('"environment":"test"');
      expect(sent).not.toContain('ada');
      expect(await page.evaluate(() => window.blockedByPolicy)).toEqual([]);
    } finally {
      await context.close();
    }
  });
});
