import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { retryRefreshes } from './refresh.client.ts';
import type { LiveRetry } from './retry.ts';

type Reply = (init?: RequestInit) => Promise<Response>;

interface Replies {
  readonly page: readonly Reply[];
  readonly health?: readonly Reply[];
}

const asked: string[] = [];
const quick = { firstMs: 10, maxMs: 20 };
const refreshMarks = { rsc: '1', 'next-router-state-tree': 'tree' };

const lost: Reply = () => Promise.reject(new TypeError('Failed to fetch'));

function reply(text: string, status = 200): Reply {
  return () => Promise.resolve(new Response(text, { status }));
}

const cut: Reply = () => {
  const body = new ReadableStream({
    start: (controller) => controller.enqueue(new TextEncoder().encode('half of')),
    pull: (controller) => controller.error(new TypeError('network error')),
  });
  return Promise.resolve(new Response(body));
};

const silent: Reply = (init) =>
  new Promise((_resolve, reject) => {
    init?.signal?.addEventListener('abort', () => reject(init.signal?.reason));
  });

function inTurn(replies: readonly Reply[]): Reply {
  let at = 0;
  return (init) => {
    const next = replies[Math.min(at, replies.length - 1)];
    at += 1;
    return next === undefined ? lost() : next(init);
  };
}

function serve({ page, health = [reply('ok')] }: Replies, retry?: LiveRetry): void {
  const nextPage = inTurn(page);
  const nextHealth = inTurn(health);
  vi.stubGlobal('fetch', (input: RequestInfo | URL, init?: RequestInit) => {
    const isHealth = String(input) === '/health';
    asked.push(isHealth ? `health ${init?.method} ${init?.cache}` : 'page');
    return isHealth ? nextHealth(init) : nextPage(init);
  });
  retryRefreshes(retry);
}

function openAddress(): URL {
  const address = new URL(window.location.href);
  address.searchParams.set('_rsc', 'a1b2c');
  return address;
}

function refresh(init: RequestInit = {}): Promise<Response> {
  return fetch(openAddress(), { headers: refreshMarks, ...init });
}

const page = 'page';
const health = 'health HEAD no-store';

beforeEach(() => {
  asked.length = 0;
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('a refresh of the open page that gets lost', () => {
  it('waits until the app can be reached, and goes out again', async () => {
    serve({ page: [lost, reply('new')], health: [lost, lost, reply('ok')] }, quick);

    expect(await (await refresh()).text()).toBe('new');
    expect(asked).toEqual([page, health, health, health, page]);
  });

  it('goes out again when its answer breaks off halfway', async () => {
    serve({ page: [cut, reply('the whole of it')] });

    expect(await (await refresh()).text()).toBe('the whole of it');
    expect(asked).toEqual([page, health, page]);
  });

  it.each([502, 503, 504, 530])(
    'goes out again when something in front of the app answers %i',
    async (status) => {
      serve(
        {
          page: [reply('away', status), reply('new')],
          health: [reply('away', status), reply('ok')],
        },
        quick
      );

      expect(await (await refresh()).text()).toBe('new');
      expect(asked).toEqual([page, health, health, page]);
    }
  );

  it('asks at once when the browser is online again', async () => {
    serve(
      { page: [lost, reply('new')], health: [lost, reply('ok')] },
      { firstMs: 60_000, maxMs: 60_000 }
    );

    const answer = refresh();
    await vi.waitFor(() => expect(asked).toEqual([page, health]));
    window.dispatchEvent(new Event('online'));

    expect(await (await answer).text()).toBe('new');
    expect(asked).toEqual([page, health, health, page]);
  });

  it('waits longer each time, and starts over when the browser is online again', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(1);
    const pauses: number[] = [];
    const wait = window.setTimeout;
    vi.stubGlobal('setTimeout', (then: (online: boolean) => void, ms: number) => {
      pauses.push(ms);
      if (pauses.length === 5) {
        queueMicrotask(() => window.dispatchEvent(new Event('online')));
        return 0;
      }
      return wait(then, 0, false);
    });
    serve({ page: [lost, reply('new')], health: [...Array(6).fill(lost), reply('ok')] });

    await refresh();

    expect(pauses).toEqual([1_000, 2_000, 4_000, 5_000, 5_000, 1_000]);
  });

  it('gives a question for the app five seconds, and asks another one', async () => {
    const limits: number[] = [];
    vi.spyOn(AbortSignal, 'timeout').mockImplementation((ms) => {
      limits.push(ms);
      const limit = new AbortController();
      setTimeout(() => limit.abort(), 5);
      return limit.signal;
    });
    serve({ page: [lost, reply('new')], health: [silent, reply('ok')] }, quick);

    expect(await (await refresh()).text()).toBe('new');
    expect(asked).toEqual([page, health, health, page]);
    expect(limits).toEqual([5_000, 5_000]);
  });

  it('asks once for the app while several of them wait', async () => {
    serve({ page: [lost, lost, reply('new')], health: [lost, reply('ok')] }, quick);

    const answers = await Promise.all([refresh(), refresh()]);

    expect(await Promise.all(answers.map((answer) => answer.text()))).toEqual(['new', 'new']);
    expect(asked).toEqual([page, page, health, health, page, page]);
  });

  it('fails as before after three refusals in a row, when the app can be reached', async () => {
    serve({ page: [lost] });

    await expect(refresh()).rejects.toThrow('Failed to fetch');
    expect(asked).toEqual([page, health, page, health, page, health]);
  });

  it('counts its refusals anew once the app was away', async () => {
    serve(
      {
        page: [lost, lost, lost, lost, lost, reply('new')],
        health: [reply('ok'), reply('ok'), lost, reply('ok')],
      },
      quick
    );

    expect(await (await refresh()).text()).toBe('new');
  });

  it('looks for the app anew each time it gets lost', async () => {
    serve({ page: [lost, reply('first'), lost, reply('second')] });

    expect(await (await refresh()).text()).toBe('first');
    expect(await (await refresh()).text()).toBe('second');
    expect(asked).toEqual([page, health, page, page, health, page]);
  });

  it('fails at once when it was called off', async () => {
    serve({ page: [lost] });

    await expect(refresh({ signal: AbortSignal.abort() })).rejects.toThrow('Failed to fetch');
    expect(asked).toEqual([page]);
  });
});

describe('everything else', () => {
  it.each([200, 404, 500, 501])('hands over an answer %i of the app itself', async (status) => {
    serve({ page: [reply('from the app', status)] });

    const answer = await refresh();

    expect(answer.status).toBe(status);
    expect(await answer.text()).toBe('from the app');
    expect(asked).toEqual([page]);
  });

  it.each([
    ['a link to another page', '/elsewhere', { headers: refreshMarks }],
    ['the same page with another query', '?other=1', { headers: refreshMarks }],
    [
      'a page asked for ahead',
      undefined,
      { headers: { ...refreshMarks, 'next-router-prefetch': '1' } },
    ],
    ['a change that is sent', undefined, { method: 'POST', headers: refreshMarks }],
    ['a request without the mark of the router', undefined, undefined],
  ])('lets %s fail as before', async (_name, address, init) => {
    serve({ page: [lost] });

    await expect(fetch(address ?? openAddress(), init)).rejects.toThrow('Failed to fetch');
    expect(asked).toEqual([page]);
  });
});
