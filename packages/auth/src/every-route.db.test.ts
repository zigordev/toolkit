import { useTestDatabase } from '@zigordev/test/postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import * as z from 'zod';
import {
  appUrl,
  Browser,
  type Harness,
  PhoneApp,
  registerVerified,
  startHarness,
  strongPassword,
} from '../test/harness.ts';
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

function withZeroByte(value: unknown, [name, ...rest]: readonly string[]): unknown {
  if (name === undefined) {
    return 'a\0b';
  }
  return name === '0'
    ? [withZeroByte(undefined, rest)]
    : { ...(value as Values), [name]: withZeroByte((value as Values | undefined)?.[name], rest) };
}

function brokenRequestsTo({ path, options }: Route, usual: Values) {
  const [method = ''] = [options.method].flat() as string[];
  const parts = { body: schemaOf(options.body), query: schemaOf(options.query) };
  const needed = Object.fromEntries(
    Object.entries(parts).map(([part, { required = [] }]) => [
      part,
      Object.fromEntries(required.map((name) => [name, usual[name] ?? 'abc'])),
    ])
  );
  const places = [...textsOf({ properties: parts }), ...(readUndeclared[path] ?? [])];
  return places.map((place) => {
    const { body, query } = withZeroByte(needed, place) as Record<'body' | 'query', Values>;
    const search = new URLSearchParams(query as Record<string, string>);
    return {
      place: `${method} ${path} ${place.join('.')}`,
      send: (browser: Browser) =>
        method === 'GET'
          ? browser.get(`/api/auth${path}?${search}`)
          : browser.post(`/api/auth${path}?${search}`, body),
    };
  });
}

const database = useTestDatabase();
let harness: Harness;
let signedInCookies: string[];
let usual: Values;

async function signInAgain(): Promise<void> {
  await harness.query('insert into sessions table kept_sessions on conflict do nothing');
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
    currentPassword: strongPassword,
    email: 'ada@example.com',
    id: (added.json() as { id: string }).id,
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
    const endpoints = Object.values(harness.auth.betterAuth.api) as unknown as readonly Route[];
    const routes = endpoints.filter(({ path }) => path !== undefined);
    const answers: { place: string; signedIn: boolean; status: number; body: string }[] = [];

    for (const { place, send } of routes.flatMap((route) => brokenRequestsTo(route, usual))) {
      for (const cookies of [[], signedInCookies]) {
        const phone = new PhoneApp(harness.app);
        phone.store(cookies);
        await signInAgain();
        const { statusCode: status, body } = await send(phone);
        answers.push({ place, signedIn: cookies.length > 0, status, body });
      }
    }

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
