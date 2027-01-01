# @zigordev/api

The base every API of the platform stands on. One call gives a Fastify server that already speaks the platform's error format, checks sign-in, serves its OpenAPI pages and its health route, and names its routes for telemetry. Two more calls start it and stop it cleanly.

## What it is

Fastify is the web server framework of every API. Zod describes each request and answer, and the same description validates the request, types the handler and writes the OpenAPI document.

| Export                                                        | What it is                                                                                                                         |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `createApi(options)`                                          | A Fastify server with everything below in place, ready for the app's features                                                      |
| `serve(app, options)`                                         | Listens, writes `service.started`, and returns a `stop(signal)` that ends the process cleanly                                      |
| `stopOnSignals(server)`                                       | Calls `stop` on SIGTERM and SIGINT, and exits with its code                                                                        |
| `ProblemError`, `badRequest`, `notFound`, `conflict`, …       | The errors a route throws. The error handler turns each one into an answer in the platform's format                                |
| `problemResponses(400, 404, …)`                               | The error answers a route declares, so that the OpenAPI document lists them                                                        |
| `listQuery`, `parseSort`, `pageOf`, `pageSchema`, cursors     | The query string and the answer of a list: filters, sorting, a limit and a cursor                                                  |
| `requireScope(request, scope)`, `principalOf(request)`        | Who signed in, and whether they may do this. `bearerToken(request)` reads an `Authorization: Bearer` header                        |
| `clientAddress(request)`, `defaultRateLimit`                  | The address a client is counted under, and the limit every API gets unless it sets `rateLimit`                                     |
| `limitEachCaller(app, { max, windowMs })`                     | A limit of one route's own for each signed-in caller, on top of the limit for each address, as a `preHandler`                      |
| `addDatabase(app, { url, schema })`                           | A pool of connections to the app's PostgreSQL, Drizzle on top, the part `db` of the health route, and a close at the stop          |
| `migrateDatabase({ url, adminUrl, folder, logger })`          | What the one-shot migrate job runs: it makes the app's role and database when it has an admin address, then applies the migrations |
| `afterCursor(columns, direction, values)`, `keysetOrder(...)` | The condition and the order of a list's page in SQL, from its cursor                                                               |
| `addHealthComponent(app, component)`                          | Adds a part the service depends on to the health route                                                                             |
| `openapiDocument(app)`                                        | The OpenAPI document as the committed `openapi.json` holds it                                                                      |

## Why we have it

Every API of the platform makes the same promises: errors in one format, lists that page the same way, an OpenAPI document, a health route, sign-in on every endpoint that is not public, and a stop that cuts no request in half. The [API rules](../dev/shared/.claude/rules/api.md) list them.

Without this package, every service would write those parts again, and each copy would drift. A client that learned one API would have to learn the next one anew.

## How it works here

`createApi` builds the server in this order:

1. The logger is the one from `@zigordev/otel`, and Fastify writes no line per request.
2. Zod validates every request and serializes every answer. An answer loses any field that its schema does not list, so a column added to a table never leaks by accident.
3. A broken text makes its field invalid. A text is broken when it holds a zero byte, the character U+0000, or half a character, such as half an emoji. PostgreSQL stores no zero byte, and its `jsonb` columns refuse half a character, so without this check the query would fail, and the route would answer 500 to a broken request.
4. The API accepts JSON only. A body in plain text gets 415.
5. One error handler and one not-found handler write every error as an RFC 9457 problem, with the media type `application/problem+json`.
6. Every request is named by its route pattern, such as `/api/v1/notes/:noteId`, for the traces and the duration metric. A raw path never becomes a label.
7. Each client may make 3,000 calls a minute, unless the app sets `rateLimit`. A client over the limit gets 429. The health route is never limited.
8. Every route needs a signed-in caller unless it says `config: { public: true }`. The check runs after the rate limit and before the body is read, so failed attempts count, and a large body from a stranger is never parsed. A route that matches nothing answers 404 to everyone.
9. The OpenAPI 3.1 document is at `/api/v1/openapi.json`, and Swagger UI shows it at `/api/v1/docs`. Both are public.
10. `GET /health` answers at the root, outside any prefix.

### The error format

```json
{
  "type": "https://zigordev.com/problems/request-invalid",
  "title": "Bad request",
  "status": 400,
  "detail": "2 fields of the request are invalid. params.errors names each one.",
  "instance": "/api/v1/notes",
  "code": "request.invalid",
  "params": {
    "errors": [
      {
        "in": "body",
        "pointer": "/title",
        "code": "too_small",
        "detail": "Too small: expected string to have >=1 characters"
      },
      {
        "in": "body",
        "pointer": "/colour",
        "code": "unrecognized_key",
        "detail": "colour is not a known field"
      }
    ]
  }
}
```

| Status | Code                             | When                                                                                          |
| ------ | -------------------------------- | --------------------------------------------------------------------------------------------- |
| 400    | `request.invalid`                | A field of the body, the query, the path or the headers is invalid. Every one is listed       |
| 400    | `request.malformed`              | The body is not JSON                                                                          |
| 401    | `auth.unauthenticated`           | No credentials, or credentials nobody knows. The answer asks for `Bearer`                     |
| 403    | `auth.forbidden`                 | The caller lacks the scope. `params.scope` names it                                           |
| 404    | `route.not_found`                | No route matches                                                                              |
| 413    | `request.too_large`              | The body is over the limit, 1 MiB unless the app sets `bodyLimit`                             |
| 415    | `request.unsupported_media_type` | The body is not JSON                                                                          |
| 500    | `server.error`                   | Anything else. The body says nothing of the cause, and the log line `request.failed` holds it |

A feature adds its own codes, named `area.what`, such as `note.not_found`.

Each entry of `params.errors` has a code too. Most come from Zod, such as `too_small`. This package adds four:

| Code               | When                                                          |
| ------------------ | ------------------------------------------------------------- |
| `unrecognized_key` | The object is strict, and its schema does not list this field |
| `zero_byte`        | A text holds the character U+0000                             |
| `lone_surrogate`   | A text holds half a character, such as half an emoji          |
| `invalid_cursor`   | The list did not give out this cursor for this sort order     |

Broken texts are looked for once Zod accepts a body, a query or a path, in the values that the route is about to get. The answer names the first 20 fields that hold one. A route needs no line of its own for it. Nothing is looked for in a part that has no schema, since nobody can tell whether the route reads it. When a route does read one, and PostgreSQL refuses the broken text in it, the error handler gives the same 400. The sign-in routes of [`@zigordev/auth`](../auth/README.md) read their requests themselves, so none of this covers them. That package gives a zero byte its own 400, in Better Auth's error format.

Only a JSON body can bring in half a character. JSON may write an emoji as two codes, such as `\ud83d\ude00`, and one of them alone, a lone surrogate, is no character. A program leaves one behind when it cuts a text in the middle of an emoji. Browsers do not: a field with a `maxlength` drops an emoji that no longer fits. Such a text is refused and never repaired, even where a `text` column would take it and store `�` in place of the half. [Record 0113](../../docs/adr/0113-a-text-with-half-a-character-is-refused-not-repaired.md) says why.

### The rate limit

`@fastify/rate-limit` counts each client's calls in memory, in a window of one minute. The owner chose it on 2026-11-23: every API limits its clients itself, and nothing is limited at Cloudflare's edge.

The limit is 3,000 calls a minute, because everybody in an office or behind one home router has the same address, and one page makes several calls. [Record 0111](../../docs/adr/0111-one-address-may-make-3000-calls-a-minute.md) holds the measurements behind it.

A client is counted under one address, found in this order:

1. **`CF-Connecting-IP`**, when the request has it. In production the only way into the host is the Cloudflare Tunnel, and no port is open, so this header can only come from Cloudflare, which sets it to the visitor's address. A visitor cannot forge it.
2. **The address the proxy forwards.** On the laptop the header is absent, and the request comes through Traefik. Fastify trusts exactly one hop: the address that Traefik puts last in `X-Forwarded-For`, and only when the request reaches the app from a private address, which is where the containers of the platform live. An address that a client put in front of it is ignored, and so is the header of a request that does not come from a container. In production this is nobody's own address: Traefik writes the tunnel's there, the same for every visitor.

IPv6 addresses of one network of 64 count as one client, because one visitor holds a whole such network. A service that calls another one inside the host is counted under its container's address.

A web app's server is the exception, because it asks the API on behalf of one visitor, for the page it is making. It passes on that visitor's `CF-Connecting-IP` and `X-Forwarded-For`, beside their cookie, so the call counts for them, as one from their browser does. [`@zigordev/auth`](../auth/README.md) sends the three with the call that asks who is signed in, and its `visitorHeaders()` gives them to a product's own calls. A call that leaves the addresses out counts for the web app's container, so together with the calls of every other visitor.

A route that must stay rare for each person, such as one that sends them a message, adds a limit of its own with `limitEachCaller`. It runs as the route's `preHandler`, after the sign-in check, and counts each signed-in caller by its id, or a caller with no sign-in by its address. The limit for each address stays in force on the route too, so a stranger who fails to sign in still uses up that one. Its counts are kept apart from every other limit's, in memory like them.

```ts
app.post(
  '/test-push',
  { preHandler: limitEachCaller(app, { max: 1, windowMs: 60_000 }), schema },
  handler
);
```

| Status | Code                   | When                                                                                        |
| ------ | ---------------------- | ------------------------------------------------------------------------------------------- |
| 429    | `request.rate_limited` | The client used up its calls, or the caller its calls of one route. `Retry-After` says when |

### Lists

A list takes its filters as `?field=value`, its order as `sort=field` or `sort=-field`, and pages with `limit` (20 unless asked, 100 at most) and `cursor`. An unknown filter or sort field is a 400, because the query object is strict. The answer is `{ "items": [...], "nextCursor": "..." }`, with no `nextCursor` on the last page.

A cursor is an opaque text that holds the sort values of the last item, and the sort order it belongs to. A cursor used with another order is refused with a 400, and so is one made by hand whose values the sorted columns cannot hold.

A cursor has at most 2,048 characters. A longer one is refused with a 400, so that a request made by hand cannot send a huge one. This is what the limit means for a list:

- **It may sort by any text of up to 240 characters.** The cursor of such a text always fits. How much of the cursor a letter takes depends on the letter: a plain one 1.3 characters, a Cyrillic one 2.7, a Chinese one 4, and an invisible control character, the longest of all, 8.
- **It never gives out a cursor that it would refuse.** When the text of a page's last item is too long for one, the route answers 500, and its `request.failed` line names the sort and the length. The list is at fault there, not the caller, so the alerts see it.
- **To sort by a longer text**, keep its first 240 characters in a column of their own, which PostgreSQL can generate, and sort by that column.

The limit is not higher because the cursor travels in the address. Node.js takes 16 KiB for the address and all the headers of a request together, cookies included, and answers 431 to more. A web page that keeps the cursor in its own address sends it twice with the next page change: in the address and in the `Referer` header. A higher limit would not help a list much either, since PostgreSQL takes about 2,700 bytes at most for one entry of an index.

### The stop

`stop(signal)` writes `service.stopping`, and closes the server: it takes no new connection, lets every request in flight finish, and closes each connection as soon as its last answer is sent. Then it sends the last telemetry. It ends with code 0. When the close takes longer than 25 seconds, it writes `service.stop_timed_out` and ends with code 1, before the container's 30 seconds of grace run out.

### The database

Each app has its own database and its own role on the product's PostgreSQL, as the data rules ask. Drizzle sends the queries, over a pool of node-postgres connections.

- `addDatabase(app, { url, schema })` opens the pool, gives the app `app.db`, and returns the same database typed by the schema. It adds `db` to the health route as a required part, so the route answers 503 while the database is down. The stop closes the pool. Columns are written in camelCase in TypeScript and in snake_case in SQL.
- `migrateDatabase` is what the migrate job runs before the app starts. With `adminUrl`, the superuser's address, it first makes the role and the database that `url` names, or sets the role's password to the one in `url`, so a password changed in Parameter Store reaches the database with the next deploy. Then it connects as the app's role and applies the migrations that Drizzle has not applied yet. It writes `migration.started`, `migration.finished` with how many it applied, and `migration.failed` when one fails, and never the password.
- A list pages by keyset: the next page starts after the sort value and the id of the last item, which the cursor holds. `afterCursor` gives that condition and `keysetOrder` the matching order. Store timestamps with a precision of 3, milliseconds, so that a cursor holds them exactly.
- `afterCursor` holds each value of the cursor against the type of its column, and throws the 400 `invalid_cursor` when the column cannot hold it, such as `x` for a time. The query is then never sent. Put each value into the cursor as PostgreSQL or `toISOString()` writes it: another form, such as `Dec 31 2026`, is refused too.
- `afterCursor` knows texts, uuids, timestamps, dates, whole and decimal numbers, booleans and enums. For a column of any other type it checks only for a zero byte, so a list that sorts by one needs its type added to `src/column-values.ts` first.
- Such a cursor, and a broken text that came with the request, are the only two cases that turn into a 400. When PostgreSQL refuses any other value, or a broken text that the service made itself, the service is at fault. The answer stays a 500 with its `request.failed` line, so that the alerts see it.

## How to use it

```ts
import { createApi, notFound, problemResponses, requireScope } from '@zigordev/api';
import { createLogger } from '@zigordev/otel';
import * as z from 'zod';

const logger = createLogger({ service: 'notes-api' });
const app = await createApi({
  service: 'notes-api',
  logger,
  docs: { title: 'Notes API', description: 'Notes, kept in PostgreSQL', version: '1.0.0' },
  authenticate: (request) => verify(request),
});

app.get(
  '/api/v1/notes/:noteId',
  {
    schema: {
      summary: 'Get one note',
      tags: ['notes'],
      operationId: 'getNote',
      params: z.strictObject({ noteId: z.uuid() }),
      response: { 200: note, ...problemResponses(400, 401, 403, 404) },
    },
  },
  async (request) => {
    requireScope(request, 'notes:read');
    const found = await notes.find(request.params.noteId);
    if (found === undefined) {
      throw notFound('note.not_found', 'No note has this id.', { noteId: request.params.noteId });
    }
    return found;
  }
);
await app.ready();
```

`authenticate` receives the request and returns the caller, `{ id, scopes }`, or `undefined`. An app adds fields to `Principal` with TypeScript's declaration merging.

`src/main.ts` of a service starts it, and stops it on a signal:

```ts
import { serve, stopOnSignals } from '@zigordev/api';

stopOnSignals(await serve(app, { port: 3000, host: '0.0.0.0', logger }));
```

The package needs `fastify`, `zod` and `@zigordev/otel` beside it, at the versions the app itself uses.

Until `@fastify/static` asks for `glob` 15, a repo also needs this line under `overrides` in its `pnpm-workspace.yaml`. Swagger UI brings `glob` 14 through `@fastify/static`, with two known flaws that no 14.x fixes, and the Dependencies job fails a pull request that adds it. [The overrides in force](../../docs/handbook/dependency-updates.md#the-overrides-in-force) names the flaws:

```yaml
overrides:
  "@fastify/static>glob": 15.0.20
```

The docs page serves the same files with it, because `@fastify/static` calls `glob` only with `wildcard: false`, and Swagger UI keeps the default. `glob` 15 is a new major version, first released on 2026-11-30.

### The contract

The OpenAPI document is the contract between an API and every caller. An app commits it as `openapi.json` beside itself, written by `openapiDocument(app)`, and a test fails while the file and the code differ. The callers' typed client is generated from that file, in the same pull request as the change. The template shows all three: `apps/template-api/src/openapi.ts` writes the file, `src/openapi.test.ts` holds it to the code, and `packages/template-api-client` is the client. [Its README](../../template/README.md) says how to write both again.

## How to check that it works

- `pnpm exec vitest run --project api` in `toolkit` runs this package's tests. They build a small API and send it requests: each error, each sign-in case, a walk through every page of a list, the OpenAPI document, the health route, and a stop with a request in flight.
- `curl -i http://<app>.localhost/api/v1/nothing` on a running app answers 404 with `content-type: application/problem+json`.
- A stop that ends with code 137 in `docker compose` means the process was killed after 30 seconds. Look for `service.stop_timed_out` in its last lines: something in the app's `onClose` did not finish.
