import { randomUUID } from 'node:crypto';
import { createLogger } from '@zigordev/otel';
import { afterEach, describe, expect, it } from 'vitest';
import { type Api, type ApiOptions, createApi } from './api.ts';
import { bearerToken } from './auth.ts';
import {
  callerOf,
  clientAddress,
  isPrivateAddress,
  limitEachCaller,
  trustOneProxy,
} from './rate-limit.ts';

const token = randomUUID();
const otherToken = randomUUID();
let open: Api | undefined;

async function build(overrides: Partial<ApiOptions> = {}): Promise<Api> {
  const app = await createApi({
    service: 'limits-api',
    logger: createLogger({ service: 'limits-api', destination: { write: () => true } }),
    docs: { title: 'Limits', description: 'Limits', version: '1.0.0' },
    authenticate: (request) => {
      const bearer = bearerToken(request);
      if (bearer === token) {
        return { id: 'caller', scopes: [] };
      }
      return bearer === otherToken ? { id: 'other', scopes: [] } : undefined;
    },
    rateLimit: { max: 3, windowMs: 60_000 },
    ...overrides,
  });
  app.post(
    '/api/v1/once',
    { preHandler: limitEachCaller(app, { max: 1, windowMs: 60_000 }), schema: { hide: true } },
    async (request) => ({ caller: callerOf(request) })
  );
  app.post(
    '/api/v1/once-for-anyone',
    {
      config: { public: true },
      preHandler: limitEachCaller(app, { max: 1, windowMs: 60_000 }),
      schema: { hide: true },
    },
    async (request) => ({ caller: callerOf(request) })
  );
  app.get(
    '/api/v1/where',
    { config: { public: true }, schema: { hide: true } },
    async (request) => ({
      ip: request.ip,
      key: clientAddress(request),
    })
  );
  app.get('/api/v1/private', { schema: { hide: true } }, async () => ({ ok: true }));
  await app.ready();
  open = app;
  return app;
}

afterEach(async () => {
  await open?.close();
  open = undefined;
});

describe('the rate limit', () => {
  it('answers 429 in the error format once a client has used up its calls', async () => {
    const app = await build();
    const codes: number[] = [];
    for (let call = 0; call < 3; call += 1) {
      codes.push((await app.inject({ method: 'GET', url: '/api/v1/where' })).statusCode);
    }

    const response = await app.inject({ method: 'GET', url: '/api/v1/where' });

    expect(codes).toEqual([200, 200, 200]);
    expect(response.statusCode).toBe(429);
    expect(response.headers['content-type']).toBe('application/problem+json; charset=utf-8');
    expect(response.headers['retry-after']).toBe('60');
    expect(response.headers['x-ratelimit-limit']).toBe('3');
    expect(response.json()).toMatchObject({
      status: 429,
      title: 'Too many requests',
      code: 'request.rate_limited',
      params: { limit: 3, retryAfter: '1 minute' },
    });
  });

  it('counts each client on its own', async () => {
    const app = await build();
    for (let call = 0; call < 3; call += 1) {
      await app.inject({
        method: 'GET',
        url: '/api/v1/where',
        headers: { 'cf-connecting-ip': '198.51.100.1' },
      });
    }

    const first = await app.inject({
      method: 'GET',
      url: '/api/v1/where',
      headers: { 'cf-connecting-ip': '198.51.100.1' },
    });
    const second = await app.inject({
      method: 'GET',
      url: '/api/v1/where',
      headers: { 'cf-connecting-ip': '198.51.100.2' },
    });

    expect(first.statusCode).toBe(429);
    expect(second.statusCode).toBe(200);
  });

  it('never limits the health route', async () => {
    const app = await build();
    const codes = new Set<number>();
    for (let call = 0; call < 10; call += 1) {
      codes.add((await app.inject({ method: 'GET', url: '/health' })).statusCode);
    }

    expect([...codes]).toEqual([200]);
  });

  it('counts the calls that fail to sign in, before it checks them', async () => {
    const app = await build();
    const codes: number[] = [];
    for (let call = 0; call < 4; call += 1) {
      codes.push(
        (
          await app.inject({
            method: 'GET',
            url: '/api/v1/private',
            headers: { authorization: `Bearer ${randomUUID()}` },
          })
        ).statusCode
      );
    }

    expect(codes).toEqual([401, 401, 401, 429]);
  });

  it('allows 3,000 calls a minute when the API sets no limit of its own', async () => {
    const app = await build({ rateLimit: undefined });

    const response = await app.inject({ method: 'GET', url: '/api/v1/where' });

    expect(response.headers['x-ratelimit-limit']).toBe('3000');
    expect(response.headers['x-ratelimit-reset']).toBe('60');
  });
});

describe('a limit of its own for one route', () => {
  function once(bearer: string, address = '198.51.100.7') {
    return open?.inject({
      method: 'POST',
      url: '/api/v1/once',
      headers: { authorization: `Bearer ${bearer}`, 'cf-connecting-ip': address },
    });
  }

  it('lets each signed-in caller through as often as it says, and answers 429 with Retry-After after that', async () => {
    await build({ rateLimit: { max: 100, windowMs: 60_000 } });

    const first = await once(token);
    const second = await once(token);

    expect(first?.statusCode).toBe(200);
    expect(first?.json()).toEqual({ caller: 'principal caller' });
    expect(second?.statusCode).toBe(429);
    expect(second?.headers['content-type']).toBe('application/problem+json; charset=utf-8');
    expect(second?.headers['retry-after']).toMatch(/^(60|59)$/);
    expect(second?.json()).toMatchObject({
      status: 429,
      code: 'request.rate_limited',
      params: { limit: 1, retryAfter: expect.stringMatching(/^(60|59) seconds$/) },
    });
  });

  it('counts each caller on its own, even from one address', async () => {
    await build({ rateLimit: { max: 100, windowMs: 60_000 } });

    await once(token);

    expect((await once(otherToken))?.statusCode).toBe(200);
    expect((await once(token, '198.51.100.8'))?.statusCode).toBe(429);
  });

  it("keeps the API's limit for each address in force on the route too", async () => {
    await build({ rateLimit: { max: 2, windowMs: 60_000 } });

    const codes = [
      (await once(token))?.statusCode,
      (await once(otherToken))?.statusCode,
      (
        await open?.inject({
          method: 'POST',
          url: '/api/v1/once',
          headers: { authorization: `Bearer ${randomUUID()}`, 'cf-connecting-ip': '198.51.100.7' },
        })
      )?.statusCode,
    ];

    expect(codes).toEqual([200, 200, 429]);
  });

  it('runs after the sign-in check, so a caller that fails to sign in uses up nothing of it', async () => {
    await build({ rateLimit: { max: 100, windowMs: 60_000 } });

    const strangers = [];
    for (let call = 0; call < 3; call += 1) {
      strangers.push((await once(randomUUID()))?.statusCode);
    }

    expect(strangers).toEqual([401, 401, 401]);
    expect((await once(token))?.statusCode).toBe(200);
  });

  it('counts a caller with no sign-in under its address, on a public route', async () => {
    const app = await build({ rateLimit: { max: 100, windowMs: 60_000 } });
    const from = (address: string) =>
      app.inject({
        method: 'POST',
        url: '/api/v1/once-for-anyone',
        headers: { 'cf-connecting-ip': address },
      });

    const first = await from('203.0.113.9');

    expect(first.json()).toEqual({ caller: 'address 203.0.113.9' });
    expect((await from('203.0.113.9')).statusCode).toBe(429);
    expect((await from('203.0.113.10')).statusCode).toBe(200);
  });

  it("keeps each route's counts apart, so one route's calls never use up another's", async () => {
    const app = await build({ rateLimit: { max: 100, windowMs: 60_000 } });

    await once(token);
    const elsewhere = await app.inject({
      method: 'POST',
      url: '/api/v1/once-for-anyone',
      headers: { authorization: `Bearer ${token}`, 'cf-connecting-ip': '198.51.100.7' },
    });

    expect(elsewhere.statusCode).toBe(200);
    expect(elsewhere.json()).toEqual({ caller: 'address 198.51.100.7' });
  });
});

describe('the address it counts', () => {
  async function where(remoteAddress: string, headers: Record<string, string> = {}) {
    const app = await build();
    return (
      await app.inject({ method: 'GET', url: '/api/v1/where', remoteAddress, headers })
    ).json();
  }

  it('takes the address that Cloudflare sends, first', async () => {
    expect(
      await where('172.18.0.3', {
        'cf-connecting-ip': '203.0.113.9',
        'x-forwarded-for': '198.51.100.7',
      })
    ).toMatchObject({ key: '203.0.113.9' });
  });

  it('takes the address that the proxy forwards, when the proxy is a container', async () => {
    expect(await where('172.18.0.3', { 'x-forwarded-for': '198.51.100.7' })).toEqual({
      ip: '198.51.100.7',
      key: '198.51.100.7',
    });
  });

  it('trusts one hop only, so an address a client put in front is ignored', async () => {
    expect(
      await where('172.18.0.3', { 'x-forwarded-for': '10.9.9.9, 198.51.100.7' })
    ).toMatchObject({ ip: '198.51.100.7' });
  });

  it('ignores a forwarded address that does not come from a container', async () => {
    expect(await where('203.0.113.50', { 'x-forwarded-for': '10.0.0.1' })).toEqual({
      ip: '203.0.113.50',
      key: '203.0.113.50',
    });
  });

  it('counts the IPv6 addresses of one network of 64 as one client', async () => {
    const first = await where('172.18.0.3', { 'cf-connecting-ip': '2001:db8:1:2::10' });
    const second = await where('172.18.0.3', { 'cf-connecting-ip': '2001:db8:1:2::99' });

    expect(first.key).toBe(second.key);
  });

  it('keeps a value it cannot read as an address as it is', async () => {
    expect(await where('172.18.0.3', { 'cf-connecting-ip': 'not an address' })).toMatchObject({
      key: 'not an address',
    });
  });
});

describe('isPrivateAddress and trustOneProxy', () => {
  it.each([
    ['10.1.2.3', true],
    ['172.16.0.1', true],
    ['172.31.255.255', true],
    ['172.32.0.1', false],
    ['192.168.65.1', true],
    ['127.0.0.1', true],
    ['::1', true],
    ['fd00::1', true],
    ['::ffff:172.18.0.3', true],
    ['::FFFF:8.8.8.8', false],
    ['8.8.8.8', false],
    ['2001:db8::1', false],
    ['localhost', false],
  ])('finds %s private: %s', (address, expected) => {
    expect(isPrivateAddress(address)).toBe(expected);
  });

  it('trusts a private peer at the first hop, and nothing beyond it', () => {
    expect(trustOneProxy('172.18.0.3', 0)).toBe(true);
    expect(trustOneProxy('172.18.0.3', 1)).toBe(false);
    expect(trustOneProxy('203.0.113.50', 0)).toBe(false);
  });
});
