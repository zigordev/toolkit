import { NextRequest } from 'next/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { otherLocale } from '../test/locale.ts';
import { defaultLocale } from './i18n/locales.ts';
import { config, proxy } from './proxy.ts';

afterEach(() => {
  vi.unstubAllEnvs();
});

function policyOf(headers: Headers, name: string): string {
  return headers.get(name) ?? '';
}

describe('the proxy', () => {
  it('gives each page a policy with a fresh nonce, and hands the same policy to Next.js', () => {
    const first = proxy(new NextRequest('http://template.localhost/sign-in'));
    const second = proxy(new NextRequest('http://template.localhost/sign-in'));

    const policy = policyOf(first.headers, 'content-security-policy');
    expect(policy).toMatch(/script-src 'self' 'nonce-[A-Za-z0-9+/=]+' 'strict-dynamic'/);
    expect(policyOf(first.headers, 'x-middleware-request-content-security-policy')).toBe(policy);
    expect(policyOf(second.headers, 'content-security-policy')).not.toBe(policy);
    expect(policy).not.toContain('unsafe-eval');
  });

  it("allows the dev server's needs under next dev", () => {
    vi.stubEnv('NODE_ENV', 'development');

    const response = proxy(new NextRequest('http://localhost:3001/'));

    expect(policyOf(response.headers, 'content-security-policy')).toContain("'unsafe-eval'");
  });

  it('serves the first language at the address without one, and leaves an address in the other as it is', () => {
    const first = proxy(new NextRequest('http://template.localhost/notes?status=open'));
    const other = proxy(new NextRequest(`http://template.localhost/${otherLocale}/notes`));

    expect(first.headers.get('x-middleware-rewrite')).toBe(
      `http://template.localhost/${defaultLocale}/notes?status=open`
    );
    expect(first.headers.get('x-middleware-request-x-next-intl-locale')).toBe(defaultLocale);
    expect(other.headers.get('x-middleware-rewrite')).toBeNull();
    expect(other.headers.get('x-middleware-request-x-next-intl-locale')).toBe(otherLocale);
    expect(policyOf(other.headers, 'x-middleware-request-content-security-policy')).toBe(
      policyOf(other.headers, 'content-security-policy')
    );
  });

  it('sends an address with the prefix of the first language to the one without, and keeps no cookie', () => {
    const response = proxy(new NextRequest(`http://template.localhost/${defaultLocale}/notes`));

    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe('http://template.localhost/notes');
    expect(response.headers.get('set-cookie')).toBeNull();
  });

  it("never moves a person to another language for the browser's", () => {
    const response = proxy(
      new NextRequest('http://template.localhost/', {
        headers: { 'accept-language': `${otherLocale},${defaultLocale};q=0.5` },
      })
    );

    expect(response.headers.get('location')).toBeNull();
    expect(response.headers.get('x-middleware-rewrite')).toBe(
      `http://template.localhost/${defaultLocale}`
    );
    expect(response.headers.get('set-cookie')).toBeNull();
  });

  it('names the page in every language, with the first as the default, for search engines', () => {
    const response = proxy(new NextRequest(`http://template.localhost/${otherLocale}/notes`));

    expect(response.headers.get('link')).toBe(
      [
        `<http://template.localhost/notes>; rel="alternate"; hreflang="${defaultLocale}"`,
        `<http://template.localhost/${otherLocale}/notes>; rel="alternate"; hreflang="${otherLocale}"`,
        '<http://template.localhost/notes>; rel="alternate"; hreflang="x-default"',
      ].join(', ')
    );
  });

  it('runs for prefetches too, so a link to a page without a language in its address finds it', () => {
    expect(config.matcher[0]).not.toHaveProperty('missing');
  });

  it('leaves out the API, the static files, the logo and the health route', () => {
    const source = config.matcher[0]?.source ?? '';
    const covered = (path: string) => new RegExp(`^${source}$`).test(path);

    expect(covered('/')).toBe(true);
    expect(covered('/sign-in')).toBe(true);
    expect(covered('/notes/icon.svg-ideas')).toBe(true);
    expect(covered('/api/auth/get-session')).toBe(false);
    expect(covered('/_next/static/chunks/a.js')).toBe(false);
    expect(covered('/health')).toBe(false);
    for (const logo of [
      '/favicon.ico',
      '/icon.svg',
      '/apple-icon.png',
      '/opengraph-image.png',
      '/logo/email.png',
    ]) {
      expect(covered(logo), logo).toBe(false);
    }
  });
});
