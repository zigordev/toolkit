import { createLogger } from '@zigordev/otel';
import { captureLogs, expectProblem, useApp } from '@zigordev/test/app';
import { useTestDatabase } from '@zigordev/test/postgres';
import { sql } from 'drizzle-orm';
import * as pg from 'drizzle-orm/pg-core';
import { beforeAll, describe, expect, it } from 'vitest';
import { createApi } from './api.ts';
import { addDatabase, afterCursor, keysetOrder } from './database.ts';
import {
  type CursorValue,
  decodeCursor,
  encodeCursor,
  listQuery,
  pageOf,
  parseSort,
} from './pagination.ts';

const sampleState = pg.pgEnum('sample_state', ['open', 'done']);

const samples = pg.pgTable('samples', {
  id: pg.uuid().primaryKey().default(sql`uuidv7()`),
  title: pg.text({ enum: ['a', 'b'] }).notNull(),
  code: pg.varchar({ length: 20, enum: ['x1', 'X1'] }).notNull(),
  kind: pg.char({ length: 4, enum: ['note', 'task'] }).notNull(),
  createdAt: pg.timestamp({ withTimezone: true, precision: 3, mode: 'string' }).notNull(),
  updatedAt: pg.timestamp({ withTimezone: true, precision: 3 }).notNull(),
  measuredAt: pg.timestamp({ withTimezone: true, mode: 'string' }).notNull(),
  localAt: pg.timestamp({ precision: 3, mode: 'string' }).notNull(),
  day: pg.date().notNull(),
  place: pg.smallint().notNull(),
  points: pg.integer().notNull(),
  views: pg.bigint({ mode: 'number' }).notNull(),
  total: pg.bigint({ mode: 'bigint' }).notNull(),
  smallRank: pg.smallserial().notNull(),
  rank: pg.serial().notNull(),
  bigRank: pg.bigserial({ mode: 'number' }).notNull(),
  price: pg.numeric({ precision: 10, scale: 2 }).notNull(),
  ratio: pg.real().notNull(),
  score: pg.doublePrecision().notNull(),
  done: pg.boolean().notNull(),
  state: sampleState().notNull(),
  lasts: pg.interval().notNull(),
});

type Sample = typeof samples.$inferInsert;
type Field = Exclude<keyof Sample, 'id'>;

const moments = [
  '2026-12-31T10:00:00.123Z',
  '2026-12-31T10:00:00.123Z',
  '2026-12-31T10:00:00Z',
  '1850-06-01T12:30:45.5Z',
  '0002-02-28T23:59:59.999Z',
  '20026-02-28T00:00:00Z',
  'infinity',
  '-infinity',
];

const smallNumbers = [7, 7, 0, 1, -1, 10, 32_767, -32_768];
const numbers = [7, 7, 0, 1, -1, 10, 2_147_483_647, -2_147_483_648];
const bigNumbers = [7, 7, 0, 1, -1, 10, Number.MAX_SAFE_INTEGER, Number.MIN_SAFE_INTEGER];

const columns: { readonly [F in Field]: readonly unknown[] } = {
  title: ['b', 'a', 'a', '', 'Zoë', 'ñandú', '😀 "quoted" \\', '1'.repeat(200)],
  code: ['x1', 'x1', 'X1', '-7', '3.5', 'true', '2026-12-31', ' '],
  kind: ['note', 'note', 'task', 'NOTE', 'list', 'abc', '', 'ñand'],
  createdAt: moments,
  updatedAt: [
    '2026-12-31T10:00:00.123Z',
    '2026-12-31T10:00:00.123Z',
    '2026-12-31T10:00:00.000Z',
    '2028-02-29T00:00:00.000Z',
    '1970-01-01T00:00:00.000Z',
    '1945-06-01T12:30:45.500Z',
    '2000-02-29T23:59:59.999Z',
    '9999-12-30T23:59:59.999Z',
  ].map((moment) => new Date(moment)),
  measuredAt: [
    '2026-12-31T10:00:00.123456Z',
    '2026-12-31T10:00:00.123456Z',
    '2026-12-31T10:00:00.123457Z',
    '0045-02-28 12:00:00Z BC',
    '1900-01-01T00:00:00Z',
    '294275-12-31T00:00:00Z',
    'infinity',
    '-infinity',
  ],
  localAt: moments.map((moment) => moment.replace('Z', '')),
  day: [
    '2026-12-31',
    '2026-12-31',
    '2028-02-29',
    '2000-02-29',
    '0045-02-29 BC',
    '5874897-12-31',
    'infinity',
    '-infinity',
  ],
  place: smallNumbers,
  points: numbers,
  views: bigNumbers,
  smallRank: smallNumbers,
  rank: numbers,
  bigRank: bigNumbers,
  total: [7n, 7n, 0n, 1n, -1n, 10n, 9_223_372_036_854_775_807n, -9_223_372_036_854_775_808n],
  price: ['12.5', '12.50', '0', '0.01', '-0.01', '99999999.99', '-99999999.99', 'NaN'],
  ratio: [0.1, 0.1, 0, 1 / 3, -1e-45, 1e10, 3.4028235e38, -3.4028235e38],
  score: [0.1, 0.1, 0, 1 / 3, 5e-324, 1e21, Number.MAX_VALUE, -Number.MAX_VALUE],
  done: [true, true, false, false, true, false, true, false],
  state: ['open', 'open', 'done', 'done', 'open', 'done', 'open', 'done'],
  lasts: ['1 day', '24 hours', '0', '-1 day', '90 minutes', '1 year', '0.5 seconds', '2 weeks'],
};

const fields = Object.keys(columns) as [Field, ...Field[]];
const checkedFields = fields.filter((field) => field !== 'lasts');

const rows = Array.from(
  { length: 8 },
  (_, index) =>
    Object.fromEntries(fields.map((field) => [field, columns[field][index]])) as unknown as Sample
);

const listSamples = listQuery({ filters: {}, sort: fields, defaultSort: 'createdAt' });

const database = useTestDatabase();
const logs = captureLogs();

function cursorValue(value: unknown): CursorValue {
  if (value instanceof Date) {
    return value.toISOString();
  }
  return typeof value === 'bigint' ? String(value) : (value as CursorValue);
}

async function build(timeZone: string) {
  const app = await createApi({
    service: 'samples-api',
    logger: createLogger({ service: 'samples-api', destination: logs }),
    docs: { title: 'Samples', description: 'Samples', version: '1.0.0' },
    rateLimit: { max: 100_000, windowMs: 60_000 },
  });
  const url = new URL(database.url);
  url.searchParams.set('options', `-c TimeZone=${timeZone}`);
  const db = addDatabase(app, { url: url.toString(), schema: { samples } });
  app.get(
    '/samples',
    { config: { public: true }, schema: { hide: true, querystring: listSamples } },
    async ({ query: { sort, limit, cursor } }) => {
      const { field, direction } = parseSort(sort);
      const keys = [samples[field], samples.id] as const;
      const after = cursor === undefined ? undefined : decodeCursor(cursor, sort, 2);
      const found = await db
        .select({ key: samples[field], id: samples.id })
        .from(samples)
        .where(afterCursor(keys, direction, after))
        .orderBy(...keysetOrder(keys, direction))
        .limit(limit + 1);
      const page = pageOf(found, limit, sort, (row) => [cursorValue(row.key), row.id]);
      return { ...page, items: page.items.map((row) => row.id) };
    }
  );
  app.get('/failing', { config: { public: true }, schema: { hide: true } }, async () =>
    db.execute(sql`select ${'x'}::text::timestamptz`)
  );
  await app.ready();
  return app;
}

const server = useApp(() => build('UTC'));

beforeAll(async () => {
  await server.app.db.insert(samples).values(rows);
});

async function list(app: typeof server.app, sort: string, cursor?: string) {
  const query = new URLSearchParams({ sort, limit: '1', ...(cursor ? { cursor } : {}) });
  return app.inject({ method: 'GET', url: `/samples?${query}` });
}

async function walk(app: typeof server.app, sort: string): Promise<string[]> {
  const seen: string[] = [];
  let cursor: string | undefined;
  do {
    const response = await list(app, sort, cursor);
    expect(response.json()).toEqual(expect.objectContaining({ items: expect.any(Array) }));
    const page = response.json() as { items: string[]; nextCursor?: string };
    seen.push(...page.items);
    cursor = page.nextCursor;
  } while (cursor !== undefined);
  return seen;
}

const id = '019b7436-8f2e-7c3a-9d41-5b6f0e2a7c18';
const anotherList = {
  in: 'querystring',
  pointer: '/cursor',
  code: 'invalid_cursor',
  detail: 'is not a cursor that this list gave out for this sort order',
};

const notMoments: readonly CursorValue[] = [
  'x',
  '',
  ' ',
  'a\0b',
  '2026-12-31T10:00:00.000Z\0',
  1_767_171_600_000,
  2026,
  true,
  '2026-02-29T10:00:00.000Z',
  '2026-02-30',
  '2026-04-31',
  '2100-02-29',
  '2026-00-10',
  '2026-10-00',
  '2026-13-01',
  '2026-12-32',
  '0000-01-01T00:00:00.000Z',
  '+010000-01-01T00:00:00.000Z',
  '-000043-03-15T00:00:00.000Z',
  '4715-01-01 BC',
  '9999999-12-31',
  '2026-12-31T25:00:00Z',
  '2026-12-31T10:60:00Z',
  '2026-12-31T10:00:61Z',
  '2026-12-31T10Z',
  '2026-12-31T10:00:00+16:00',
  '2026-12-31T10:00:00+99',
  '2026-12-31T10:00:00 Europe/Nowhere',
  '2026-12-31T10:00:00.000Z; select 1',
];

const notTimestamps = [...notMoments, '294277-01-01', '5874897-12-31'];

const notWhole: readonly CursorValue[] = [
  'x',
  '',
  '-',
  '7\0',
  1.5,
  '7.0',
  '1e3',
  1e21,
  true,
  '9223372036854775808',
  '-9223372036854775809',
  '9'.repeat(300),
];

const notSmall = [...notWhole, 32_768, -32_769];
const notInteger = [...notWhole, 2_147_483_648, -2_147_483_649];

const notNumbers: readonly CursorValue[] = [
  'x',
  '',
  '.',
  '-',
  'e5',
  '7\0',
  '1,5',
  '0x',
  true,
  '1e999999',
  '1e-999999',
];

const refused: { readonly [F in Field]: readonly CursorValue[] } = {
  title: ['a\0b', '\0'],
  code: ['a\0b', '\0'],
  kind: ['a\0b', '\0'],
  createdAt: notTimestamps,
  updatedAt: notTimestamps,
  measuredAt: notTimestamps,
  localAt: notTimestamps,
  day: [...notMoments, '5874898-01-01'],
  place: notSmall,
  points: notInteger,
  views: notWhole,
  smallRank: notSmall,
  rank: notInteger,
  bigRank: notWhole,
  total: notWhole,
  price: notNumbers,
  ratio: [...notNumbers, 1e39, -1e39, 1e-46, '1e-400'],
  score: [...notNumbers, '1e309', '-1e309', '1e-400'],
  done: ['x', '', 2, 'true\0'],
  state: ['x', '', 'OPEN', 'open ', 'open\0', 1, true],
  lasts: ['1 day\0'],
};

const refusedIds: readonly CursorValue[] = [
  'y',
  '',
  42,
  true,
  `${id}\0`,
  ` ${id}`,
  `${id}0`,
  id.replace('8f2e', '8f2g'),
];

const oddButReadable: readonly CursorValue[] = [
  null,
  'now',
  'today',
  'epoch',
  'allballs',
  '2026-12-31 24:00:00',
  '2026-12-31T10:00:60Z',
  '2026-12-31T10:00:00+15:59:59',
  '0044-03-15 BC',
  '4714-11-24 BC',
  '294276-12-31T23:59:59-15:59',
  'Dec 31 2026',
  '20261231T100000Z',
  '2026-12-31T10:00:00.1234567Z',
  `2026-12-31T10:00:00.${'1'.repeat(200)}Z`,
  '+7',
  ' 7 ',
  '007',
  '0x1F',
  '1_000',
  '-0',
  '.5',
  '5.',
  '1E5',
  '1e+5',
  '1e400',
  '1e-400',
  '-Infinity',
  'inf',
  'nan',
  't',
  'yes',
  '1',
  id.toUpperCase(),
  id.replaceAll('-', ''),
  `{${id}}`,
  '\ud800',
  '\u0001',
];

describe('a cursor that the list gave out', () => {
  it.each(['UTC', 'Asia/Kolkata', 'Europe/Madrid', 'America/St_Johns'])(
    'walks every row once in both orders, for every type a list sorts by, in the time zone %s',
    async (timeZone) => {
      const app = await build(timeZone);
      const walked: Record<string, string[]> = {};
      const expected: Record<string, string[]> = {};
      for (const field of fields) {
        for (const direction of ['asc', 'desc'] as const) {
          const sort = direction === 'asc' ? field : `-${field}`;
          const ordered = await app.db
            .select({ id: samples.id })
            .from(samples)
            .orderBy(...keysetOrder([samples[field], samples.id], direction));
          expected[sort] = ordered.map((row) => row.id);
          walked[sort] = await walk(app, sort);
        }
      }
      await app.close();

      expect(Object.keys(walked)).toHaveLength(fields.length * 2);
      expect(walked).toEqual(expected);
      expect(walked.createdAt).toHaveLength(rows.length);
    }
  );
});

describe('a cursor made by hand', () => {
  it.each(fields.flatMap((field) => refused[field].map((value) => [field, value] as const)))(
    'is refused when %s cannot hold its value %j',
    async (field, value) => {
      const response = await list(server.app, field, encodeCursor(field, [value, id]));

      const problem = expectProblem(response, { status: 400, code: 'request.invalid' });
      expect(problem.params).toEqual({ errors: [anotherList] });
    }
  );

  it.each(refusedIds)('is refused when the id cannot hold its value %j', async (value) => {
    const response = await list(server.app, 'title', encodeCursor('title', ['a', value]));

    const problem = expectProblem(response, { status: 400, code: 'request.invalid' });
    expect(problem.params).toEqual({ errors: [anotherList] });
  });

  it.each(checkedFields)('never ends in a failure of the service, sorted by %s', async (field) => {
    logs.clear();
    const values = [
      ...new Set([...Object.values(refused).flat(), ...refusedIds, ...oddButReadable]),
    ];
    const responses = await Promise.all(
      values.map((value) => list(server.app, field, encodeCursor(field, [value, id])))
    );

    expect(values.filter((_, index) => responses[index]?.statusCode === 500)).toEqual([]);
    expect(new Set(responses.map((response) => response.statusCode))).toEqual(new Set([200, 400]));
    expect(logs.find('request.failed')).toEqual([]);
  });
});

describe('a failure of the service itself', () => {
  it('stays a 500 that the log explains, also when the database refuses a value', async () => {
    logs.clear();

    const response = await server.app.inject({ method: 'GET', url: '/failing' });

    expectProblem(response, { status: 500, code: 'server.error' });
    expect(logs.find('request.failed')).toHaveLength(1);
  });
});
