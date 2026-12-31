import { createRequire } from 'node:module';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { type GoogleClient, type OpenBrowser, signInWithGoogle } from './google';
import type { Answer } from './sign-in';
import { RequestTimeoutError } from './timeout';

const expo = createRequire(createRequire(import.meta.url).resolve('expo/package.json'));
const back = 'template://sign-in';
const url = 'https://template.example/api/auth/app-sign-in/open?provider=google';
const started: Answer = { data: { url, secret: 'the-secret' }, error: null };
const finished: Answer = { data: { status: true }, error: null };

function clientWith(...answers: readonly (Answer | Error)[]) {
  const calls = vi.fn<GoogleClient['$fetch']>();
  for (const answer of answers) {
    if (answer instanceof Error) {
      calls.mockRejectedValueOnce(answer);
    } else {
      calls.mockResolvedValueOnce(answer);
    }
  }
  return { client: { $fetch: calls }, calls };
}

function browserWith(returned: string | null) {
  return vi.fn<OpenBrowser>(async () => returned);
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('signInWithGoogle', () => {
  it('opens the address the API gives, and hands the code back with the secret', async () => {
    const { client, calls } = clientWith(started, finished);
    const browser = browserWith(`${back}?code=the-code`);

    expect(await signInWithGoogle(client, browser, back)).toBe('signed-in');
    expect(browser).toHaveBeenCalledWith(url, back);
    expect(calls.mock.calls).toEqual([
      ['/app-sign-in/start', { method: 'POST', body: { provider: 'google', callbackURL: back } }],
      [
        '/app-sign-in/finish',
        { method: 'POST', body: { provider: 'google', code: 'the-code', secret: 'the-secret' } },
      ],
    ]);
  });

  it('reads the address with the parser that Expo gives the phone', async () => {
    vi.stubGlobal('URL', expo('whatwg-url-minimum').URL);
    const { client, calls } = clientWith(started, finished);

    expect(await signInWithGoogle(client, browserWith(`${back}?code=a_B-1`), back)).toBe(
      'signed-in'
    );
    expect(calls.mock.lastCall?.[1].body.code).toBe('a_B-1');
  });

  it('says nothing went wrong when the person leaves, in the browser or at Google', async () => {
    const closed = clientWith(started);
    const refused = clientWith(started);

    expect(await signInWithGoogle(closed.client, browserWith(null), back)).toBe('left');
    expect(
      await signInWithGoogle(refused.client, browserWith(`${back}?error=access_denied`), back)
    ).toBe('left');
    expect(closed.calls).toHaveBeenCalledOnce();
    expect(refused.calls).toHaveBeenCalledOnce();
  });

  it('asks to confirm the address first, when a password account waits for that', async () => {
    const { client } = clientWith(started);

    expect(
      await signInWithGoogle(client, browserWith(`${back}?error=account_not_linked`), back)
    ).toBe('not-verified');
  });

  it('fails when the browser comes back with another reason, or with none', async () => {
    const other = clientWith(started);
    const nothing = clientWith(started);

    expect(
      await signInWithGoogle(other.client, browserWith(`${back}?error=state_mismatch`), back)
    ).toBe('failed');
    expect(await signInWithGoogle(nothing.client, browserWith(back), back)).toBe('failed');
  });

  it('says when the API has no Google, and opens no browser', async () => {
    const { client } = clientWith({ data: null, error: { status: 404 } });
    const browser = browserWith(null);

    expect(await signInWithGoogle(client, browser, back)).toBe('unavailable');
    expect(browser).not.toHaveBeenCalled();
  });

  it('names what the API refused, at the start and at the end', async () => {
    const start = clientWith({ data: null, error: { status: 429 } });
    const end = clientWith(started, { data: null, error: { status: 401, code: 'INVALID_GRANT' } });
    const browser = browserWith(`${back}?code=old`);

    expect(await signInWithGoogle(start.client, browser, back)).toBe('too-many');
    expect(await signInWithGoogle(end.client, browser, back)).toBe('failed');
  });

  it('fails plainly when the API gives no answer, or the phone has no browser', async () => {
    const silent = clientWith(new RequestTimeoutError(10_000));
    const { client } = clientWith(started);
    const missing = vi.fn<OpenBrowser>(async () => {
      throw new Error('No matching browser activity found');
    });

    expect(await signInWithGoogle(silent.client, browserWith(null), back)).toBe('failed');
    expect(await signInWithGoogle(client, missing, back)).toBe('failed');
  });
});
