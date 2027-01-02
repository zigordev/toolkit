import { useTestDatabase } from '@zigordev/test/postgres';
import { getTableName } from 'drizzle-orm';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import * as z from 'zod';
import { watchConsole } from '../test/console.ts';
import {
  appUrl,
  Browser,
  type Harness,
  PhoneApp,
  registerVerified,
  startHarness,
  strongPassword,
  whileAway,
} from '../test/harness.ts';
import { littleWork, measured } from '../test/work.ts';
import { authTables } from './drizzle.ts';
import { createSoftwarePasskey, type PasskeyCreationOptions } from './testing.ts';

interface Route {
  readonly path: string;
  readonly options: {
    readonly method: string | readonly string[];
    readonly body?: z.ZodType;
    readonly query?: z.ZodType;
  };
}

interface Schema {
  readonly type?: string;
  readonly required?: readonly string[];
  readonly properties?: Readonly<Record<string, Schema>>;
  readonly items?: Schema;
  readonly anyOf?: readonly Schema[];
  readonly allOf?: readonly Schema[];
  readonly oneOf?: readonly Schema[];
}

type Values = Readonly<Record<string, unknown>>;

interface Answer {
  readonly place: string;
  readonly signedIn: boolean;
  readonly status: number;
  readonly body: string;
  readonly milliseconds: number;
  readonly longestLine: number;
}

interface Failure {
  readonly route: string;
  readonly events: readonly unknown[];
}

const readUndeclared: Readonly<Record<string, readonly string[][]>> = {
  '/update-user': [
    ['body', 'name'],
    ['body', 'image'],
  ],
};

function schemaOf(part: z.ZodType | undefined): Schema {
  return part === undefined
    ? {}
    : (z.toJSONSchema(part, { io: 'input', unrepresentable: 'any' }) as unknown as Schema);
}

function textsOf(schema: Schema, place: readonly string[] = []): string[][] {
  const { properties = {}, items, anyOf = [], allOf = [], oneOf = [] } = schema;
  return [
    ...(schema.type === 'string' ? [[...place]] : []),
    ...Object.entries(properties).flatMap(([name, inner]) => textsOf(inner, [...place, name])),
    ...(items === undefined ? [] : textsOf(items, [...place, '0'])),
    ...[...anyOf, ...allOf, ...oneOf].flatMap((inner) => textsOf(inner, place)),
  ];
}

function withValue(given: unknown, value: unknown, [name, ...rest]: readonly string[]): unknown {
  if (name === undefined) {
    return given;
  }
  return name === '0'
    ? [withValue(given, undefined, rest)]
    : {
        ...(value as Values),
        [name]: withValue(given, (value as Values | undefined)?.[name], rest),
      };
}

function requestTo({ path, options }: Route, usual: Values) {
  const [method = ''] = [options.method].flat() as string[];
  const parts = { body: schemaOf(options.body), query: schemaOf(options.query) };
  const needed = Object.fromEntries(
    Object.entries(parts).map(([part, { required = [] }]) => [
      part,
      Object.fromEntries(required.map((name) => [name, usual[name] ?? 'abc'])),
    ])
  );
  return {
    route: `${method} ${path}`,
    parts,
    needed,
    async send(browser: Browser, sent: unknown) {
      const { body, query } = sent as Record<'body' | 'query', Values>;
      const search = new URLSearchParams(query as Record<string, string>);
      return method === 'GET'
        ? browser.get(`/api/auth${path}?${search}`)
        : browser.post(`/api/auth${path}?${search}`, body);
    },
  };
}

function requestsWith(given: unknown, route: Route, usual: Values) {
  const request = requestTo(route, usual);
  const places = [...textsOf({ properties: request.parts }), ...(readUndeclared[route.path] ?? [])];
  return places.map((place) => ({
    place: `${request.route} ${place.join('.')}`,
    send: (browser: Browser) => request.send(browser, withValue(given, request.needed, place)),
  }));
}

const database = useTestDatabase();
let harness: Harness;
let signedInCookies: string[];
let usual: Values;

async function signInAgain(): Promise<void> {
  await harness.query('insert into sessions table kept_sessions on conflict do nothing');
}

function everyRoute(): Route[] {
  const endpoints = Object.values(harness.auth.betterAuth.api) as unknown as readonly Route[];
  return endpoints.filter(({ path }) => path !== undefined);
}

async function answersTo(given: unknown): Promise<Answer[]> {
  const answers: Answer[] = [];
  const requests = everyRoute().flatMap((route) => requestsWith(given, route, usual));
  for (const { place, send } of requests) {
    for (const cookies of [[], signedInCookies]) {
      const phone = new PhoneApp(harness.app);
      phone.store(cookies);
      await signInAgain();
      const logged = harness.logs.length;
      const { result, milliseconds } = await measured(() => send(phone));
      const lines = harness.logs.slice(logged).map((line) => JSON.stringify(line).length);
      answers.push({
        place,
        signedIn: cookies.length > 0,
        status: result.statusCode,
        body: result.body,
        milliseconds,
        longestLine: Math.max(0, ...lines),
      });
    }
  }
  return answers;
}

async function failuresWithout(table: string): Promise<Failure[]> {
  const failures: Failure[] = [];
  for (const request of everyRoute().map((route) => requestTo(route, usual))) {
    for (const cookies of [[], signedInCookies]) {
      const browser = new Browser(harness.app);
      browser.store(cookies);
      if (table !== 'sessions') {
        await signInAgain();
      }
      const logged = harness.logs.length;
      const { statusCode } = await request.send(browser, request.needed);
      await harness.auth.settle();
      if (statusCode >= 500) {
        const events = harness.logs.slice(logged).map(({ event }) => event);
        failures.push({ route: request.route, events });
      }
    }
  }
  return failures;
}

beforeAll(async () => {
  harness = await startHarness({
    databaseUrl: database.url,
    methods: ['email', 'google', 'passkey'],
    config: { AUTH_GOOGLE_CLIENT_ID: 'id', AUTH_GOOGLE_CLIENT_SECRET: 'secret' },
    appSchemes: ['template'],
  });
  const owner = new Browser(harness.app);
  await registerVerified(harness, owner, 'ada@example.com');
  const options = await owner.get('/api/auth/passkey/generate-register-options');
  const added = await owner.post('/api/auth/passkey/verify-registration', {
    response: createSoftwarePasskey().register(options.json() as PasskeyCreationOptions, appUrl),
  });
  await harness.query('create table kept_sessions as table sessions');
  signedInCookies = owner.cookieHeader().split('; ');
  usual = {
    callbackURL: 'template://sign-in',
    challenge: 'a'.repeat(43),
    code: '123456',
    currentPassword: strongPassword,
    email: 'ada@example.com',
    id: (added.json() as { id: string }).id,
    kind: 'reset-password',
    newEmail: 'grace@example.com',
    newPassword: strongPassword,
    password: strongPassword,
    provider: 'google',
  };
});

afterAll(async () => {
  await harness.close();
});

describe('a zero byte in any text that a route of sign-in declares', () => {
  it('is never a failure of the service, for a stranger and for a signed-in user', async () => {
    const answers = await answersTo('a\0b');

    const failures = answers.filter(({ status }) => status >= 500);
    const signedOut = answers.filter(
      ({ signedIn, body }) => signedIn && body.includes('"UNAUTHORIZED"')
    );
    const refused = answers.filter(({ body }) => body.includes('holds a zero byte'));
    expect(failures).toEqual([]);
    expect(signedOut).toEqual([]);
    expect(refused.map(({ place }) => place)).toEqual(
      expect.arrayContaining([
        'GET /delete-user/callback query.token',
        'POST /app-sign-in/finish body.code',
        'POST /delete-user body.token',
        'POST /passkey/delete-passkey body.id',
        'POST /passkey/update-passkey body.id',
        'POST /passkey/update-passkey body.name',
        'POST /reset-password body.token',
        'POST /reset-password query.token',
        'POST /revoke-session body.token',
        'POST /update-user body.image',
        'POST /update-user body.name',
      ])
    );
  });
});

describe('any other broken value in any text that a route of sign-in declares', () => {
  it.each([
    ['a text that no header can hold', 'http://localhost:3000/\u65e5\ud83d\u0001'],
    ['no text at all', null],
  ])('is never a failure of the service: %s', async (_kind, value) => {
    const answers = await answersTo(value);

    expect(answers.filter(({ status }) => status >= 500)).toEqual([]);
  });
});

describe('a long text in any field that a route of sign-in declares', () => {
  it('takes little work and leaves a short line in the log, for a stranger too', async () => {
    const answers = await answersTo('a'.repeat(40_000));

    const slow = answers.filter(({ milliseconds }) => milliseconds > littleWork);
    const long = answers.filter(({ longestLine }) => longestLine > 10_000);
    const refused = answers.filter(({ body }) => body.includes('"INVALID_CALLBACK_URL"'));
    expect(slow).toEqual([]);
    expect(long).toEqual([]);
    expect(refused.filter(({ signedIn }) => !signedIn).map(({ place }) => place)).toEqual(
      expect.arrayContaining([
        'GET /reset-password/:token query.callbackURL',
        'GET /verify-email query.callbackURL',
        'POST /sign-in/email body.callbackURL',
        'POST /sign-in/social body.callbackURL',
        'POST /sign-out body.callbackURL',
        'POST /sign-up/email body.callbackURL',
      ])
    );
  });
});

describe('a table that is away, under every route of sign-in', () => {
  const personal = /ada@example\.com|grace@example\.com|10\.\d+\.\d+\.\d+|params: (?!\[redacted\])/;

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each(Object.values(authTables).map((table) => getTableName(table)))(
    'is told by the lines of our logger alone, with no value of the request: %s',
    async (table) => {
      const printed = watchConsole();
      const logged = harness.logs.length;

      const failures = await whileAway(harness, table, () => failuresWithout(table));

      const told = table === 'rate_limits' ? 'request.failed' : 'auth.library_error';
      const lines = harness.logs.slice(logged).map((line) => JSON.stringify(line));
      expect(failures).not.toEqual([]);
      expect(failures.filter(({ events }) => !events.includes(told))).toEqual([]);
      expect(printed).toEqual([]);
      expect(lines.filter((line) => personal.test(line))).toEqual([]);
    }
  );
});
