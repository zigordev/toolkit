import { type LiveRetry, nextDelay } from './retry.ts';

type Asked = Parameters<typeof globalThis.fetch>;

const refreshRetry: LiveRetry = { firstMs: 1_000, maxMs: 5_000 };
const healthPath = '/health';
const answersWithinMs = 5_000;
const lastStatusOfAnApp = 501;
const refusalsInARow = 3;

function addressOf(asked: string): string {
  const { origin, pathname, searchParams } = new URL(asked, window.location.href);
  searchParams.delete('_rsc');
  return `${origin}${pathname}?${searchParams}`;
}

function refreshesTheOpenPage([input, init]: Asked): boolean {
  const headers = new Headers(init?.headers);
  return (
    (init?.method ?? 'GET') === 'GET' &&
    headers.has('rsc') &&
    !headers.has('next-router-prefetch') &&
    addressOf(String(input)) === addressOf(window.location.href)
  );
}

async function wholeAnswer(answering: Promise<Response>): Promise<Response> {
  const answer = await answering;
  if (answer.status > lastStatusOfAnApp) {
    throw new Error(`The app is away: something in front of it answered ${answer.status}`);
  }
  await answer.clone().arrayBuffer();
  return answer;
}

function onlineWithin(ms: number): Promise<boolean> {
  return new Promise((resolve) => {
    const settle = (online: boolean): void => {
      clearTimeout(timer);
      window.removeEventListener('online', back);
      resolve(online);
    };
    const back = (): void => settle(true);
    const timer = setTimeout(settle, ms, false);
    window.addEventListener('online', back);
  });
}

export function retryRefreshes(retry: LiveRetry = refreshRetry): void {
  const send = window.fetch;
  let reaching: Promise<boolean> | undefined;

  const answers = async (): Promise<boolean> => {
    try {
      const { status } = await send(healthPath, {
        method: 'HEAD',
        cache: 'no-store',
        signal: AbortSignal.timeout(answersWithinMs),
      });
      return status <= lastStatusOfAnApp;
    } catch {
      return false;
    }
  };

  const reach = async (): Promise<boolean> => {
    let away = false;
    let attempt = 0;
    while (!(await answers())) {
      away = true;
      const online = await onlineWithin(nextDelay(retry, attempt, Math.random()));
      attempt = online ? 0 : attempt + 1;
    }
    reaching = undefined;
    return away;
  };

  const refresh = async (asked: Asked): Promise<Response> => {
    let refusals = 0;
    while (true) {
      try {
        return await wholeAnswer(send(...asked));
      } catch (error) {
        if (asked[1]?.signal?.aborted) {
          throw error;
        }
        reaching ??= reach();
        refusals = (await reaching) ? 0 : refusals + 1;
        if (refusals === refusalsInARow) {
          throw error;
        }
      }
    }
  };

  window.fetch = (...asked) => (refreshesTheOpenPage(asked) ? refresh(asked) : send(...asked));
}
