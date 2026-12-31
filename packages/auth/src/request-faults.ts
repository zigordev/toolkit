import { AsyncLocalStorage } from 'node:async_hooks';
import type { BetterAuthOptions, BetterAuthPlugin, DBAdapter } from 'better-auth';
import { APIError, createAuthMiddleware } from 'better-auth/api';

type Database = (options: BetterAuthOptions) => DBAdapter<BetterAuthOptions>;

interface Query {
  readonly model?: string;
  readonly where?: readonly { readonly value: unknown }[];
}

interface Sent {
  readonly body: unknown;
  readonly query: unknown;
  readonly params: unknown;
}

const zeroByteRefused = '22021';
const uuidRefused = '22P02';

const mostNamed = 20;
const passwordField = /password$/i;

function refusalBehind(error: unknown): unknown {
  return error instanceof Error
    ? (Reflect.get(error, 'code') ?? refusalBehind(error.cause))
    : undefined;
}

function textsIn(value: unknown): string[] {
  const values = [value];
  for (const outer of values) {
    if (typeof outer === 'object' && outer !== null) {
      for (const inner of Object.values(outer)) {
        values.push(inner);
      }
    }
  }
  return values.filter((inside) => typeof inside === 'string');
}

function zeroByteFault(sent: Sent): APIError | undefined {
  const problems = Object.entries(sent)
    .flatMap(([part, fields]) =>
      Object.entries(fields ?? {}).map(([name, value]) => ({ field: `${part}.${name}`, value }))
    )
    .filter(({ field }) => !passwordField.test(field))
    .filter(({ value }) => textsIn(value).some((text) => text.includes('\0')))
    .slice(0, mostNamed)
    .map(({ field }) => `[${field}] holds a zero byte (U+0000), which no text may hold`);
  return problems.length === 0
    ? undefined
    : new APIError('BAD_REQUEST', { message: problems.join('; '), code: 'VALIDATION_ERROR' });
}

function looksUpTextOf(sent: Sent, query: Query): boolean {
  const texts = new Set<unknown>(textsIn(sent));
  return query.where?.some(({ value }) => texts.has(value)) ?? false;
}

export function requestFaults() {
  const requests = new AsyncLocalStorage<{ sent?: Sent }>();

  function answerTo(error: unknown, method: string, query: Query): null {
    const refusal = refusalBehind(error);
    const sent = requests.getStore()?.sent;
    if (sent === undefined) {
      throw error;
    }
    if (refusal === uuidRefused && method === 'findOne' && looksUpTextOf(sent, query)) {
      return null;
    }
    const signingUp = method === 'create' && query.model === 'user';
    if (refusal === zeroByteRefused && !signingUp) {
      throw zeroByteFault(sent) ?? error;
    }
    throw error;
  }

  function guarded<TAdapter extends object>(adapter: TAdapter): TAdapter {
    for (const [method, run] of Object.entries(adapter)) {
      if (typeof run === 'function' && method !== 'transaction') {
        Reflect.set(adapter, method, async (query: Query, ...rest: unknown[]) => {
          try {
            return await run(query, ...rest);
          } catch (error) {
            return answerTo(error, method, query);
          }
        });
      }
    }
    return adapter;
  }

  const plugin: BetterAuthPlugin = {
    id: 'request-faults',
    hooks: {
      before: [
        {
          matcher: () => requests.getStore() !== undefined,
          handler: createAuthMiddleware(async ({ body, query, params }) => {
            const request = requests.getStore();
            if (request !== undefined) {
              request.sent ??= { body, query, params };
            }
          }),
        },
      ],
    },
  };

  return {
    plugin,
    watch(database: Database): Database {
      return (options) => {
        const adapter = guarded(database(options));
        const { transaction } = adapter;
        adapter.transaction = (work) => transaction((inside) => work(guarded(inside)));
        return adapter;
      };
    },
    follow<TAnswer>(handle: () => TAnswer): TAnswer {
      return requests.run({}, handle);
    },
  };
}
