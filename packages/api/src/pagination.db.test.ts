import { createLogger } from '@zigordev/otel';
import { captureLogs, expectProblem, useApp } from '@zigordev/test/app';
import { useTestDatabase } from '@zigordev/test/postgres';
import { sql } from 'drizzle-orm';
import { pgTable, text, uuid } from 'drizzle-orm/pg-core';
import { beforeEach, describe, expect, it } from 'vitest';
import { createApi } from './api.ts';
import { addDatabase, afterCursor, keysetOrder } from './database.ts';
import { decodeCursor, listQuery, type Page, pageOf, parseSort } from './pagination.ts';

const things = pgTable('things', {
  id: uuid().primaryKey().default(sql`uuidv7()`),
  name: text().notNull(),
});

type Thing = typeof things.$inferSelect;

const listThings = listQuery({ filters: {}, sort: ['name'], defaultSort: 'name' });

const database = useTestDatabase();
const logs = captureLogs();

const server = useApp(async () => {
  const app = await createApi({
    service: 'things-api',
    logger: createLogger({ service: 'things-api', destination: logs }),
    docs: { title: 'Things', description: 'Things', version: '1.0.0' },
  });
  const db = addDatabase(app, { url: database.url, schema: { things } });
  app.get(
    '/things',
    { config: { public: true }, schema: { hide: true, querystring: listThings } },
    async ({ query: { sort, limit, cursor } }) => {
      const { field, direction } = parseSort(sort);
      const keys = [things[field], things.id] as const;
      const after = cursor === undefined ? undefined : decodeCursor(cursor, sort, 2);
      const rows = await db
        .select()
        .from(things)
        .where(afterCursor(keys, direction, after))
        .orderBy(...keysetOrder(keys, direction))
        .limit(limit + 1);
      return pageOf(rows, limit, sort, (row) => [row[field], row.id]);
    }
  );
  await app.ready();
  return app;
});

beforeEach(async () => {
  await server.app.db.delete(things);
});

async function ask(query: Record<string, string>) {
  return server.app.inject({ method: 'GET', url: `/things?${new URLSearchParams(query)}` });
}

async function list(query: Record<string, string>): Promise<Page<Thing>> {
  const response = await ask(query);
  expect(response.statusCode, response.body).toBe(200);
  return response.json();
}

async function walk(sort: string): Promise<Thing[]> {
  const seen: Thing[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ sort, limit: '1', ...(cursor === undefined ? {} : { cursor }) });
    seen.push(...page.items);
    cursor = page.nextCursor;
  } while (cursor !== undefined);
  return seen;
}

const titleLength = 200;

function longNames(letters: readonly string[]): string[] {
  const names = letters.map(
    (last) => `${letters[0]?.repeat(titleLength / last.length - 1)}${last}`
  );
  return [...names, ...names].reverse();
}

describe('a list sorted by long texts', () => {
  it.each([
    ['Latin letters', ['á', 'ñ', 'ž']],
    ['Cyrillic letters', ['а', 'ж', 'я']],
    ['Chinese letters', ['一', '字', '龍']],
    ['emoji', ['😀', '🦊', '🧡']],
    ['control characters', ['\u0001', '\u0002', '\u001f']],
  ])('is walked once from end to end in both orders, in %s', async (_name, letters) => {
    const { db } = server.app;
    const names = longNames(letters);
    await db.insert(things).values(names.map((name) => ({ name })));

    for (const [sort, direction] of [
      ['name', 'asc'],
      ['-name', 'desc'],
    ] as const) {
      const ordered = await db
        .select()
        .from(things)
        .orderBy(...keysetOrder([things.name, things.id], direction));

      expect(await walk(sort)).toEqual(ordered);
      expect(ordered.map((thing) => thing.name.length)).toEqual(names.map(() => titleLength));
    }
  });

  it('fails as a fault of the service when a text is too long for a cursor', async () => {
    const name = '字'.repeat(500);
    await server.app.db.insert(things).values([{ name }, { name }]);
    logs.clear();

    const response = await ask({ limit: '1' });

    expectProblem(response, { status: 500, code: 'server.error' });
    expect(logs.find('request.failed')).toEqual([
      expect.objectContaining({
        error: expect.objectContaining({
          message: expect.stringMatching(/^a cursor sorted by name has \d+ characters/),
        }),
      }),
    ]);
    expect(JSON.stringify(logs.lines)).not.toContain('字');
  });
});

describe('a cursor from before the limit was raised', () => {
  const [first, second, third] = [1, 2, 3].map((place) => ({
    id: `01938c2e-0000-7000-8000-00000000000${place}`,
    name: `note ${place}`,
  })) as [Thing, Thing, Thing];

  it.each([
    [
      'name',
      'eyJzIjoibmFtZSIsInYiOlsibm90ZSAyIiwiMDE5MzhjMmUtMDAwMC03MDAwLTgwMDAtMDAwMDAwMDAwMDAyIl19',
      third,
    ],
    [
      '-name',
      'eyJzIjoiLW5hbWUiLCJ2IjpbIm5vdGUgMiIsIjAxOTM4YzJlLTAwMDAtNzAwMC04MDAwLTAwMDAwMDAwMDAwMiJdfQ',
      first,
    ],
  ])('still leads to the next page, sorted by %s', async (sort, cursor, next) => {
    await server.app.db.insert(things).values([first, second, third]);

    expect(await list({ sort, cursor })).toEqual({ items: [next] });
  });
});
