# The product template

A minimal product, kept inside `toolkit`. It is being built in slices, and this page describes what exists on 2026-12-31: the API and the web app, their images, the compose files that run both as containers behind the shared services, a front page for visitors, sign-in, the emails that sign-in sends through the notifications service, every text of the web app in English and Spanish, the design system on every page, and a strict content security policy.

## What it is

A product on the platform is an API and a web app that is one of its clients. This is the smallest product of that shape, wired with the shared packages, `@zigordev/*`.

| Path                                 | What it holds                                                                                                                                                                                                                                                               |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/template-api`                  | The API: a Fastify service on `@zigordev/api` with a greeting behind a feature flag, the notes and sign-in, whose emails it sends to the notifications service over Kafka. Its flags in `flags.json`, its migrations in `drizzle/`, its `openapi.json` and its `Dockerfile` |
| `apps/template-web`                  | The web app: a Next.js app with a front page for visitors, the sign-in pages and the notes, its texts in `messages/en.json` and `messages/es.json`, its inlang project in `project.inlang/`, and the `Dockerfile` of it                                                     |
| `apps/template-mobile`               | The mobile app: an Expo app for iOS and Android, one more client of the API, with one file per screen in `app/` and its screen tests in `maestro/flows`                                                                                                                     |
| `packages/template-api-client`       | The API's typed client: the types written from `openapi.json`, and `createTemplateApiClient()` on openapi-fetch                                                                                                                                                             |
| `packages/template-client-generator` | The one package that writes those types, with openapi-typescript on its own TypeScript 5.9.3                                                                                                                                                                                |
| `compose.yaml`                       | The whole product as it runs everywhere: both apps, the API's migrate job and the product's PostgreSQL, each with its limits and health check                                                                                                                               |
| `compose.local.yaml`                 | What differs on the laptop: the images are built here, and the address is `template.localhost`                                                                                                                                                                              |
| `compose.production.yaml`            | What differs in production: the address, and that the deploy runs the migrate job itself                                                                                                                                                                                    |
| `compose.test.ts`                    | The test that holds the three compose files and the two Dockerfiles to the container rules                                                                                                                                                                                  |
| `package.json`                       | The scripts `local:up`, `local:down`, `local:reset`, `check:contract` and `test:journeys`                                                                                                                                                                                   |
| `.env.production.example`            | The names of the secrets that production needs. Only the names: the values live in AWS Parameter Store                                                                                                                                                                      |
| `docs/user-manual.md`                | The user manual: every part of the app, screen by screen and flow by flow, as the people who use it see it                                                                                                                                                                  |
| `docs/local-first-start.md`          | From a laptop with nothing installed to the product running in containers                                                                                                                                                                                                   |
| `docs/cloud-first-deploy.md`         | How a merge reaches production, and the list of what is still missing until it does                                                                                                                                                                                         |
| `.github/workflows/ci.yml`           | The product's caller: the pipeline on every pull request, then publish and, once the product is live, deploy on every merge to `main`                                                                                                                                       |
| `.github/workflows/rerun.yml`        | Runs a pull request's jobs again when none of GitHub's machines picked them up, as toolkit's record 0095 says. toolkit holds the same file                                                                                                                                  |

Its product name is `template`, and each app's name starts with it, such as `template-api` and `template-web`. Every app has one name, in its folder, its package, its compose service, its image and its telemetry.

## Why it exists

It has two jobs.

- **It proves the packages.** The template runs on the packages of the same checkout. The pull request that changes a package is therefore checked against a real app, before the package is published.
- **It starts every new product.** A new product begins as a copy of it, so every product has the same shape from its first day. `zigordev new-product` makes the copy, as the handbook page [New products](../docs/handbook/new-products.md) says.

It stays minimal on purpose, and it is never deployed.

## What it is built with

| Tool                             | What it does here                                                                                                                           |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Node.js 26                       | Runs both apps. The API's TypeScript files run directly, with no build step                                                                 |
| Fastify 5                        | Serves the API's routes                                                                                                                     |
| Next.js 16                       | Builds the web app, and renders its page on the server at each request                                                                      |
| React 19                         | The web app's pages                                                                                                                         |
| next-intl                        | Picks each request's language, and gives each page its texts in English or Spanish                                                          |
| `@zigordev/ui`                   | Every button, field, checkbox and message on the pages, from the design system, in light and in dark                                        |
| React Hook Form                  | Every form, checked by a Zod schema, with each problem shown under its field in the person's language                                       |
| TanStack Query                   | The notes forms' writes from the browser, through `openapi-react-query` on the typed client                                                 |
| Playwright and axe               | Open every page in Chromium and check it for accessibility and for its content security policy, and walk the journey against the containers |
| `@zigordev/rum`                  | Browser monitoring with Grafana Faro, once `RUM_URL` is set                                                                                 |
| `@zigordev/live`                 | Tells the notes pages at once that a note changed, so they fetch it again, and keeps a page whose refresh gets lost                         |
| Expo and React Native            | The mobile app, `apps/template-mobile`, for iOS and Android, with one file per screen through Expo Router                                   |
| `@zigordev/ui-native`            | Every button, field, checkbox and message on the mobile app's screens, from the design system, in light and in dark                         |
| Better Auth's Expo client        | Sign-in on the mobile app. `expo-secure-store` keeps the session, and `expo-network` says when the phone's network is back                  |
| The inlang CLI                   | Checks the texts inside `pnpm check`, through the `texts` rule of `zigordev check`                                                          |
| `@zigordev/config`               | Reads each app's settings from the environment once, and stops the app when one is wrong                                                    |
| `@zigordev/otel`                 | Each app's traces, metrics and log lines, and the answer of its health route                                                                |
| `@zigordev/api`                  | The API's base: the error format, paging, sign-in checks, the OpenAPI pages, the database and the stop                                      |
| PostgreSQL 18                    | The product's database, in a container of its own on a network of its own                                                                   |
| Drizzle                          | The API's queries, and with drizzle-kit the SQL of each migration                                                                           |
| `@zigordev/test`                 | A real PostgreSQL for the API's tests, with one migrated copy per test file, and a real Kafka                                               |
| `@zigordev/events`               | Saves each email request in the API's own database, sends it on to Kafka, and reads what became of it                                       |
| `@zigordev/notifications-events` | The request and outcome events of the notifications service, and the names of their topics                                                  |
| Docker Compose                   | Runs the product as one project of two containers, on the network of the shared services                                                    |
| The Node.js image                | The official image on Alpine Linux, at the same Node.js version as `mise.toml`. Both images are built on                                    |
| Vitest 5                         | Tests the routes and the page, each app once as a real process, and the compose files                                                       |

## Quick start

There are two ways to run it. The first is the product as it runs in production, in containers. The second is the two apps as plain processes, which needs no Docker.

### In containers, behind the shared services

It needs Docker. The shared services come with it: the ingress, the telemetry agent and Grafana are the package `@zigordev/stack`, which [platform](https://github.com/zigordev/platform) publishes and this folder takes from npm. From this folder:

```bash
pnpm local:up
```

The script has two halves. `zigordev-stack up` starts the shared services and waits until each one is healthy. When they already run, it changes nothing. `docker compose up` then builds both images, starts both containers, and returns when both are healthy. The first build takes a few minutes, most of them downloads.

| Address                                  | Answers                                                                                                                                     |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `http://template.localhost`              | The front page, which says what the product does                                                                                            |
| `http://template.localhost/api/v1/hello` | The API, at the same address as the page: `{"message":"Hello from template-api"}`                                                           |
| `http://template.localhost/health`       | The web app's health: `ok` while the API is up, and `degraded` while it is down                                                             |
| `http://grafana.localhost`               | Grafana. The dashboard named App, in the folder zigordev, lists `template-api` and `template-web`                                           |
| `http://mail.localhost`                  | Mailpit, with the emails that sign-in sent, once the notifications service runs too, as [the emails](#the-emails-through-notifications) say |

`pnpm local:down` stops and removes the two containers, and leaves the shared services running, because other products use them. `pnpm local:reset` does the same, removes the product's volumes, and starts it again.

[The laptop platform](../docs/handbook/the-laptop-platform.md) explains the shared services and what an app does to be served. [Telemetry](../docs/handbook/telemetry.md) follows one request through Grafana, as a trace, a log line and a metric.

### While you edit one app: hot reload

With the product up in containers, run the one app you are editing on this Mac itself. From this folder:

```bash
pnpm dev web
pnpm dev api
```

| Command        | What runs                                                   | Its address             | A saved change                               |
| -------------- | ----------------------------------------------------------- | ----------------------- | -------------------------------------------- |
| `pnpm dev web` | `next dev`, the web app's dev server                        | `http://localhost:3001` | Shows on the next look at the page, at once  |
| `pnpm dev api` | The API under `node --watch`, which restarts it on a change | `http://127.0.0.1:3000` | The API answers with it about a second later |

No image is built, and the rest of the product keeps running in its containers, behind the shared services. `pnpm dev` alone says how to name the app.

By default the web app's dev server asks the API in its container, through the ingress at `http://template.localhost`. So `pnpm local:up` has to run first. To see a change of the API on the page, run both: `pnpm dev api` in one terminal, and this in a second:

```bash
API_URL=http://127.0.0.1:3000 pnpm dev web
```

Each app reads its dev settings from its own `.env.development`. The file holds no secret, so it is committed. The app checks those settings with the same schema as in its container, and a variable set in the shell wins over the file. A missing setting stops the app with the same message as in its container. The API's watcher then waits for a change of a file before it tries again.

A dev process differs from its container in a few ways, all on purpose:

| What                | In its container                       | With `pnpm dev`                                                             |
| ------------------- | -------------------------------------- | --------------------------------------------------------------------------- |
| Where it listens    | Port 3000, reached through the ingress | `127.0.0.1` only, so nothing outside this Mac reaches it                    |
| Its version         | `local`                                | `dev`, so Grafana tells the two copies apart                                |
| Its log lines       | Read by the agent, and kept in Grafana | Printed in the terminal, where the agent does not read them                 |
| The API's telemetry | Sent to the agent at `alloy:4318`      | Sent to the agent at `127.0.0.1:4318`, giving up on a send after one second |
| The web's telemetry | Sent to the agent                      | None: `next dev` runs without `@zigordev/otel/register`, see below          |

The web app's dev server also keeps the browser's console out of its own log, with `logging.browserToTerminal: false` in `next.config.ts`. Next.js 16.4.6 writes each browser message into `.next/dev/logs`, and that write made the dev server rebuild and reload the page, which logged again, so every page reloaded forever.

It writes no instructions for AI agents into the app's folder either. `agentRules: false` keeps out Next.js's rules for agents. `experimental.agentUpgrade: false` keeps out the upgrade reminders that Next.js 16.5.1 writes into `AGENTS.md` at each start of `next dev`, and the request to npm for security notices that comes with them. The session rules of every repo come from `@zigordev/dev`, Renovate proposes each new version of Next.js, and the file's markers are comments, which the `comments` rule refuses.

The web app's dev server sends no traces and no metrics. `next dev` compiles a page the first time it is asked for, so its timings say nothing about the app. And the register entry turns every line printed to the console into a JSON line, which would hide the compiler's messages from the person reading the terminal. To see the web app's telemetry, run it in its container.

The API's dev process sends to the agent's port on this Mac, `127.0.0.1:4318`. The shared services publish it from `@zigordev/stack` 1.1.0 on. When the agent cannot be reached there, the dev API writes one error line a minute about it, and carries on. That happens while the shared services are stopped, or when they were last started by a product that holds an older `@zigordev/stack`. The short send timeout keeps a restart at about a second either way.

## The settings

| Variable                                             | Read by          | What it holds                                                                        | When it is not set                              |
| ---------------------------------------------------- | ---------------- | ------------------------------------------------------------------------------------ | ----------------------------------------------- |
| `OTEL_SERVICE_NAME`                                  | Both             | The app's one name                                                                   | The app does not start                          |
| `OTEL_SERVICE_VERSION`                               | Both             | The version that runs, shown in its logs, traces and metrics                         | It is left out                                  |
| `LOG_LEVEL`                                          | Both             | `debug`, `info`, `warn` or `error`                                                   | `info`                                          |
| `PORT`                                               | Both             | The port the app listens on                                                          | 3000                                            |
| `HOST`                                               | The API          | The address it listens on                                                            | `0.0.0.0`, every one                            |
| `DATABASE_URL`                                       | The API, the job | The address of the app's database, as its own role                                   | The app does not start                          |
| `API_KEYS`                                           | The API          | The callers it knows, as JSON: a name, the SHA-256 of the key and the scopes         | Nobody, so every notes request gets 401         |
| `FLAGS_FILE`                                         | The API          | The path of its flags file                                                           | Its own `flags.json`, beside its `package.json` |
| `AUTH_SECRET`, `AUTH_URL`                            | The API          | Sign-in's secret of at least 32 characters, and the origin browsers use              | Sign-in is off: no `/api/auth/*`, only API keys |
| `AUTH_GOOGLE_CLIENT_ID`, `AUTH_GOOGLE_CLIENT_SECRET` | The API          | A Google OAuth client, to offer Google                                               | Sign-in offers email and passkeys only          |
| `KAFKA_BROKERS`, `KAFKA_USERNAME`, `KAFKA_PASSWORD`  | The API          | The broker as `host:port`, and the API's Kafka user and password. All three, or none | Kafka is off, and sign-in cannot be turned on   |
| `DATABASE_ADMIN_URL`                                 | The job          | The superuser's address, to make the app's role and database                         | The job only migrates                           |
| `API_URL`                                            | The web          | Where the web app's server reaches the API                                           | The app does not start                          |
| `APP_URL`                                            | The web          | The address people open the web app at, such as `http://template.localhost`          | The app does not start                          |
| `RUM_URL`                                            | The web          | The path on the product's own address where browser monitoring sends, such as `/rum` | Browser monitoring is off                       |
| `OTEL_EXPORTER_OTLP_ENDPOINT`                        | OpenTelemetry    | Where the telemetry goes. The compose file names the agent                           | `http://localhost:4318`                         |
| `OTEL_RESOURCE_ATTRIBUTES`                           | OpenTelemetry    | The environment the app runs in, as `local` or `production`                          | It is left out                                  |

The compose files set every one of them that a container needs. An app reads nothing but environment variables.

## The notes API

The API's first real feature is notes, kept in the product's PostgreSQL.

| Method and path                 | Operation    | Scope         | Answers                                   |
| ------------------------------- | ------------ | ------------- | ----------------------------------------- |
| `GET /api/v1/notes`             | `listNotes`  | `notes:read`  | 200 with a page of notes                  |
| `GET /api/v1/notes/counts`      | `countNotes` | `notes:read`  | 200 with how many notes are open and done |
| `POST /api/v1/notes`            | `createNote` | `notes:write` | 201 with the note and its `Location`      |
| `GET /api/v1/notes/{noteId}`    | `getNote`    | `notes:read`  | 200 with the note, or 404                 |
| `PATCH /api/v1/notes/{noteId}`  | `updateNote` | `notes:write` | 200 with the changed note, or 404         |
| `DELETE /api/v1/notes/{noteId}` | `deleteNote` | `notes:write` | 204, or 404                               |

A list filters by `status` and by `q`, a text that the title holds in any case, sorts by `createdAt`, `updatedAt` or `title`, newest first unless asked, and pages with `limit` and `cursor`. The counts cover every note the caller reaches, whatever the list's filters, so the notes page can show them in its tiles. Every error is a problem in the platform's format, and the docs page at `/api/v1/docs` shows them all.

Who reaches which note, as [record 0054](../docs/adr/0054-a-signed-in-person-reaches-only-the-notes-they-wrote.md) says:

| Caller                                  | Reaches                                                                 | Needs                                                 |
| --------------------------------------- | ----------------------------------------------------------------------- | ----------------------------------------------------- |
| A person who is signed in               | The notes they wrote. Any other note answers 404, as a missing one does | Their session, and no scope                           |
| A caller with an API key                | Every note, including the people's. A note it makes belongs to nobody   | The scope of the route: `notes:read` or `notes:write` |
| Nobody, or an API key without the scope | Nothing: 401 without credentials, 403 without the scope                 |                                                       |

Each note keeps its writer in `owner_id`, and a person's notes are deleted with their account.

A caller signs in with an API key in `Authorization: Bearer <key>`. The API keeps only the SHA-256 of each key, in `API_KEYS`, so the key itself is never in a setting the API reads. To try the notes on this Mac, make a key and start the API with it:

```bash
KEY=$(openssl rand -hex 16)
DIGEST=$(printf '%s' "$KEY" | shasum -a 256 | cut -d' ' -f1)
API_KEYS="[{\"name\":\"me\",\"sha256\":\"$DIGEST\",\"scopes\":[\"notes:read\",\"notes:write\"]}]" pnpm dev api
```

Then `curl -H "authorization: Bearer $KEY" http://127.0.0.1:3000/api/v1/notes` lists the notes.

### The database

The product's PostgreSQL runs as `template-postgres`, on the network `template`, which only the API and its job join. On the laptop it also answers at `127.0.0.1:5433`, so that `pnpm dev api` reaches it. The API connects as its own role, `template_api`, to its own database, `template_api`.

Before the API starts, the one-shot job `template-api-migrate` runs on the API's own image: it makes the role and the database when they are missing, and applies the migrations in `apps/template-api/drizzle/`. On the laptop the API waits for it. In production the deploy runs it once, before the new version starts, and stops when it fails. The handbook page [Data](../docs/handbook/data.md) explains why.

A change to the tables is a migration, and a change to a route regenerates the OpenAPI file:

```bash
pnpm --dir apps/template-api run db:generate --name add_notes_pinned
pnpm --dir apps/template-api run openapi
```

The first writes the SQL of a schema change into `drizzle/`, which is read and committed as it is. The second writes `openapi.json`, and a test fails while the file and the code differ.

### The client

`packages/template-api-client` is the typed client of the API. Its types are written from `openapi.json`, so a changed endpoint breaks the code that calls it when it compiles, not in production:

```ts
import { createTemplateApiClient } from 'template-api-client';

const api = createTemplateApiClient({ baseUrl: 'http://template-api:3000', key });
const { data, error } = await api.GET('/api/v1/notes', { params: { query: { status: 'open' } } });
```

After a change to `openapi.json`, write the types again with `pnpm --dir packages/template-api-client run generate`. A test fails while they differ from the file. The generator runs on TypeScript 5.9.3, because openapi-typescript does not run on TypeScript 7. [Record 0036](../docs/adr/0036-the-client-generator-runs-on-its-own-typescript-5.md) says why, and when that ends.

## The phones for push

Each product keeps its people's phones, so that it can send them push messages through the notifications service, as [record 0070](../docs/adr/0070-push-uses-expo-notifications-and-a-firebase-project-per-product.md) says. A phone's push token belongs to the person who registered it last, and no answer ever carries it.

| Method and path                     | Operation        | Who                | Answers                                                                                                                     |
| ----------------------------------- | ---------------- | ------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| `POST /api/v1/devices`              | `registerDevice` | A signed-in person | 201 with the device and its `Location`, or 200 for a known token                                                            |
| `POST /api/v1/devices/test-push`    | `sendTestPush`   | A signed-in person | 202 with how many phones the test goes to, 409 `device.none` for a person with no phone, or 429 within a minute of the last |
| `DELETE /api/v1/devices/{deviceId}` | `removeDevice`   | A signed-in person | 204, or 404 for a device that is not theirs                                                                                 |

An API key gets 403 from all three, because it has no phone. Deleting a person deletes their phones. A token has the shape that the notifications service accepts, 1 to 4,096 visible ASCII characters, so a token the service would refuse is refused at registration.

### The test push

`POST /api/v1/devices/test-push` proves the whole path of a push with one request: the API, Kafka, the notifications service, FCM and the phone. A phone app offers it as the button "Send a test notification" on its account screen, as [record 0073](../docs/adr/0073-a-phone-tests-its-push-with-a-button-once-a-minute.md) says.

1. The API saves one `push.requested` event for each of the person's phones, in one transaction, in `events_outbox`, and answers 202. The relay hands them to the notifications service like an email, as [the next section](#the-emails-through-notifications) shows.
2. The push says "Notifications work" in the language that the request's `Accept-Language` names, English or Spanish, and in the product's first language for any other. Its title and body live in `src/features/devices/test-push.ts`, in code like the emails' texts in `@zigordev/email`, because only the web app has an inlang project. The labels `template` and `locale` go with it.
3. A person may ask once a minute. `limitEachCaller` of [`@zigordev/api`](../packages/api/README.md) counts each person, and each route, on its own, and the limit for each address that every route has stays in force. A second press within the minute gets 429 with `Retry-After`.
4. The service answers on the app's outcome topic, where the consumer that reads the emails' outcomes reads the pushes' too. When FCM says that a phone's token is no longer registered, or is no token, as `unregistered` or `invalid_token`, the consumer deletes that phone in the same transaction, so the next push goes only to phones that still listen. Every other failure stays a warning in the log.

| Log event        | Level | Fields                                                     | Written when                                                                                                                 |
| ---------------- | ----- | ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `push.requested` | info  | `requestId`, `deviceId`, `template`                        | The request is saved in the outbox                                                                                           |
| `push.sent`      | info  | `requestId`, `deviceId`, `attempts`                        | The notifications service says FCM took it                                                                                   |
| `push.failed`    | info  | `requestId`, `deviceId`, `attempts`, `reason`, `forgotten` | FCM says the phone is gone, once the phone's deletion is saved. `forgotten` says whether the API still had it and deleted it |
| `push.failed`    | warn  | `requestId`, `deviceId`, `attempts`, `reason`              | The notifications service says it will never send it, for any other reason                                                   |

No line carries a token, a title or a body. Sent means that FCM took the push, not that the phone showed it: the phone may be off, or its notifications turned off.

An iPhone gets no push yet, because the notifications service sends through FCM only, which reaches Android. Its answer for an iPhone is `push.failed` with `not_configured`, a warning, until the service learns APNs, Apple's push service, as [record 0045](../docs/adr/0045-mobile-apps-are-built-with-expo-beside-the-web-app.md) plans. So no iPhone is offered push until then: the flag `push-messages` is on for Android alone, as [the next part](#what-a-version-of-a-phone-app-may-show) says.

On this Mac a push reaches a phone only when the laptop's notifications service has the key of the test project `zigordev-test`, at `~/.config/zigordev/firebase/zigordev-test.service-account.json`. `zigordev-stack up` passes it on when the file exists, and its last line says which. Without it every push fails as `not_configured`, and the API logs a warning.

## What a version of a phone app may show

A phone app is as new as the last update that a person installed. So it asks the API what its version may show, as [record 0118](../docs/adr/0118-a-phone-app-asks-the-api-what-its-version-may-show.md) says.

| Method and path         | Operation     | Who                  | Answers                                                                                              |
| ----------------------- | ------------- | -------------------- | ---------------------------------------------------------------------------------------------------- |
| `GET /api/v1/phone-app` | `getPhoneApp` | Anybody, with no key | 200 for a `platform`, `android` or `ios`, and a `version` such as `1.4.0`, or 400 for anything else. |

The answer has two parts. `supported` says whether the version still works. `features` says yes or no to each part of the app that is not ready everywhere, such as `pushMessages`. The API asks its own [flags](#the-feature-flags) for it, and gives them the platform and the version.

- **To hide something that is not finished,** add a flag to `flags.json`, a name to `features` in `src/features/phone-app/schemas.ts`, and the line that asks the flag in `routes.ts` beside it. The app hides it until the answer says yes.
- **To show it on one platform, or from one version on,** give the flag a `targeting`. `push-messages` is on for `android` alone. This one is on from version 1.5.0: `{ "if": [{ "sem_ver": [{ "var": "version" }, ">=", "1.5.0"] }, "on", "off"] }`. An older app, with only half of it, goes on hiding it.
- **To take a flag away,** answer `true` for its name in `routes.ts`. Installed apps still ask for it, and a name that is gone reads as no. The name goes once `oldestVersions` has passed the last version that asks.
- **To retire old versions,** raise `oldestVersions` in `src/features/phone-app/versions.ts`, for Android, for iOS or for both. Do it only when the newer version is in that store, because everybody below it sees the update screen at once, and can do nothing else.

The counter `template.phone_app.checks` counts the questions by `platform` and by `outcome`, `supported` or `too_old`. After a raise it shows how many people still start an old version.

## Sign-in

People sign in through [`@zigordev/auth`](../packages/auth/README.md), with email and a password, passkeys, optional two-factor and Google, as [record 0050](../docs/adr/0050-sign-in-carries-over-novembers-design.md) says. Better Auth runs in the API, which serves `/api/auth/*`, keeps users and sessions in the API's own database, and answers `GET /api/v1/me` with the person who is signed in. Every other route takes a session or an API key: a person who is signed in reaches the notes they wrote, and an API key needs the notes scopes, as [the notes API](#the-notes-api) says.

- **On this Mac, in containers:** sign-in is on at `http://template.localhost`, as `compose.local.yaml` sets.
- **With the dev servers:** run `pnpm dev api`, and `API_URL=http://127.0.0.1:3000 pnpm dev web` as [hot reload](#while-you-edit-one-app-hot-reload) shows, then open `http://localhost:3001`. The web app forwards `/api/auth/*` to the API on its own origin, and the API has sign-in on for that origin, from `apps/template-api/.env.development`. The API also reads an untracked `.env.local` beside it, which is where the Google client's two values go. Git ignores every `.env*.local` file.
- **In production:** sign-in is off until the API has `AUTH_SECRET` and `AUTH_URL`. A product sets them once its emails can reach the notifications service, as [the emails](#the-emails-through-notifications) say.

Sign-in sends four emails: verify an address, choose a new password, someone tried to sign up with your address, and confirm a deletion. The API builds each with [`@zigordev/email`](../packages/email/README.md), in the language the browser asks for, and the notifications service delivers it, as the next section says. Each wears the product's colours and shows its logo beside its name. The API's `src/product.ts` gives the name, and `AUTH_URL` the address that serves the logo. Three of the four carry a link. When a phone app asks for one of them, it brings a code of six digits in place of the link, and `src/plugins/sign-in.ts` picks the message.

The web app has the pages: `/sign-in` with Google, a passkey or a password, `/sign-up` with Google or a password, `/two-factor` for the authenticator's code or a backup code, `/forgot-password` and `/reset-password` for a forgotten password, and `/account` to add a passkey, turn on two-factor, sign out or delete the account. They use `@zigordev/auth/client`. All but the last share one look, a card under the product's logo, as [the pages and their security](#the-pages-and-their-security) says.

"Forgot your password?" on the sign-in page leads to `/forgot-password`, which asks for the email address. The answer is the same whether or not the address has an account, so the page tells nobody who has one. The email's link works once, for one hour, and opens `/reset-password`, which takes the new password. A link that no longer works opens the same page, which then offers a new one. A new password ends every session, so the person signs in again on each device. Somebody who only ever came in with Google gets a password this way too.

The page a person came for travels with them. A page that needs a person, such as `/account`, sends one who is not signed in to `/sign-in?next=%2Faccount`, and the other pages of the card carry that `next` along, also through the link for a new password. So the page opens after the password, Google, a passkey or the second step, and after the button in the email that confirms the address. That email comes once more to somebody who signs in before confirming, and its button leads to the same page. After a password, Better Auth's client opens the page by itself, because the web app sends it as `callbackURL`.

`localPath` in `src/lib/paths.ts` reads each `next` the way a browser does and keeps only a page of this site, so no link leads to another site after a sign-in. An address that names another site or two pages opens the start page instead, which sends a signed-in person on to the notes. So does one that Better Auth would refuse: with a backslash anywhere, or with an encoded slash or backslash in its path. Without a `next` the account page opens. A product that wants another page there changes `pageAfterSignIn` in the same file.

### Google on this Mac

The owner's client `template on this Mac`, in the Google Cloud project `zigordev`, serves the dev servers of every product: it sends people back to `http://localhost:3001/api/auth/callback/google`, because Google accepts plain http only for `localhost`. So Google works with the dev servers, not at `template.localhost`:

1. Put `AUTH_GOOGLE_CLIENT_ID` and `AUTH_GOOGLE_CLIENT_SECRET` in `apps/template-api/.env.local`.
2. With the product up, run `pnpm dev api`, and `API_URL=http://127.0.0.1:3000 pnpm dev web`.
3. Open `http://localhost:3001/sign-in` and choose to continue with Google.

## The emails through notifications

The API never sends mail itself. It hands each email to the notifications service as a request event over Kafka, and reads what became of it, as [record 0042](../docs/adr/0042-notifications-takes-requests-and-gives-outcomes-over-kafka.md) says. Kafka is reached only through [`@zigordev/events`](../packages/events/README.md), and the events themselves come from [`@zigordev/notifications-events`](https://github.com/zigordev/notifications/blob/main/packages/notifications-events/README.md), which the notifications repo publishes.

```mermaid
flowchart LR
  signUp["A sign-up"] --> outbox["events_outbox in the API's database"]
  outbox --> relay["The relay, every second"]
  relay --> requests["notifications.requests.template-api"]
  requests --> service["The notifications service: Mailpit or SES"]
  service --> outcomes["notifications.outcomes.template-api"]
  outcomes --> consumer["The API's consumer logs email.sent or email.failed"]
```

1. Sign-in calls the API's sender, which saves the email as an `email.requested` event in the table `events_outbox`, in the API's own database. The request holds the address, the subject and both bodies, and the labels `template` and `locale`.
2. The relay of `@zigordev/events` sends the saved events to the topic `notifications.requests.template-api` within a second. While Kafka is down they wait in the table, and sign-up keeps working.
3. The notifications service delivers the email, from `no-reply@zigordev.com`, the first sender of `template-api` in its `producers.json`. On this Mac the email lands in Mailpit.
4. The service answers on `notifications.outcomes.template-api`, and the API's consumer, in the group `template-api.notification-outcomes`, logs the answer. The same consumer reads the outcomes of pushes, as [the test push](#the-test-push) says.

The request's id comes from the key that sign-in gives each email: it is the SHA-256 of the app's name and the key, written as a UUID of version 8. The notifications service accepts an id once, so a retry never sends twice, and the notice that someone tried to sign up with an address goes out at most once in each ten-minute window, as `@zigordev/auth` promises.

| Log event         | Level | Fields                                        | Written when                                           |
| ----------------- | ----- | --------------------------------------------- | ------------------------------------------------------ |
| `email.requested` | info  | `requestId`, `template`                       | The request is saved in the outbox                     |
| `email.sent`      | info  | `requestId`, `attempts`                       | The notifications service says the mail server took it |
| `email.failed`    | warn  | `requestId`, `attempts`, `reason`, `smtpCode` | The notifications service says it will never send it   |

No line carries an address, a subject or a link. `@zigordev/events` adds the numbers of the outbox, the consumer's lag and the dead letters, and `/health` names two parts. `kafka` turns the answer to `degraded`, not `error`, while Kafka is down. `topics` turns it to `error` while Kafka says that a topic the API reads does not exist, a mistake in the setup that a deploy must not ship.

Kafka is optional. The three `KAFKA_` settings come all together or not at all, and sign-in needs them. Without them the API starts no relay and no consumer.

### What the broker and the service need first

| What                                                                                                                                 | Where                                                                                                                                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The two topics of `template-api` with their dead-letter topics, and the rule that lets the notifications service set a request aside | `platform`, in `KAFKA_SETUP`, so on every broker, production's included: the service reads the request topic of every app in its `producers.json`, and one missing topic stops it reading any of them |
| The Kafka user `template-api`, and the rules that let it write its requests and read its outcomes                                    | `platform`, in `KAFKA_SETUP`. On the laptop the password is `local-only-template-api`                                                                                                                 |
| The entry of `template-api` in `apps/notifications-api/producers.json`                                                               | `notifications`. It comes after the topics, which `platform` makes first                                                                                                                              |

In toolkit, the template's Kafka user is in `KAFKA_SETUP_LAPTOP` instead, so on the laptop only, because the template never deploys.

In production the password lives once, at `/template/KAFKA_PASSWORD` in Parameter Store: the API reads it as `KAFKA_PASSWORD`, a name in its `.env.production.example` without the app's name in front, and the shared services read the same parameter to make the Kafka user, as `platform`'s record 0028 says.

### Try it on this Mac

Start the shared services and the product, from this folder:

```bash
pnpm local:up
```

The shared services start the notifications service too, from its published image, after Kafka's topics and users are made. Nothing else has to run.

Sign up at `http://template.localhost/sign-up`, or at `http://localhost:3001/sign-up` with the dev servers of [hot reload](#while-you-edit-one-app-hot-reload). The email arrives in Mailpit at `http://mail.localhost` within a few seconds, from `no-reply@zigordev.com`, with the product's logo and colours, and its button confirms the address, signs the person in and opens the page they came for. The API's `email.requested` and `email.sent`, and the service's `email.accepted` and `email.sent`, carry the same trace.

`pnpm dev api` reaches the broker at `localhost:9094`, the port that the shared services publish for apps outside a container, with the settings in `apps/template-api/.env.development`.

### How the tests check it

`src/features/account/sign-in.db.test.ts` runs every sign-in path against a real PostgreSQL and a real Kafka, which the API tests' global setup starts. It also checks that a signed-in person reaches only the notes they wrote, and that their notes go with their account. The file makes topics of its own with `createTopics` from `@zigordev/events/testing`, and runs a stand-in for the notifications service on them: it reads each request, keeps it, and answers `email.sent`, or `email.failed` for an address at `refused.example.com`. The tests follow the links in the requests' plain text, and check the logs of both answers, the one notice in ten minutes, the second link to somebody who signs in before confirming, and that no log line carries an address or a link.

## The texts in English and Spanish

Every text of the web app exists in English and in Spanish, in `apps/template-web/messages/en.json` and `messages/es.json`, under the same names. [Web apps](../docs/handbook/web-apps.md) explains the whole of it: how a page reads its texts, how a request picks its language, and the check.

- **The language:** the address says it, as [record 0089](../docs/adr/0089-every-web-app-puts-its-language-in-the-address.md) decides. So a page has one address for each: English at `/notes`, Spanish at `/es/notes`. The first of the `locales` in `src/i18n/locales.ts` is the one without a prefix, as [record 0115](../docs/adr/0115-a-product-chooses-its-first-language.md) says. The language selector in the top bar of every page links to the same page in each language. Nothing follows the browser's language, and no cookie keeps it.
- **The texts in a page:** `getTranslations('signIn')` in a server component, `useTranslations('signIn')` in a component that runs in the browser. The names are typed from `en.json`, so `pnpm check` fails on a page that asks for a name with no text.
- **The sign-in pages' problems:** the functions in `src/lib/sign-in.ts` answer with a code, such as `wrong-credentials`, and the page puts it into words in the person's language. Better Auth's own messages are in English, so they never reach the page.
- **The check:** `pnpm exec zigordev check texts` runs `inlang check` on `apps/template-web/project.inlang`, and fails on a text missing or empty in one language, short of a variable, or used by no code. It warns at a line where inlang cannot tell which texts the code uses. So a page writes the name in the call, as in `t('title')`, and hands its translator to no other function.

The emails of sign-in pick their language from the browser's `Accept-Language`, not from the address: the API, which builds them, does not see the page's address.

## The notes pages

A person who is signed in keeps their notes at `/notes`. Each page sends a person who is not signed in to `/sign-in`, and back afterwards.

| Page              | What it does                                                                                                                                                                                     |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/notes`          | Lists the person's notes, newest first, with a search on the titles, a filter on open or done, and "Show more" for the next page. The address holds all of it, as `?status=done&q=milk&cursor=…` |
| `/notes/new`      | A form for a new note: a title and a text                                                                                                                                                        |
| `/notes/{noteId}` | The note in the same form, with the box "Done", and a delete that asks once more. Another person's note answers 404                                                                              |

The pages follow the web rules. A server component reads the API on the server, through the typed client of `packages/template-api-client`, so the list and the note arrive in the page. `notesApi()` in `src/lib/notes-api.ts` gives that client the person's cookie and the address they came from, so the API answers as that person and counts the call for them. A form in the browser writes through TanStack Query and `openapi-react-query`, on the same typed client, then moves on and asks the server for the page again. The API decides whose notes these are, as [the notes API](#the-notes-api) says.

In containers the ingress sends `/api` to the API, so the browser's requests reach it at the page's own address. The dev server and the page check have no ingress, so `src/app/api/v1/[...path]/route.ts` hands those requests on to `API_URL`, as `src/app/api/auth/[...all]/route.ts` does for sign-in.

## Live updates

A notes page that is open hears at once when one of its notes changes, in another tab, on another device or through the API, and shows the change without a reload. [`@zigordev/live`](../packages/live/README.md) carries it, as [record 0044](../docs/adr/0044-live-updates-reach-pages-as-server-sent-events.md) says.

- The API adds `GET /api/v1/live` when sign-in is on, in `apps/template-api/src/plugins/live.ts`. Each person hears only the channel of their own notes, `notes:<their id>`. An API key gets 403, because the stream is for pages.
- The notes repository saves each new note, change and delete in a transaction that also sends a notice, `note.created`, `note.updated` or `note.deleted`, with the note's id. A note that belongs to nobody, made with an API key, sends none.
- The web app's `apps/template-web/src/app/[locale]/(app)/notes/live-notes.client.tsx` keeps the stream open on both notes pages. The list asks the server for the page again on any change, and a note's page on a change to that note.
- Each page takes the time before it reads its data, and hands it to that component as `drawnAt`. So it catches up with a change that came before its stream opened, on a slow phone or after the browser's Back button, as [record 0105](../docs/adr/0105-a-live-page-says-when-it-was-drawn.md) says.
- `apps/template-web/src/instrumentation-client.ts` keeps a page when the network drops while it refreshes itself. The page stays as it is, with what the person has typed, and the refresh goes out again once the app can be reached, as [record 0114](../docs/adr/0114-a-refresh-that-gets-lost-waits-for-the-network.md) says.
- The page check proves it on the built app: the stand-in API changes a note and sends the change, and the list shows the new title. It does so too when the note changes before the page's stream opens, and when somebody goes back to the list after a change. It also drops the network in the middle of a refresh, and looks for what was typed.

## The mobile app

`apps/template-mobile` is an Expo app for iOS and Android: Expo SDK 58, React Native 0.88 and Expo Router, as [record 0045](../docs/adr/0045-mobile-apps-are-built-with-expo-beside-the-web-app.md) says. It is one more client of the API, and it shares the web app's pieces instead of copying them: the typed client of `packages/template-api-client`, with TanStack Query, and the texts of `apps/template-web/messages`, through use-intl, in the phone's language. Their names are typed in `src/messages.ts` too, so `pnpm check` fails on a screen that asks for a name with no text. The code writes each name whole, as in `t('push.title')`, because the `texts` rule looks for it in that form before it calls a text unused. It follows the phone's light or dark setting.

Today it has a start screen, its own sign-up, sign-in and way to a new password, with Google too, the notes screens, and an account that a person can delete, all drawn with the design system's native components. It has screen tests with Maestro, and push: a phone registers for it, and asks for a test notification through the notifications service.

- **The start screen.** `app/index.tsx` greets a person who is not signed in: the product's logo and name over a picture of the app, what the app does in one title and one sentence, and two buttons, to create an account and to sign in. The owner chose this look, as [record 0112](../docs/adr/0112-a-phone-app-starts-with-a-picture-and-signs-people-up-itself.md) says. It is the web app's [front page](#the-front-page), made for a phone. The words come from the same texts, `front`, and `src/picture.native.tsx` draws the picture with the app's own components and made-up notes. So a product that gets its own words and its own picture draws the phone's picture too. The screen asks the API nothing, so it opens without a network. A person who is signed in never sees it, because the app opens on their notes.
- **The components.** The screens draw with [`@zigordev/ui-native`](../packages/ui-native/README.md), on the design tokens, and are laid out as the web app's pages. The start screen is one `StartFrame`, and each sign-in screen a `SignInFrame`, in `src/sign-in-screen.native.tsx`. The header of Expo Router's `Stack` shows the logo and the name over the sign-in screens, through `AppBrand` in `src/brand.native.tsx`. Over the notes stands a `TopBar`, with the same logo and name and the person's `Avatar`, which opens the account. Every other screen opens with a `PageHeader`, its title as a heading, and the `Stack`'s header above it draws only the back button, because `headerTitle` in `app/_layout.tsx` is an empty view. Each screen still gives the `Stack` its `title`: TalkBack says it when the screen opens, the iPhone's navigation bar keeps it as its accessibility name, and the back button is named after the screen behind it. An empty text there would take those names away, and `() => null` would take away Android's back arrow and leave the title drawn on the iPhone. The account's parts are `PageSection`s, Notifications and Leave. The notes are `Card`s, with the day each was written and a `Pill` for Open or Done, under a `SegmentedControl` for the filter, and an `EmptyState` with an icon stands where the list would be when nothing is there, as `statusPillOf` and `emptyListOf` in `src/notes.ts` decide. Buttons in a row sit in `Actions`, from `src/screen.native.tsx`, at their own width, as the web app's do. The fields, the checkbox and the alert come from the same package. `app/_layout.tsx` wraps every screen in its `ThemeProvider`, which follows the phone's light or dark setting, and a screen's own styles read the same tokens through `useTokens()`. When the API cannot be reached, the notes show a danger alert and a button that asks again. While it asks, the alert stays and the button shows a spinner, as `showsFailure` in `src/failure.ts` decides.
- **The navigation bar.** Android draws every app under its navigation bar, as Android 15 requires. A tap there reaches the bar, and on a phone with three buttons it can press Home. So `Screen` in `src/screen.native.tsx` and the notes list end with the height of that bar as extra space, through `spaceBelow` in `src/insets.ts`, and their last button stays above it. iOS adds its own safe area to these lists, through `contentInsetAdjustmentBehavior`. A new screen draws inside `Screen`, or does the same. Maestro counts the strip under the bar as part of the screen, so a flow scrolls to a button near the end with `centerElement: true` before it taps it. A button that ends a list can never reach the middle. Maestro then swipes five more times and takes it where it is. On GitHub's iOS simulator that takes longer than the step's default of 20 seconds, so the step sets `timeout: 60000`.
- **Permissions in the flows.** Every `launchApp` in `maestro/flows` names the permissions the app needs, `notifications: allow`, so Android never asks for them. Without a list, Maestro takes all of them, and on Android it first copies the whole app off the phone, to read which ones the app declares. On some of GitHub's runners that copy drops adb's link to the emulator, and the flow fails with `device offline`. On iOS, Maestro has no setting for notifications, so the list changes nothing there. `src/flows.test.ts` holds every flow to this, so a new flow names the permissions of its launches too.
- **Sign-in.** A person signs in with an email and a password in `app/sign-in.tsx`, or with Google, and `app/two-factor.tsx` asks for the authenticator's code or a backup code when the account has two-factor on. Google stands under the fields, not over them as on the web, so that "Sign in" stays in view over the keyboard. After that the app opens the notes, and over them the screen that asked for sign-in, when one did. So the back button leads to the notes, never to a sign-in screen. `screensAfterSignIn` in `src/routes.ts` decides that, with the web app's `localPath`, and `mainScreen` beside it names the notes. A product with another main screen changes it there. Unlike the web app, this app sends no `callbackURL` when a person signs in, because Better Auth's client would open that page in a browser. The account screen says who is signed in under its title. Its Leave section signs out and goes back to the start screen, or leads to the screen that deletes the account. The fields are checked with the web app's own rules, from `apps/template-web/src/lib/forms.ts`, and a failure is named by the web app's `problemOf`, so both apps say the same thing. Passkeys and turning on two-factor are on the web only, for now.
- **The codes by email.** `app/sign-up.tsx` creates an account, `app/forgot-password.tsx` sets a new password, and `app/delete-account.tsx` deletes the account. Each sends an email with a code of six digits, and the person types it on the same screen, so nobody leaves the app, as [record 0116](../docs/adr/0116-an-email-that-a-phone-app-asks-for-brings-a-code.md) says. The API writes a code because both sign-in clients name the app's scheme in each request. `EmailedCode` in `src/emailed-code.native.tsx` draws the step: the six digits, another email once a minute has passed, the button, and the way back to a wrong address. `src/emailed-code.ts` trades the code for the token of the email's link, and hands that token to Better Auth's own routes. After a new password the app signs in with it. What only the phone says, such as "Type the six-digit code from it here", stands in a group of texts of its own, `phone`, which a product made without this app leaves out.
- **Whose account a code confirms.** Anybody can sign up with somebody else's address. So the app hands in the password just typed together with the code for a new address, and "Send another one" signs in with it, which brings the email only for the right password. A person whose address has an account with another password is told so, and chooses a new one. Before that, sign-up and the forgotten password answer the same for every address, and say that an email is on its way.
- **After ten wrong codes.** The next email then brings a link, which opens the web app in the language of the phone, as `webPath` in `src/locale.ts` decides. So a product for phones alone keeps `/reset-password` on the web, and the two addresses of the API that the other links open.
- **Google.** The app opens Google in the phone's own browser, in a sheet over the app, with `expo-web-browser`, as [record 0110](../docs/adr/0110-a-phone-app-signs-in-with-google-through-the-phones-browser.md) says. The API starts the sign-in, and gives the app a secret. The browser comes back to `template://sign-in` with a code that works once, and the app gets its session for the two together, as `src/google.ts` does. The browser is not signed in by it. Somebody who closes the sheet is back where they were, with no message. When the phone closed the app in the meantime, the secret is gone, so `app/+native-intent.ts` opens the sign-in screen, and the person tries again. An iPhone first asks whether the app may use that address. The question is Apple's, and no app can leave it out. The app uses the web's client at Google and its return address, so a product sets nothing up for it. On this Mac it works with the dev servers of [Google on this Mac](#google-on-this-mac). An Android emulator needs `adb reverse tcp:3001 tcp:3001` for it as well, because Google sends the browser back to the web app's address. Maestro does not press the button, because the pipeline's API has no client at Google. The tests of `@zigordev/auth` run the way through it against a stand-in for Google.
- **A new password on an iPhone.** iOS offers to make up a strong password only in an app that the product's domain confirms, as [Apple says](https://developer.apple.com/documentation/security/about-the-password-autofill-workflow). In an app without one, the field for a new password lost what a person typed into it, on the iOS 26 simulator: a yellow cover lay over it. So `newPasswordType` in `src/auth.ts` asks iOS for that field only when `ios.associatedDomains` in `app.json` lists a domain with `webcredentials:`, and for a plain password field until then.
- **The session.** The client is Better Auth's own, with its Expo plugin, in `src/auth-client.native.ts`, as [record 0065](../docs/adr/0065-the-mobile-app-signs-in-with-better-auths-expo-client.md) says. It keeps the session cookie in `expo-secure-store`, the Keychain on iOS and storage encrypted by the Keystore on Android, so a person stays signed in when the app restarts. The scheme in `app.json` names the product, and is also the prefix of the API's cookies and of the stored keys, as `authNamesOf` in `src/auth.ts` decides. The API trusts that scheme through `appSchemes` in `apps/template-api/src/app.ts`, so the app's signed-in requests pass sign-in's cross-site check. Sign-out forgets the session on the phone first, so it works without the API. It also forgets "Trust this device", because Better Auth's Expo client clears every cookie it keeps, so the next sign-in asks for the code again. The web app keeps that trust after a sign-out. On the phone, the trust still spares the code when a session ends by itself.
- **The first moment.** While the app starts, the phone shows the logo. Better Auth's client also keeps a copy of who is signed in, so the app knows it at once, without the API. `src/opening.native.ts` takes the logo away once the right screen stands behind it, the notes or the start screen, as `isOpening` in `src/routes.ts` decides. Without that, a person who is signed in would see an empty page first. On the Android emulator, the first screen can show for a few hundredths of a second before the logo fades out over it. That comes from the way Android hands the logo over to an app, and waiting longer does not change it.
- **What a version shows.** `PhoneAppCheck` in `src/phone-app.native.tsx` stands around every screen, and asks [`GET /api/v1/phone-app`](#what-a-version-of-a-phone-app-may-show) at each start and whenever the person comes back to the app. A screen reads the answer with `useFeatures()`, and draws a part only when its name is there and true, as the account does with `pushMessages`. A whole screen stands in a `Stack.Protected` in `app/_layout.tsx`, with the feature as its `guard`: then neither a button nor a link opens it. The app keeps the last answer for its version in the secure store, so it starts the same without a network. A new version starts with nothing known, and hides everything until the API answers.
- **A version that is too old.** When the API says that the version no longer works, the app shows one screen in place of all the others: the product's picture, "Update the app", and a button that opens the store. The button needs the app's address there, as `ios.appStoreUrl` and `android.playStoreUrl` in `app.json`. Without them the screen has no button, so add them once the app is in the stores. The screen goes by itself once the API takes the version again. The version is the one in `app.json`, with three numbers, and `src/phone-app.test.ts` fails when the API would refuse it.
- **The network.** When an open app loses its network and gets it back, it asks the API for the session again, as it does when it starts and when the person comes back to it. A session that ended meanwhile then sends the person to sign-in. Better Auth's client does this by itself, and hears about the network through `expo-network`. No file of ours imports that library, but without it every start of the app logs an error, as [record 0100](../docs/adr/0100-the-mobile-app-carries-expo-network-for-better-auths-client.md) says. `src/auth-client.test.ts` fails when the app leaves out a library that the client loads at a start. Two things wait for the person. An Android app that was opened with no network does not notice when one arrives, so it asks for the session only when the person comes back to it, or when the API answers 401. And the notes do not load again by themselves: their screen offers a button that asks again.
- **The notes.** `app/notes/index.tsx` is the app's main screen: the person's notes, newest first, with the web app's search of the titles and its All, Open and Done filter. The tiles that count the open and the done notes are on the web only, for now. "Show more" adds the next page below, through a cursor the API gives, and pulling the list down asks again. `app/notes/new.tsx` writes a note and opens it, and `app/notes/[noteId].tsx` changes its title, text and "Done", or deletes it after the phone's own question. The fields are checked with the web app's `noteFields`, and every text is the web app's. After each change the lists ask the API again, as `refreshNotes` in `src/query-client.ts` decides. Live updates are on the web only, for now.
- **The session in each request.** `withSession` in `src/session.ts` sends the cookie that the sign-in client keeps with every request to the API, and keeps the phone's own cookie store out of it. When the API answers 401, the screen asks Better Auth again, and a session that has ended sends the person to sign-in, as `SignedIn` in `src/signed-in.native.tsx` does. Sign-out forgets the person's notes on the phone, as `forgetPerson` does, so the next person never sees them.
- **The languages.** The app speaks the web app's languages, which `src/locale.ts` takes from the web app's list, and it follows the phone. An Android phone in any other language gets the first of them. An iPhone gets English there, because iOS itself hands the app English when none of its languages fits. An iPhone shows an app in the phone's language only when the app says that it speaks it, so `CFBundleLocalizations`, under `ios.infoPlist` in `app.json`, lists them too. Without that list, an iPhone in Spanish opened the app in English. `src/locale.test.ts` fails while `app.json` differs from the web app's list.
- **Run it on this Mac.** Start the API first, with `pnpm --dir template dev api` beside the containers, as [hot reload](#while-you-edit-one-app-hot-reload) shows, because the app asks `http://localhost:3000`. The API in containers answers only at `http://template.localhost`. Then `pnpm --dir template/apps/template-mobile run ios` builds the app and starts it on the iOS simulator, and `run android` on the Android emulator. `pnpm --dir template dev mobile` starts only Expo's development server, for an app that is already installed.
- **The API's address.** The app asks `EXPO_PUBLIC_API_URL`, which Expo writes into the build, and `http://localhost:3000` without it. On the Android emulator, run `adb reverse tcp:3000 tcp:3000` first, so that `localhost` reaches this Mac. That rule lasts only as long as adb's link to the emulator, so the pipeline builds the Android app with `EXPO_PUBLIC_API_URL=http://10.0.2.2:3000` instead, the address that the emulator keeps for the machine it runs on. An Android release build refuses plain `http://`, as Android does unless an app allows it, so only the debug build from `run android` reaches the API on this Mac, or a release build made with `EXPO_ALLOW_LOCAL_HTTP=1`, which `plugins/allow-local-http.cjs` allows for that build only. Never set it for a build that ships. A production API answers on `https://`.
- **A request gives up after 10 seconds.** `withTimeout` in `src/timeout.ts` wraps the fetch of the API's client and of the sign-in client. A request with no answer after 10 seconds fails with `RequestTimeoutError`, and the screen shows its failure state. It races a timer against the request, because Expo's fetch, which replaces React Native's, can stay stuck on Android after it is told to stop. The app's `QueryClient`, from `createQueryClient` in `src/query-client.ts`, asks again up to three times after a failure, but never after a timeout or after an answer that the API refused, from 400 to 499, as `shouldRetry` decides: the person has waited already, or the answer would not change, and the screen offers to try again.
- **A build that needs no server.** `pnpm exec expo run:ios --configuration Release`, from the app's folder, carries its own JavaScript.
- **CocoaPods** needs a UTF-8 locale, which a terminal has. In a shell without one, set `LANG=en_US.UTF-8`.
- **Push.** On Android, and not yet on an iPhone, "Turn on notifications" on the account screen creates the Android notification channel, asks the person, reads the phone's push token with `expo-notifications`, and registers it with `POST /api/v1/devices`, as `turnOnPush` in `src/push.ts` does. Sign-out first asks the API to forget the phone, with the id the app kept in the secure store. A notification shows while the app is open too. Once notifications are on, "Send a test notification" asks the API for [the test push](#the-test-push), in the phone's language. The answer shows under the button: sent, wait a minute, turn notifications on again, or try again, as `sendTestPush` in `src/push.ts` decides. Maestro does not press it, because the pipeline's builds have no Firebase project.
- **Firebase for Android.** An Android build has push only when `GOOGLE_SERVICES_FILE` names the Firebase project's `google-services.json`, which stays out of git because it holds a Google API key. On this Mac that is the shared test project's file: `GOOGLE_SERVICES_FILE=~/.config/zigordev/firebase/zigordev-test.google-services.json pnpm --dir template/apps/template-mobile run android`. Without it the app says that this build cannot receive notifications. A push reaches an emulator only when its system image has Google Play services.
- **The native projects.** `ios/` and `android/` are written by `expo prebuild` at each build, and never committed.
- **React's version.** React Native runs only the React that Expo names for its SDK, so the app takes React from a catalog of its own, `mobile`, as [record 0059](../docs/adr/0059-the-mobile-app-keeps-the-react-version-of-its-expo-sdk.md) says.
- **Tests.** Vitest tests the logic in `src/`, held to the same floor of 90%. The screens in `app/` hold no logic of their own, and one Maestro journey proves that they are wired together, as the next point says.
- **Screen tests.** Maestro, pinned in the app's own `mise.toml`, runs every flow in `maestro/flows`. The smoke journey signs in, writes a note, restarts the app and finds the session kept, then signs out. It proves the wiring that every product keeps: the session in the phone's secure store, signed-in calls to the API, the database and the navigation. It does not test each screen. A product adds the flows of its own features beside it, and can reuse the steps in `maestro/flows/steps`, as [record 0074](../docs/adr/0074-the-template-tests-its-phone-screens-with-one-smoke-journey.md) says. A flow never counts on a fast phone, because GitHub's Mac can stand still for 15 seconds: after a tap that changes the screen, it waits for something that only the new screen shows. The sign-in step waits up to 60 seconds until its form has gone, and then up to 30 for iOS to offer to save the password, because an offer that comes later covers the app. A simulator that makes no offer costs those 30 seconds. A question of iOS's own, such as "Save Password?", is answered through `steps/answer-ios.yaml`, which a flow runs with the question as `QUESTION` and the answer as `ANSWER`. iOS ignores a press in the first moment after its question shows, and Maestro reports that press as done. So the step waits up to 60 seconds until the question has gone, and presses again only when it is still there, three times at most. `src/flows.test.ts` fails on a flow that answers such a question with a single press. `pnpm --dir template/apps/template-mobile run test:screens` runs `maestro/run.ts`, which first makes one account on a `screens.example` address through the API, confirms it in the database, and deletes the account of the run before. It refuses an API or a database that is not on this Mac. Before it, run `mise install` once in the app's folder, start the database and the API, and install a release build, made with `EXPO_ALLOW_LOCAL_HTTP=1` for Android. With `-- --with-api`, the runner migrates the API's database and starts the API itself, and stops it at the end, so only the database has to run. Give the migration the database's administrator then: `DATABASE_ADMIN_URL=postgresql://postgres:local-only@127.0.0.1:5433/postgres`. Pass `-- --platform ios` or `-- --device <id>` to choose a phone. Maestro's usage data stays off. When the run fails, the runner reads Maestro's record of each flow. When no flow failed on one of Maestro's checks, but a flow stopped during a step, or failed on an error with no screenshot, the phone or Maestro's driver on it stopped answering. Then the runner names those flows, waits 10 seconds, makes the account anew and runs every flow once more, once, as [record 0096](../docs/adr/0096-the-screen-tests-run-once-more-when-the-phone-stops-answering.md) says. The pipeline runs the same on every pull request that changes the app, with `--with-api`, as [The pipeline](../docs/handbook/the-pipeline.md) says.
- **In toolkit, the parts screen.** `app/parts.tsx` shows every component of [`@zigordev/ui-native`](../packages/ui-native/README.md) in its main variants and states, one section each, so that the pipeline can photograph them. It lives in toolkit's template only, as [record 0088](../docs/adr/0088-only-toolkits-template-photographs-the-phone-parts.md) says: a product is made without it. The link `template://parts?mode=light` opens it in light, and `?mode=dark` in dark, through the `mode` of its own `ThemeProvider`. Without a mode it follows the phone. Only a build made with `EXPO_PUBLIC_PARTS_SCREEN=1` opens it, as `partsScreenOn` in `src/parts/gallery.ts` decides. Expo writes that value into the app when it builds it, so a build without it, such as every store build, has the screen switched off for good, and the link goes to the start screen. The pipeline's two Screens jobs set it in their build step alone. It is not a feature flag in `flags.json`, because it is no unfinished work for the people who use the app, and nothing at run time can switch it on. Each component's samples live in a module of their own in `src/parts/`, and `src/parts/all.native.ts` lists them, one line each, in alphabetical order, so two new components rarely touch the same line. The flow `maestro/flows/parts.yaml` opens the screen in light and then in dark. For each section it presses "Next part", which brings that section to the top, waits until the screen holds the id `part-<number>-shown`, and saves a picture cropped to it, named by mode, place and component, such as `parts-light-03-checkbox.png`. Each job keeps the pictures for seven days, as the artifact `parts-ios` or `parts-android`, on every run, as [the README of `@zigordev/ui-native`](../packages/ui-native/README.md#how-to-check-that-it-works) says, with how to fetch them. On this Mac, a build made with `EXPO_PUBLIC_PARTS_SCREEN=1 pnpm --dir template/apps/template-mobile run ios` opens it with `xcrun simctl openurl booted 'template://parts?mode=dark'`, and on Android with `adb shell am start -a android.intent.action.VIEW -d 'template://parts?mode=dark'`.

## The logo

The product shows a logo made from one shape, `logo/mark.svg`, as [Logos](../docs/handbook/logos.md) says.

In toolkit, the shape is a sample, a rounded square with a round hole, drawn only for the template itself. A product never keeps it: it draws its own shape first.

Run the command from this folder after a change to the shape or to the product's colours in `@zigordev/tokens`, and commit what it writes:

```bash
pnpm exec zigordev logo
```

It makes every file of the logo again, for each app, and records them in `logo/made.json`.

- **The web app.** Next.js finds the tab icons, the home-screen icon and the shared-link picture in `src/app`, and names them in the head of every page. The top bar and the foot of the front page show the tab icon before the product's name, and the pages around sign-in show it above their title. A shared link's picture needs a full address, so the web app reads its own address from `APP_URL`, and does not start without it. The proxy leaves every logo file out, so none of them carries a content security policy. The image copies `public/`, which holds `logo/email.png`.
- **The emails.** Each asks the web app for `/logo/email.png` when somebody opens it, and shows it above the message, beside the product's name. A mail app that blocks pictures shows the name alone.
- **The mobile app.** `app.config.cjs` reads `assets/logo/colours.json` and hands the files and the tile colour to Expo: the app's icon, Android's adaptive and themed layers on the tile colour, the notification icon and its colour, and the splash of `expo-splash-screen`, the shape on the tile colour. `expo prebuild` writes them into the native projects at each build. `src/app-config.test.ts` checks that every file it names exists.

## The front page

Somebody who is not signed in sees the front page at `/`: a sentence that says what the product does, two buttons, a picture of the app, three points and a small foot. Somebody who is signed in goes on to the notes. For a visitor the page asks the API nothing, so it shows while the API is down too.

What a product says there stands in one folder, `apps/template-web/src/app/[locale]/(site)`, and in one group of texts, `front`, in each language:

| What                                                         | Where                                                                                                                                                                                                                                                                      |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The label, the title and the description                     | `front.label`, `front.title` and `front.description`. Search engines and shared links show the description too                                                                                                                                                             |
| The two buttons                                              | `front.signUp` and `front.signIn`                                                                                                                                                                                                                                          |
| The three points, each an icon, a few words and one sentence | `page.tsx`, with the texts from `front.writeTitle` to `front.liveText`                                                                                                                                                                                                     |
| The picture of the app                                       | `picture.tsx` draws the page that people come for with the design system's parts, small, and with made-up content from the texts that start with `front.picture`. So it wears the product's colours, follows light and dark, speaks each language, and needs no image file |
| The page that opens for somebody who is signed in            | The address in `redirect`, in `page.tsx`                                                                                                                                                                                                                                   |
| Who made it                                                  | `layout.tsx`, with the text `app.madeBy`                                                                                                                                                                                                                                   |

[Record 0106](../docs/adr/0106-a-product-meets-a-visitor-with-a-front-page-and-one-sign-in-card.md) says why the page looks like this, and how the owner chose it.

## The pages and their security

Every page wears the design system, `@zigordev/ui`, and follows the person's light or dark setting. The language layout, `src/app/[locale]/layout.tsx`, sets the language, the colours and the monitoring. Under it, each kind of page has a shell of its own, in a folder whose name in round brackets shows in no address:

| Folder      | Its pages                                                                       | Its shell                                                                                                                                                                                                                                                                        |
| ----------- | ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `(site)`    | The front page                                                                  | A quiet top bar with the logo, the language selector and "Sign in", and the foot                                                                                                                                                                                                 |
| `(sign-in)` | `/sign-in`, `/sign-up`, `/two-factor`, `/forgot-password` and `/reset-password` | A bar with the language selector alone, and one card in the middle, under the logo, which leads to the front page                                                                                                                                                                |
| `(app)`     | The notes, the account and the 404 page                                         | The top bar with the logo, the language selector and the account menu, and the main places, Notes and Account, in a bar at the bottom of a phone and in a rail beside the content on a wider screen. For a visitor, "Sign in" stands in place of the account menu and the places |

Each shell starts with a skip link and holds one `<main>`. The top bar has no search, as [record 0079](../docs/adr/0079-the-template-has-no-command-palette.md) says. The notes list follows the product look of every zigordev product: tiles with how many notes are open and done, a segmented filter and a card for each note with its state in a pill. A note's page shows breadcrumbs back to the list. The language selector opens the app's languages, each named in its own language, signed in or not. Once signed in, the account menu beside it holds light or dark, the account page and sign out. The forms use React Hook Form with the Zod schemas of `apps/template-web/src/lib/forms.ts`, so a field that fails says why under it, in the person's language. [Web apps](../docs/handbook/web-apps.md) explains each part.

Every page has a title of its own, such as "Your notes — Template", so a person tells two tabs apart, and a screen reader says which page has opened. A page takes it from its heading through `generateMetadata` and `apps/template-web/src/app/[locale]/page-metadata.ts`. A note's page shows the note's own title, which it draws with `PageTitle`, from `page-title.tsx` beside it, because a title in the metadata would read every note of the list from the API before anybody opens one. [The page's title](../docs/handbook/web-apps.md#the-pages-title) says more.

A form keeps a press that comes before the scripts of its page, as [record 0107](../docs/adr/0107-a-form-keeps-a-press-that-comes-before-its-scripts.md) says. Until they arrive, the browser would send the form by itself and write every field into the page's address, a password too. So each form hands its `action` to `useEarlyPress`, in `apps/template-web/src/lib/early-press.client.ts`: React holds the press, and the form sends itself one time when the scripts run, with what its fields held at the last press. A form that only shows once the scripts run carries `method="post"`, and the search of the notes carries `method="get"`, because its words belong in the address. `apps/template-web/src/app/forms.test.ts` fails on a form that does none of these, and the page check presses each form early.

`apps/template-web/src/proxy.ts` gives every page a content security policy with a fresh nonce: only scripts and styles that carry it run, from the page's own address, and nothing may show the page in a frame. So every page is rendered per request. The app has its own 404 page and its own page for a failure, in both languages, because those of Next.js set inline styles. "Try again" on it asks the server for the page once more.

`pnpm test:browser`, from the root, runs the web app's browser tests and then its page check, in Chromium. The browser tests render each form and the account's buttons, click and type as a person would, and cover every module named `*.client.tsx`, which `pnpm check` leaves out of its coverage, against the same floor of 90%. The page check starts the web app from its build with a stand-in for the API, and opens every page: in English and Spanish, in light and in dark. Each page has to carry a title of its own, and no two the same one. It also signs in, from good and odd `next` addresses, and checks which page opens. A visitor's pages have to fit a phone 320 pixels wide in both languages, and a page that failed has to load on a new try. It fails on any finding of axe, on anything the policy blocks and on any error in the browser. The pipeline's Browser job runs both on every pull request. Run `pnpm build` first.

`pnpm --dir template run test:journeys` runs the journey, `apps/template-web/journeys/notes.test.ts`, in Chromium, against the product's own containers behind the ingress at `http://template.localhost`, so start them first with `pnpm local:up`. It makes an account on a `journeys.example` address through the API and confirms it in the database. Then it signs in, writes a note, signs out, and checks that the notes page asks to sign in again. It deletes the account at the end. A sign-in loads the next page anew, and a menu or a button outside a form does nothing until that page's scripts have arrived, so the journey first waits for the page with `page.waitForURL`. It proves the wiring that every product keeps: the ingress, the session cookie, the web app's calls to the API, and the database. It does not test each page, which the page check does. On the way it measures LCP, INP and CLS on each page it loads, prints them, and fails above the thresholds that web.dev calls good: 2.5 seconds, 200 milliseconds and 0.1. A product adds journeys of its own beside it, as [record 0076](../docs/adr/0076-the-template-tests-its-web-app-with-one-journey-and-a-speed-check.md) says. The pipeline's Journeys job runs it on every pull request. Chromium has to be installed once: `pnpm --dir template exec playwright install chromium`.

Browser monitoring starts on every page once `RUM_URL` names a path on the product's own address. The compose files set it to `/rum`, which platform's shared services route to Alloy's Faro receiver on every address, the laptop's from `@zigordev/stack` 1.11.0 on. [`@zigordev/rum`](../packages/rum/README.md) runs Grafana Faro and keeps every query, user and console line in the browser. The app tracks two interactions, `note.created` and `note.deleted`, listed in `apps/template-web/src/lib/interactions.ts`.

A test of the web app never writes out a text: it reads it from the messages with `textsIn` from `apps/template-web/test/texts.ts`, so a translator who changes a text in Fink breaks no test.

## The feature flags

The API keeps its flags in `apps/template-api/flags.json`, and reads them in the app through [`@zigordev/flags`](../packages/flags/README.md). Its image carries the file, so a flag changes through a pull request and takes effect with the deploy. No flag server runs.

There are two flags. `friendly-greeting` is off. `GET /api/v1/hello` answers `Hello from template-api` while it is off, and `Hi there, from template-api` once a pull request sets its `defaultVariant` to `on`. It is the smallest example of a feature that ships switched off. `push-messages` shows push in the phone app, on Android alone, until an iPhone can receive one, as [What a version of a phone app may show](#what-a-version-of-a-phone-app-may-show) says.

Every flag carries a removal date in `metadata.removeBy`. The `flags` rule of `zigordev check` fails `pnpm check` on a flag past its date, so `friendly-greeting` has to go, or its date has to move, by 2027-11-30. It goes with the product's first real flag.

A test sets a flag by pointing `FLAGS_FILE` at a file of its own, as the API's `app.test.ts` does for the friendly greeting.

## How each app starts

Both start the same way: Node.js loads `@zigordev/otel/register` with `--import`, before any code of the app. Telemetry is then in place when the web server is created, so each request gets a span and a duration, in the web app too. The last line of each `Dockerfile` is that same command.

An app that misses a setting stops at once: it writes which settings are wrong to its error output, and ends with code 1 before it takes a request. The API gets this from Node.js, which ends a process on an error that nobody caught. Next.js catches what its start hook throws and carries on, so the web app ends the process itself. Its start hook is `src/instrumentation.ts`, and the part of it that only Node.js can run is `src/lib/start.ts`.

The API's start lives in `src/start.ts` too. `start()` reads the settings, builds the app, listens and writes `service.started`. The server it returns has a `stop()`, which writes `service.stopping`, closes the app, sends the last telemetry and gives the exit code. `stopOnSignals()` calls it on a SIGTERM or a SIGINT. `src/main.ts` is the two lines that join them.

That keeps every line that does something inside the tests' reach. A test that starts `src/main.ts` as a process of its own proves the real start and stop, but coverage cannot see inside that process. The coverage of the apps alone, without these processes, meets the floor of 90%.

## How it runs in containers

`compose.yaml` describes each service once, the way it runs everywhere. The other two files hold only what differs.

| What                 | In `compose.yaml`                                                                                                                                    | Why                                                                                                                                                                  |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The image            | `ghcr.io/zigordev/<app>:${VERSION:-local}`                                                                                                           | One image per app, tagged with the version that runs                                                                                                                 |
| The version          | `VERSION` also becomes `OTEL_SERVICE_VERSION`                                                                                                        | The telemetry names the same version as the image. A laptop build is `local`                                                                                         |
| The user             | `user: "1000:1000"`, the user `node` of the image                                                                                                    | Nothing runs as root                                                                                                                                                 |
| The file system      | `read_only: true`. Each app gets `/tmp` in memory, of 1 MiB, for the drain below, and the web app one more folder of 64 MiB for the cache of Next.js | A process that is broken into can change no file                                                                                                                     |
| The privileges       | `cap_drop: [ALL]` and `no-new-privileges`                                                                                                            | The process holds no special right and can gain none                                                                                                                 |
| The first process    | `init: true`                                                                                                                                         | Signals reach the app, and no dead child process stays behind                                                                                                        |
| The stop             | `stop_grace_period: 30s`                                                                                                                             | The app gets 30 seconds to finish its requests after a SIGTERM                                                                                                       |
| The limits           | 256 MiB and one CPU for the API, 384 MiB and one CPU for the web app                                                                                 | One app can never take the host down                                                                                                                                 |
| The health check     | It fails while `/tmp/drain` exists, and otherwise `wget` asks `http://127.0.0.1:3000/health`, every 2 seconds until it first passes, then every 10   | Compose and the deploy know when the app can take requests, and the ingress stops sending it requests while it drains                                                |
| The drain            | The label `docker-rollout.pre-stop-hook: "touch /tmp/drain && sleep 35"`                                                                             | On a deploy, docker-rollout writes `/tmp/drain` in the old container. Its health check fails within 30 seconds, the ingress takes it out, and only then does it stop |
| The restart          | `restart: unless-stopped`, for both apps and the database. The migrate job keeps `restart: "no"`                                                     | The host restarts itself at night for its updates, and everything comes back                                                                                         |
| Images of others     | The database's image is pinned by its digest: `postgres:18.7-alpine3.24@sha256:…`. The API's tests read it from `compose.yaml`                       | The host runs exactly the image that was checked, and the tests run the same one. Renovate proposes a new digest                                                     |
| The route            | Two labels: `traefik.enable`, and the port the app listens on                                                                                        | The ingress finds the app by its labels. No port is published                                                                                                        |
| The network          | `zigordev`, which the shared services create                                                                                                         | The ingress and the telemetry agent are reached by name on it                                                                                                        |
| The telemetry target | `OTEL_EXPORTER_OTLP_ENDPOINT: http://alloy:4318`                                                                                                     | Every app sends to the agent, and never to Grafana itself                                                                                                            |

`compose.local.yaml` adds how each image is built, the environment name `local`, and the address: the web app answers at `template.localhost`, and the API at the same address under `/api`. `compose.production.yaml` adds the environment name `production` and the address `template.zigordev.com`. The web app's own address, `APP_URL`, is in `compose.yaml` as `https://template.zigordev.com`, because the web app does not start without it and the contract starts the product from `compose.yaml` alone. `compose.local.yaml` replaces it with `http://template.localhost`. The API's own health route is not reachable from outside: `/health` at the product's address is the web app's.

The limits come from a measurement. On 2026-11-23, after 800 requests through the ingress, the API held 65 MiB and the web app 110 MiB. With the 256 MiB of PostgreSQL they add up to 896 MiB, the product's share of the host's memory. Platform's `infra/products.json` holds that number as the product's `memory`, so a new limit changes it there too, as [platform's record 0044](https://github.com/zigordev/platform/blob/main/docs/adr/0044-the-memory-limits-of-everything-on-the-host-fit-its-memory.md) says.

The start time of the health check comes from a slow start. On 2026-12-07, on a host that had just booted, a product's API took 64 seconds to answer, past the 50 seconds or so it had then. So each app gets 120 seconds, as [record 0071](../docs/adr/0071-apps-get-120-seconds-to-start-before-their-health-check-counts.md) says. A failed check does not count until the app has passed one or the 120 seconds are over. An app that starts well is healthy at once, and one that never answers is unhealthy after about 140 seconds.

### How the images are built

Both images are built from the root of the repo, because the apps use its lockfile, its settings and its packages. `compose.local.yaml` names that root as the build context. Each `Dockerfile` has its own ignore file beside it, `Dockerfile.dockerignore`, which keeps `.git`, the docs, the tests and every `node_modules` out of the build.

Each `Dockerfile` has two stages on the same Node.js image.

1. **The build stage** installs pnpm at the version that `package.json` pins, installs from the lockfile, compiles the shared packages, and then runs `pnpm deploy --prod`. That command writes one self-contained folder: the app with its production dependencies only.
2. **The final stage** takes the current Alpine packages, removes npm, copies that folder in, and switches to the user `node`.

The API's `pnpm deploy` has one more option, `--no-optional`. It leaves out the optional packages: those that a library can use and works without. The reason is Better Auth, which sign-in is built on. It can work with Next.js and React, and names both as packages that it uses when they are there. Both apps share one lockfile, and the web app brings Next.js into it, so pnpm ties that Next.js to the API's Better Auth too. Without the option, `pnpm deploy` copies it into the API's image, where nothing loads it. In a product with sign-in, measured on 2026-12-31, the API's image went from 195 MB to 89 MB as stored and sent.

What else the option leaves out, the API does not miss today. The Kafka client counts its checksums in WebAssembly instead of native code, and does not get its own reader for Protobuf, which our events do not use. But a library that brings its native part as an optional package, such as sharp, which resizes pictures, works on the laptop and not in the image. [Record 0109](../docs/adr/0109-the-image-of-an-api-leaves-out-optional-packages.md) says what to do then. The web app's `pnpm deploy` does not have the option, because Next.js brings its compiler as an optional package.

In toolkit, the API's image held no Next.js without the option either, because the packages are linked here and do not come from npm. So the contract test looks for it in the images of every product.

The web app's build stage has one more step. Next.js keeps a few modules outside its bundle, such as the logger, and links to them from `.next/node_modules` by a path relative to where it was built. So the web app is built inside a deployed copy of itself, where those paths are the ones the image has.

Inside that copy the build script runs through Node.js itself, with `node --run build`, and not through pnpm. pnpm installs a folder once more before it runs a script there, and the copy does not carry this repo's settings. In a product, where our own packages come from npm, that second install failed for a day after each of our releases: the copy did not know that `@zigordev/*` is exempt from pnpm's one-day wait. `pnpm deploy` has already installed the copy, under the settings of the repo, so nothing is skipped.

| Image          | Size as stored and sent | Built for |
| -------------- | ----------------------- | --------- |
| `template-api` | 87 MB                   | arm64     |
| `template-web` | 206 MB                  | arm64     |

## How it reaches production

`.github/workflows/ci.yml` runs the pipeline and its gate `check` on a pull request: once for each push and once for each edit of its title, its description or its labels, in two queues, so that neither run stops the other. On a merge to `main` it also runs Publish, which builds both images for arm64, pushes them as `ghcr.io/zigordev/<app>:<commit>` and attests them. Once the product is live, Deploy follows, which verifies them, asks the host to run the commit, and checks `https://template.zigordev.com/health` from outside. [Delivery](../docs/handbook/delivery.md) explains each step, and what a product needs before its first deploy.

In toolkit, this file never runs: GitHub reads workflows at the root of a repo, and the template's folder is not one.

The three workflows are `toolkit`'s, pinned to one commit of it, and Renovate moves all three together.

## The contract test

Every app on the platform keeps twelve promises, and [the platform page](../docs/handbook/the-platform.md) lists them. The first six are checked on the images themselves, and promise 7 on the compose files and on each app that the ingress routes:

```bash
pnpm check:contract
```

It builds both images, starts them once more under the name `template-contract`, on a network of their own, and holds each app to the promises with `zigordev contract`. It first reads `compose.yaml` and `compose.production.yaml` together, as the host does, and checks the rules of the deploy and the backup that [Delivery](../docs/handbook/delivery.md) lists. A product that already runs at `template.localhost` is not touched. It takes about half a minute once the images are built, and it needs Docker running, but not the shared services. Its output looks like this:

```text
the compose files
  kept    7  compose.yaml names the product template, which is its project's name on the host
  kept    7  our images and their OTEL_SERVICE_VERSION follow VERSION: ghcr.io/zigordev/template-api and ghcr.io/zigordev/template-web
  kept    7  every other image is pinned by its digest: postgres
  kept    7  every long-running service restarts unless stopped, and a job never does
  kept    7  template-api and template-web drain before they stop: no fixed name or port, /tmp in memory, and the pre-stop hook of docker-rollout
  kept    7  .env.production.example names 4 secrets, with no value, and the compose files use no other
  kept    7  compose.production.yaml routes template-api and template-web to template.zigordev.com
  kept    7  template-postgres carries the label com.zigordev.backup: postgres, so the backup on the host finds it
template-api
  kept    1  an arm64 image that runs as the user 1000:1000
  kept    2  without its settings it stops at once, with code 1
  kept    3  it listens on the port in PORT, and answers GET /health with 200 and its version local
  kept    4  7 lines, all JSON, with nothing a visitor sent
  kept    5  traces and metrics reached the agent under the name template-api
  kept    6  it stopped 6.7 s after a SIGTERM with code 0, and answered the request it had begun
  kept    7  its health check fails while /tmp/drain exists, and passes again once it is gone
template-web
  kept    1  an arm64 image that runs as the user 1000:1000
  kept    2  without its settings it stops at once, with code 1
  kept    3  it listens on the port in PORT, and answers GET /health with 200 and its version local
  kept    4  6 lines, all JSON, with nothing a visitor sent
  kept    5  traces and metrics reached the agent under the name template-web
  kept    6  it stopped 6.4 s after a SIGTERM with code 143, and answered the request it had begun
  kept    7  its health check fails while /tmp/drain exists, and passes again once it is gone
template-api-migrate, a job
  kept    1  it ended with code 0 before template-api started
  kept    2  4 lines, all JSON
zigordev contract: 2 apps keep promises 1 to 7, the compose files keep promise 7, and 1 job keeps promises 1 and 2
```

The pipeline runs the same script on every pull request, in a job named Contract, on an arm64 machine. [The developer setup](../packages/dev/README.md) says what the command does to see each promise.

## What is left for later

- **What a failed email changes:** the API logs `email.failed`, and nothing more. Telling the person, such as on `/account`, is left to the product.

## Known limits

- The web app's duration metric has no route, and the first span of a request is named by its method only. Next.js names the route on a span of its own, one level down.
- The web app loses its last seconds of telemetry at each stop, and exits with code 143, because Next.js ends the process itself on a SIGTERM.
- More than half of the web image is Next.js. Its compiler alone is 87 MB unpacked, and a running app does not use it.
