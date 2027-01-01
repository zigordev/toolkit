import { createApi } from '@zigordev/api';
import { createLogger } from '@zigordev/otel';
import { captureLogs, expectProblem, useApp } from '@zigordev/test/app';
import { useTestDatabase } from '@zigordev/test/postgres';
import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import * as z from 'zod';
import { defineEvent } from './event.ts';
import { addToOutbox, type Database } from './outbox.ts';
import { eventsOutbox } from './tables.ts';

const noteCreated = defineEvent({
  type: 'note.created',
  version: 1,
  schema: z.object({ title: z.string() }),
});

const database = useTestDatabase();
const logs = captureLogs();

let pool: pg.Pool;
let db: Database;

beforeAll(() => {
  pool = new pg.Pool({ connectionString: database.url, max: 2 });
  db = drizzle({ client: pool, casing: 'snake_case' }) as unknown as Database;
});

afterAll(async () => {
  await pool.end();
});

const server = useApp(async () => {
  const app = await createApi({
    service: 'notes-api',
    logger: createLogger({ service: 'notes-api', destination: logs }),
    docs: { title: 'Notes', description: 'Notes', version: '1.0.0' },
  });
  const route = {
    config: { public: true },
    schema: { hide: true, body: z.strictObject({ title: z.string() }) },
  };
  const save = (title: string) =>
    addToOutbox(db, { topic: 'notes', event: noteCreated, data: { title } });
  app.post('/notes', route, async ({ body }) => save(body.title));
  app.post('/notes/shortened', route, async ({ body }) => save(body.title.slice(0, 5)));
  await app.ready();
  return app;
});

function send(url: string, title: string) {
  return server.app.inject({ method: 'POST', url, payload: { title } });
}

async function savedEvents(): Promise<unknown[]> {
  const rows = await db.delete(eventsOutbox).returning();
  return rows.map((row) => row.value);
}

describe('an event that holds a text of the request', () => {
  it('is saved with its whole emojis', async () => {
    const response = await send('/notes', 'Milk 😀');

    expect(response.statusCode).toBe(200);
    expect(await savedEvents()).toEqual([expect.objectContaining({ data: { title: 'Milk 😀' } })]);
  });

  it('is never made of half an emoji: the request gets a 400', async () => {
    const response = await send('/notes', 'Milk \ud83d');

    const problem = expectProblem(response, { status: 400, code: 'request.invalid' });
    expect(problem.params.errors).toEqual([
      expect.objectContaining({ in: 'body', pointer: '/title', code: 'lone_surrogate' }),
    ]);
    expect(await savedEvents()).toEqual([]);
  });

  it('fails the service, not the request, when the service itself cuts an emoji in half', async () => {
    logs.clear();

    const response = await send('/notes/shortened', 'Milk😀');

    expectProblem(response, { status: 500, code: 'server.error' });
    expect(logs.find('request.failed')).toHaveLength(1);
    expect(await savedEvents()).toEqual([]);
  });
});
