import { type Answer, type Problem, problemOf } from './sign-in';

export type GoogleProblem = 'unavailable' | Problem;

export type GoogleStep = 'signed-in' | 'left' | GoogleProblem;

interface Started {
  readonly url: string;
  readonly secret: string;
}

export interface GoogleClient {
  readonly $fetch: (
    path: string,
    options: { readonly method: 'POST'; readonly body: Readonly<Record<string, string>> }
  ) => Promise<Answer>;
}

export type OpenBrowser = (address: string, back: string) => Promise<string | null>;

const provider = 'google';

function stepOf(reason: string | null): GoogleStep {
  switch (reason) {
    case 'access_denied':
      return 'left';
    case 'account_not_linked':
      return 'not-verified';
    default:
      return 'failed';
  }
}

export async function signInWithGoogle(
  client: GoogleClient,
  openBrowser: OpenBrowser,
  back: string
): Promise<GoogleStep> {
  try {
    const started = await client.$fetch('/app-sign-in/start', {
      method: 'POST',
      body: { provider, callbackURL: back },
    });
    if (started.error !== null) {
      return started.error.status === 404 ? 'unavailable' : problemOf(started.error);
    }
    const { url, secret } = started.data as Started;
    const returned = await openBrowser(url, back);
    if (returned === null) {
      return 'left';
    }
    const answer = new URL(returned).searchParams;
    const code = answer.get('code');
    if (code === null) {
      return stepOf(answer.get('error'));
    }
    const finished = await client.$fetch('/app-sign-in/finish', {
      method: 'POST',
      body: { provider, code, secret },
    });
    return finished.error === null ? 'signed-in' : problemOf(finished.error);
  } catch {
    return 'failed';
  }
}
