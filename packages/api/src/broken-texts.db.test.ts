import { createLogger } from '@zigordev/otel';
import { captureLogs, expectProblem, useApp } from '@zigordev/test/app';
import { useTestDatabase } from '@zigordev/test/postgres';
import { eq, sql } from 'drizzle-orm';
import { pgTable, text, uuid } from 'drizzle-orm/pg-core';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { describe, expect, it } from 'vitest';
import * as z from 'zod';
import { createApi } from './api.ts';
import { addDatabase } from './database.ts';
import { forbidden } from './problems.ts';

const things = pgTable('things', {
  id: uuid().primaryKey().default(sql`uuidv7()`),
  name: text().notNull(),
});

const newThing = z.strictObject({
  name: z.string().min(1),
  owner: z.strictObject({ name: z.string() }).optional(),
  tags: z.array(z.string()).default([]),
  settings: z.record(z.string(), z.unknown()).default({}),
});

const open = { config: { public: true } };

const feature: FastifyPluginAsyncZod = async (app) => {
  app.post(
    '/things',
    { ...open, schema: { hide: true, body: newThing } },
    async ({ body: { name, owner, tags, settings } }, reply) => {
      const names = [name, ...(owner ? [owner.name] : []), ...tags];
      await app.db.insert(things).values(names.map((each) => ({ name: each })));
      await app.db.execute(sql`select ${JSON.stringify(settings)}::jsonb`);
      return reply.code(201).send({ names });
    }
  );
  app.get(
    '/things',
    { ...open, schema: { hide: true, querystring: z.strictObject({ name: z.string() }) } },
    async ({ query }) => app.db.select().from(things).where(eq(things.name, query.name))
  );
  app.get(
    '/things/:name',
    { ...open, schema: { hide: true, params: z.strictObject({ name: z.string() }) } },
    async ({ params }) => app.db.select().from(things).where(eq(things.name, params.name))
  );
  app.post('/title', { ...open, schema: { hide: true, body: z.string() } }, async ({ body }) =>
    app.db.insert(things).values({ name: body }).returning({ id: things.id })
  );
  app.post('/anything', { ...open, schema: { hide: true, body: z.unknown() } }, async () => ({
    read: true,
  }));
  app.addContentTypeParser(
    'application/octet-stream',
    { parseAs: 'buffer' },
    (_request, bytes, done) => {
      done(null, bytes);
    }
  );
  app.post(
    '/upload',
    { ...open, schema: { hide: true, body: z.instanceof(Buffer) } },
    async ({ body }) => ({ bytes: body.length })
  );
  app.post('/mine', { schema: { hide: true, body: newThing } }, async () => ({ read: true }));
  app.post(
    '/closed',
    {
      ...open,
      preValidation: async () => {
        throw forbidden();
      },
      schema: { hide: true, body: newThing },
    },
    async () => ({ read: true })
  );
  app.route({
    method: ['GET', 'POST'],
    url: '/unchecked/:name',
    ...open,
    schema: { hide: true },
    handler: async ({ params, query, body }) => {
      const { name } = params as { name: string };
      const { label = '' } = query as { label?: string };
      const { data = {} } = (body ?? {}) as { data?: unknown };
      await app.db.insert(things).values([{ name }, { name: label }]);
      await app.db.execute(sql`select ${JSON.stringify(data)}::jsonb`);
      return { read: true };
    },
  });
  app.get('/failing', { ...open, schema: { hide: true } }, async () =>
    app.db.insert(things).values({ name: 'made by the service\0' })
  );
  app.get('/failing/half', { ...open, schema: { hide: true } }, async () =>
    app.db.execute(sql`select ${JSON.stringify('😀'.slice(0, 1))}::jsonb`)
  );
  app.route({
    method: ['GET', 'POST'],
    url: '/failing/otherwise',
    ...open,
    schema: { hide: true },
    handler: async () => app.db.execute(sql`select ${'x'}::text::integer`),
  });
  app.post('/failing/json', { ...open, schema: { hide: true } }, async () =>
    app.db.execute(sql`select ${'{'}::jsonb`)
  );
  app.post('/failing/twice', { ...open, schema: { hide: true } }, async () =>
    app.db.execute(
      sql`do $$ begin raise unique_violation using detail = 'Key (name)=(surrogate) already exists.'; end $$`
    )
  );
};

const database = useTestDatabase();
const logs = captureLogs();

const server = useApp(async () => {
  const app = await createApi({
    service: 'things-api',
    logger: createLogger({ service: 'things-api', destination: logs }),
    docs: { title: 'Things', description: 'Things', version: '1.0.0' },
    authenticate: () => undefined,
  });
  addDatabase(app, { url: database.url, schema: { things } });
  await app.register(feature);
  await app.ready();
  return app;
});

function send(url: string, payload: unknown) {
  return server.app.inject({
    method: 'POST',
    url,
    headers: { 'content-type': 'application/json' },
    payload: typeof payload === 'string' ? payload : JSON.stringify(payload),
  });
}

function read(url: string) {
  return server.app.inject({ method: 'GET', url });
}

function zeroByte(location: string, pointer: string) {
  return {
    in: location,
    pointer,
    code: 'zero_byte',
    detail: 'holds a zero byte (U+0000), which no text may hold',
  };
}

function loneSurrogate(pointer: string) {
  return {
    in: 'body',
    pointer,
    code: 'lone_surrogate',
    detail: 'holds half a character (a lone surrogate), which no text may hold',
  };
}

describe('a zero byte in a request', () => {
  it.each([
    ['a field', { name: 'a\0b' }, '/name'],
    ['a field of an object inside', { name: 'a', owner: { name: '\0' } }, '/owner/name'],
    ['an item of a list', { name: 'a', tags: ['b', 'c\0'] }, '/tags/1'],
    [
      'a value deep in free data',
      { name: 'a', settings: { themes: [{ color: '\0red' }] } },
      '/settings/themes/0/color',
    ],
    ['a name in free data', { name: 'a', settings: { 'a\0b': 1 } }, '/settings/a\0b'],
  ])('is refused in %s of the body, which the answer names', async (_name, body, pointer) => {
    const response = await send('/things', body);

    const problem = expectProblem(response, { status: 400, code: 'request.invalid' });
    expect(problem.params).toEqual({ errors: [zeroByte('body', pointer)] });
  });

  it('is refused in a body that is one text', async () => {
    const response = await send('/title', '"a\\u0000b"');

    const problem = expectProblem(response, { status: 400, code: 'request.invalid' });
    expect(problem.params).toEqual({ errors: [zeroByte('body', '')] });
  });

  it('is refused in the query', async () => {
    const response = await read('/things?name=a%00b');

    const problem = expectProblem(response, { status: 400, code: 'request.invalid' });
    expect(problem.params).toEqual({ errors: [zeroByte('querystring', '/name')] });
  });

  it('is refused in the path', async () => {
    const response = await read('/things/a%00b');

    const problem = expectProblem(response, { status: 400, code: 'request.invalid' });
    expect(problem.params).toEqual({ errors: [zeroByte('params', '/name')] });
  });

  it('is refused with every field that holds one', async () => {
    const response = await send('/things', {
      name: '\0',
      owner: { name: 'fine' },
      tags: ['\0', 'fine', '\0'],
    });

    const problem = expectProblem(response, { status: 400, code: 'request.invalid' });
    expect(problem.detail).toBe(
      '3 fields of the request are invalid. params.errors names each one.'
    );
    expect(problem.params).toEqual({
      errors: [zeroByte('body', '/name'), zeroByte('body', '/tags/0'), zeroByte('body', '/tags/2')],
    });
  });

  it('is refused in a part that the route reads without a schema', async () => {
    const inPath = await read('/unchecked/a%00b');
    const inQuery = await read('/unchecked/a?label=%00');
    const inBody = await send('/unchecked/a', { data: { tags: ['b', 'c\0'] } });

    const problems = [inPath, inQuery, inBody].map((response) =>
      expectProblem(response, { status: 400, code: 'request.invalid' })
    );
    expect(problems.map((problem) => problem.params)).toEqual([
      { errors: [zeroByte('params', '/name')] },
      { errors: [zeroByte('querystring', '/label')] },
      { errors: [zeroByte('body', '/data/tags/1')] },
    ]);
  });

  it('never ends in a failure of the service', async () => {
    logs.clear();

    await send('/things', { name: 'a\0b' });
    await read('/things?name=a%00b');
    await read('/things/a%00b');
    await read('/unchecked/a%00b');

    expect(logs.find('request.failed')).toEqual([]);
  });

  it('names 20 fields at most, however many hold one', async () => {
    const many = Array.from({ length: 10_000 }, () => '\0');
    const checked = await send('/anything', many);
    const unchecked = await send('/unchecked/%00?label=%00', { data: many });

    const problems = [checked, unchecked].map((response) =>
      expectProblem(response, { status: 400, code: 'request.invalid' })
    );
    expect(problems.map((problem) => problem.params.errors)).toEqual([
      expect.objectContaining({ length: 20 }),
      expect.objectContaining({ length: 20 }),
    ]);
  });

  it('is found however deep it lies', async () => {
    const deep = `${'['.repeat(50_000)}"\\u0000"${']'.repeat(50_000)}`;
    const response = await send('/anything', deep);

    const problem = expectProblem(response, { status: 400, code: 'request.invalid' });
    expect(problem.params).toEqual({ errors: [zeroByte('body', '/0'.repeat(50_000))] });
  });
});

describe('half a character in a request', () => {
  it.each([
    ['the first half of an emoji', { name: 'a\ud83d' }, '/name'],
    ['the second half of an emoji', { name: '\ude00b' }, '/name'],
    ['both halves the wrong way round', { name: '\ude00\ud83d' }, '/name'],
    ['half an emoji in an object inside', { name: 'a', owner: { name: '\ud83d' } }, '/owner/name'],
    ['half an emoji in a list', { name: 'a', tags: ['b', 'c\ud83d'] }, '/tags/1'],
    [
      'half an emoji deep in free data',
      { name: 'a', settings: { themes: [{ color: '\ud83dred' }] } },
      '/settings/themes/0/color',
    ],
    [
      'half an emoji in a name in free data',
      { name: 'a', settings: { 'a\ud83d': 1 } },
      '/settings/a\ud83d',
    ],
  ])('is refused as %s, and the answer names the field', async (_name, body, pointer) => {
    const response = await send('/things', body);

    const problem = expectProblem(response, { status: 400, code: 'request.invalid' });
    expect(problem.params).toEqual({ errors: [loneSurrogate(pointer)] });
  });

  it('is refused in a body that is one text', async () => {
    const response = await send('/title', '"a\\ud83d"');

    const problem = expectProblem(response, { status: 400, code: 'request.invalid' });
    expect(problem.params).toEqual({ errors: [loneSurrogate('')] });
  });

  it('is refused before a text column stores another text in its place', async () => {
    const response = await send('/things', { name: 'cut\ud83d' });
    const stored = await read(`/things?name=${encodeURIComponent('cut\ufffd')}`);

    expectProblem(response, { status: 400, code: 'request.invalid' });
    expect(stored.json()).toEqual([]);
  });

  it('is refused in a body that the route reads without a schema', async () => {
    const response = await send('/unchecked/a', { data: { tags: ['b', 'c\ud83d'] } });

    const problem = expectProblem(response, { status: 400, code: 'request.invalid' });
    expect(problem.params).toEqual({ errors: [loneSurrogate('/data/tags/1')] });
  });

  it('is told apart from a zero byte, which counts first in a text that holds both', async () => {
    const response = await send('/things', { name: '\ud83d', tags: ['\0', '\ud83d\0'] });

    const problem = expectProblem(response, { status: 400, code: 'request.invalid' });
    expect(problem.params).toEqual({
      errors: [loneSurrogate('/name'), zeroByte('body', '/tags/0'), zeroByte('body', '/tags/1')],
    });
  });

  it('never ends in a failure of the service', async () => {
    logs.clear();

    await send('/things', { name: 'a', settings: { color: '\ud83d' } });
    await send('/unchecked/a', { data: '\ud83d' });

    expect(logs.find('request.failed')).toEqual([]);
  });
});

describe('every other answer', () => {
  it.each([
    ['the text \\u0000, spelled out', 'a\\u0000b'],
    ['the text \\ud83d, spelled out', 'a\\ud83d'],
    ['other control characters', '\u0001\u0008\t\n\u001f\u007f\u0080'],
    ['the replacement character and an emoji', '\ufffd 😀 \u200d'],
    ['emojis made of several characters', '👩‍👧 🇪🇸 👍🏽'],
  ])('stays for %s', async (_name, name) => {
    const response = await send('/things', { name, tags: [name], settings: { [name]: name } });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toEqual({ names: [name, name] });
  });

  it('stays for a body with no zero byte, however deep it is', async () => {
    const response = await send('/anything', `${'['.repeat(50_000)}${']'.repeat(50_000)}`);

    expect(response.statusCode).toBe(200);
  });

  it('stays for the bytes of an upload', async () => {
    const response = await server.app.inject({
      method: 'POST',
      url: '/upload',
      headers: { 'content-type': 'application/octet-stream' },
      payload: Buffer.alloc(1000),
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ bytes: 1000 });
  });

  it('stays for a zero byte that no route reads', async () => {
    const unread = await read('/things/a?page=%00');
    const health = await read('/health?page=%00');

    expect(unread.statusCode).toBe(200);
    expect(health.statusCode).toBe(200);
  });

  it('stays for a path that no route matches', async () => {
    const response = await read('/nothing/%00?page=%00');

    expectProblem(response, { status: 404, code: 'route.not_found' });
  });

  it('stays for a stranger, who learns nothing of the fields', async () => {
    const response = await send('/mine', { name: 'a\0b' });

    expectProblem(response, { status: 401, code: 'auth.unauthenticated' });
  });

  it('stays for a caller whom the route turns away before it checks the fields', async () => {
    const response = await send('/closed', { name: 'a\0b' });

    expectProblem(response, { status: 403, code: 'auth.forbidden' });
  });

  it('stays for a request with another invalid field', async () => {
    const response = await send('/things', { name: '', tags: ['\0'] });

    const problem = expectProblem(response, { status: 400, code: 'request.invalid' });
    expect(problem.params.errors).toEqual([
      expect.objectContaining({ in: 'body', pointer: '/name', code: 'too_small' }),
    ]);
  });

  it.each([
    ['the service itself made the zero byte', '/failing'],
    ['the service itself cut an emoji in half', '/failing/half'],
    ['the zero byte beside it is not what the database refused', '/failing/half?page=%00'],
    ['the database refused another value', '/failing/otherwise?page=%00'],
  ])('stays a 500 that the log explains when %s', async (_name, url) => {
    logs.clear();

    const response = await read(url);

    expectProblem(response, { status: 500, code: 'server.error' });
    expect(logs.find('request.failed')).toHaveLength(1);
  });

  it.each([
    ['another value', '/failing/otherwise'],
    ['JSON that the service wrote wrongly', '/failing/json'],
    ['a second row with the name surrogate', '/failing/twice'],
  ])('stays a 500 when the database refused %s beside half an emoji', async (_name, url) => {
    logs.clear();

    const response = await send(url, { name: 'a\ud83d' });

    expectProblem(response, { status: 500, code: 'server.error' });
    expect(logs.find('request.failed')).toHaveLength(1);
  });
});
