# @zigordev/auth

Sign-in for zigordev apps, built on [Better Auth](https://www.better-auth.com).

## What it is

One package that gives an app every way to sign in that [record 0020](../../docs/adr/0020-sign-in-with-email-passkeys-and-google.md) asks for: email with a password, passkeys, optional two-factor and Google, plus sessions and account deletion. [Record 0050](../../docs/adr/0050-sign-in-carries-over-novembers-design.md) holds every setting. Each app keeps its own users, sessions and accounts in its own PostgreSQL database, and apps share no login.

| Entry                    | Holds                                                                                                                       |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| `@zigordev/auth`         | `createAuth`, `authConfigShape`, the email and session types                                                                |
| `@zigordev/auth/drizzle` | the tables Better Auth writes, for the app's Drizzle schema                                                                 |
| `@zigordev/auth/fastify` | `serveAuth`, which serves `/api/auth/*`, and `authenticateWith` for `createApi`                                             |
| `@zigordev/auth/next`    | the route handler for `/api/auth/*`, `getUser()`, `requireUser()`, and `visitorHeaders()` for a page's own calls to the API |
| `@zigordev/auth/client`  | Better Auth's React client on `/api/auth`, with passkeys and two-factor                                                     |
| `@zigordev/auth/testing` | a local Google for tests, an authenticator app and a passkey in memory                                                      |

## Why we have it

Sign-in is easy to get subtly wrong: sessions that outlive a sign-out, a reset link that works twice, an answer that tells a stranger whether an address has an account. One maintained library behind one tested setup gives every app the same safe behaviour from one version. Without it, each app would build and test sign-in again, and each would get different parts of it wrong.

## How it works here

Better Auth runs in the app that owns the users table:

- **A product with an API**, such as `gpool-api` and `gpool-web`: the Fastify API runs it. The web app forwards `/api/auth/*` to the API on its own origin, and its `getUser()` asks the API for the session.
- **A Next.js app with its own database and no API**: Next.js runs it in its route handler and reads sessions in process.

Either way the browser only talks to the app's own origin, so the cookies stay host-only and no CORS is needed.

| Setting                     | Value                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sessions                    | rows in `sessions`, 7 days, renewed for 7 more when used after a day. No cookie cache, so sign-out and revocation apply at once                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Fresh session               | a sensitive action needs a session under a day old                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Cookies                     | host-only, `HttpOnly`, `SameSite=Lax`, `Path=/`, and on https `Secure` with the `__Secure-` prefix, named after the app                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Passwords                   | 15 to 128 characters, with no composition rules, hashed with scrypt                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Email verification          | needed before a password sign-in. The link lasts an hour and signs the user in                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Password reset              | the link lasts an hour and is stored hashed, and a reset ends every session                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Existing email              | a sign-up with an address that has an account gets the same answer as a new one, and the owner of the address gets an email                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Account linking             | Google joins a password account only when that account's email is verified, and a password reset adds a password to a Google account                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| OAuth tokens                | encrypted at rest                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Rate limits                 | per client address and route, in `rate_limits`: 3 per 10 seconds on sign-in, sign-up and a code from an email, 3 per minute on reset and verification emails, 100 per 10 seconds elsewhere. Reading the session is never limited                                                                                                                                                                                                                                                                                                                                      |
| Cross-site checks           | a request that carries cookies has to come from `AUTH_URL`, and every callback address has to stay on it                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Phone apps                  | with `appSchemes`, such as `['template']`, the app's address scheme counts as a trusted origin, `template://`. A phone sends no `Origin` of its own, so a small plugin of this package takes it from the `expo-origin` header that Better Auth's Expo client sends, and a signed-in request from the app passes the cross-site check. Better Auth's own Expo plugin is not used on the server, because its optional Expo peers would bring React Native into the API. Without `appSchemes` such a request is refused. A scheme is lower case and starts with a letter |
| Google in a phone app       | with `google` among the methods and `appSchemes`, the app signs in with Google through the phone's browser, as [Google in a phone app](#google-in-a-phone-app) says. That browser gets no session. The app gets a code that works once, for 2 minutes, and only with the secret of the app that started                                                                                                                                                                                                                                                               |
| Codes in a phone app        | with `appSchemes`, an email that the app asks for brings a code of six digits beside its link, as [Codes by email in a phone app](#codes-by-email-in-a-phone-app) says. A code lives an hour and works once, and 10 wrong ones in 24 hours end it                                                                                                                                                                                                                                                                                                                     |
| Passkeys                    | with `passkey` among the methods, a user signed in within the last day adds and names passkeys that need a fingerprint, face or PIN, bound to the app's domain, and then signs in with one. Accounts still start with Google or email                                                                                                                                                                                                                                                                                                                                 |
| Two-factor                  | each password user can turn on codes from an authenticator app, with 10 one-time backup codes. A trusted device skips the code for 30 days, and 10 wrong codes lock the account for 15 minutes. Google and passkey sign-ins are not asked for a code. Secrets and backup codes are stored encrypted                                                                                                                                                                                                                                                                   |
| Account deletion            | a signed-in user asks, gets a one-hour link by email, and opening it while signed in deletes the account at once and for good, with its sessions, linked accounts, passkeys and two-factor data                                                                                                                                                                                                                                                                                                                                                                       |
| Better Auth's own telemetry | off                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |

The client address is the visitor's own. It comes from `CF-Connecting-IP`, which Cloudflare sets in production, and from `X-Forwarded-For` where that header is missing, as on the laptop. In production `X-Forwarded-For` alone would not do: the platform's Traefik writes the tunnel's address there, the same for every visitor. The row of a session keeps the address it was made from, in `ip_address`.

Some calls reach the API through the web app's server. Each of them names the visitor it is for, so that [`@zigordev/api`](../api/README.md) counts it under their address too:

| Call                                                             | Headers that travel                                                                                   |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `/api/auth/*`, through the forwarding handler                    | All of the browser's, except those that belong to one connection, such as `Host` and `Content-Length` |
| The session, for `getSession()`, `getUser()` and `requireUser()` | `Cookie`, `CF-Connecting-IP`, `X-Forwarded-For` and `User-Agent`                                      |
| A page's own calls, with `visitorHeaders()`                      | `Cookie`, `CF-Connecting-IP` and `X-Forwarded-For`                                                    |

### Emails

The package never renders or delivers mail. It calls the app's `sendEmail` with one of four messages, in the background, so an answer neither waits for delivery nor tells whether an address has an account:

| `kind`           | Sent when                                                    | Carries                                                  |
| ---------------- | ------------------------------------------------------------ | -------------------------------------------------------- |
| `verify-email`   | someone signs up, or signs in before verifying               | `url`, the verification link, and `code` for a phone app |
| `reset-password` | someone asks for a reset                                     | `url`, the reset link, and `code` for a phone app        |
| `account-exists` | someone signs up with an address that already has an account | no link                                                  |
| `delete-account` | a signed-in user asks to delete their account                | `url`, the confirmation link, and `code` for a phone app |

When a message has a `code`, a phone app asked for it, and the email shows the code in place of the link. When it has a `url` and no `code`, the email shows the link: a page of the web asked for it, or the address had too many wrong codes that day.

Every message has `to`, `name`, `idempotencyKey` and the `request`, whose headers give the language. The key comes from the link's token, or from the user and a 10-minute window for `account-exists`, so a retry never sends twice. The app renders the message with [`@zigordev/email`](../email/README.md) and sends it to the notifications service as a request event, as [record 0042](../../docs/adr/0042-notifications-takes-requests-and-gives-outcomes-over-kafka.md) says. A sender that throws is logged as `auth.email_failed` and counted, and closing the app waits for emails still being sent.

### Broken requests

PostgreSQL stores no zero byte, the character U+0000, in a text, and takes nothing but a UUID for an id. An HTTP header holds no letter beyond U+00FF, such as `日`. No page or app sends such a value, but a request made by hand can. That is no failure of the service, so it does not end in a 500:

- A zero byte gets a 400 with `VALIDATION_ERROR`, and the message names the field: `[body.token] holds a zero byte (U+0000), which no text may hold`.
- An `id` that is no UUID gets the answer of an unknown passkey, a 404 with `PASSKEY_NOT_FOUND`.
- On `/update-user`, a `name` or an `image` that is no text gets the 400 that a sign-up gives it: `[body.name] Invalid input: expected string, received null`. An `image` may be `null`, which takes the picture away.
- On `/two-factor/enable`, half a character in the `issuer`, such as half an emoji, gets a 400 as well. The issuer is the name that a person reads in the authenticator app.
- Letters beyond ASCII in an address to go back to, such as a `callbackURL`, are written as a browser writes them. So `/ñandú` becomes `/%C3%B1and%C3%BA`, in the `Location` of the answer and in its `url`.

`src/request-faults.ts` does the first four where Better Auth's queries go to the database. So it works in Fastify and in Next.js alike, and whatever a route checks first still answers first: a stranger gets a 401, with a broken value or without. It looks for a zero byte and a wrong id only once PostgreSQL has refused a value, so it covers every route without a list of them. For the name, the image and the issuer it holds the rules that Better Auth lacks, and applies them just before the value is stored. It leaves three things alone:

- A password may hold a zero byte. It is hashed before it is stored, so PostgreSQL never sees it, and nobody is locked out.
- When PostgreSQL refuses a value that the request does not hold, the service itself is at fault. The answer stays a 500, with its `auth.library_error` line, so that the alerts see it.
- A sign-up with a zero byte in the name or the image gets Better Auth's own answer to an account that it could not create, a 422 with `FAILED_TO_CREATE_USER`.

`src/return-addresses.ts` does the last one, before a route reads the address. The written address leads to the same place, and an address of another site is still refused. Better Auth also refuses a control character, such as a line break, except in a full address of the app's own site. That address is written as a browser writes it, too.

`src/every-route.db.test.ts` asks Better Auth for its routes and sends each of these broken values in every text that they declare, so it also covers a route that an update adds.

### What it reports

| Event                                        | Level       | When                                                                                                                          |
| -------------------------------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `auth.signed_up`                             | info        | an account is created, with `method` and `userId`                                                                             |
| `auth.signed_in`                             | info        | a user signs in, after any second factor, with `method` and `userId`                                                          |
| `auth.sign_in_failed`                        | warn        | a sign-in or its second factor is refused, with `method` and `reason`                                                         |
| `auth.signed_out`                            | info        | a user signs out                                                                                                              |
| `auth.email_verified`                        | info        | a user confirms their email                                                                                                   |
| `auth.password_reset`                        | info        | a user sets a new password from a link or a code                                                                              |
| `auth.account_linked`                        | info        | a second method joins an account                                                                                              |
| `auth.passkey_added`, `auth.passkey_removed` | info        | a user adds or removes a passkey                                                                                              |
| `auth.two_factor_enabled`                    | info        | a user finishes turning on two-factor                                                                                         |
| `auth.two_factor_disabled`                   | info        | a user turns two-factor off                                                                                                   |
| `auth.account_deleted`                       | info        | a user confirmed, and the account is gone                                                                                     |
| `auth.account_deletion_failed`               | error       | `deleteUserData` threw, so the account stays                                                                                  |
| `auth.email_failed`                          | error       | `sendEmail` threw, with `kind`                                                                                                |
| `auth.emailed_code_refused`                  | warn        | a code from an email is refused, with `kind` and `reason`: `invalid_code`, `invalid_email_or_password` or `too_many_attempts` |
| `auth.rate_limited`                          | warn        | a request got 429, with its route                                                                                             |
| `auth.api_unreachable`                       | error       | the web app could not reach the API                                                                                           |
| `auth.google_stand_in_enabled`               | warn        | at start, when Google points at a stand-in                                                                                    |
| `auth.library_error`, `auth.library_warning` | error, warn | Better Auth's own messages, with addresses masked and a failed query's values redacted                                        |

Events carry the user's id, a random UUID, and never an email, a name, an IP address or a user agent. The counters `auth.user.sign_ins` (`method`, `outcome`), `auth.user.sign_ups` (`method`) and `auth.email.sends` (`kind`, `outcome`) start at zero for every method the app turns on. So do `auth.user.deletions` when deletion is on, and `auth.emailed_code.checks` (`kind`, `outcome`) with a phone app.

A route that fails, as when a table is away, answers an empty 500 and leaves one `auth.library_error` line, with the error's name, message and stack. Nothing else reaches the output. Better Auth on its own would print the error a second time, with the failed query's values in it: an email address, a password's hash, a session's token. So `src/route-failures.ts` has the library throw the error (`onAPIError.throw`), logs it and gives the answer that the library would have given. Two kinds of failure do not pass through it:

- When Better Auth answers a failure by itself, such as `FAILED_TO_GET_SESSION`, its own code has logged it, through the same logger. Its `GET /list-sessions` hands the logger the error in place of a text, and that line has the error's name, message and stack as well.
- A failure before the route, such as the database's while it counts the requests for the rate limit, goes on to the app. Fastify logs it as `request.failed` and answers it in its own form.

Better Auth also records the error on its spans, and an app that reads the session inside Next.js has Next.js print it. [`@zigordev/otel`](../otel/README.md#the-rules-it-keeps) takes the values out of both, in every service that starts with `--import @zigordev/otel/register`, as the template's containers do.

`src/every-route.db.test.ts` takes each table away in turn and calls every route. It fails when a failure has no line, when a line holds a value of the request, or when anything is printed beside the lines. `src/route-failures.e2e.db.test.ts` starts a service the way a container does, and looks for the same in its two outputs and in its traces.

Better Auth repeats parts of a request in its messages and errors, such as a callback address that it refuses, and a stranger can send one as long as a request may be, 1 MiB. So two things hold for every text that `src/library-logger.ts` logs:

- Masking takes a few milliseconds, even for 1 MiB, so one long address does not hold up everybody else's requests.
- A text longer than 8,192 characters is cut. It keeps its first and its last 4,096, with the number of the others between them, as in `[31858 characters cut]`. That is more than the library's own texts need, and an error keeps the calls that led to it, because they stand at the end. Email addresses are masked before the cut, so that no piece of one is left.

`src/every-route.db.test.ts` also sends a long text in every field that Better Auth's routes declare. It fails when a route works on one for more than half a second, or writes it into the log whole.

## How to use it

Add the package and its peers:

```bash
pnpm add @zigordev/auth @zigordev/otel @opentelemetry/api drizzle-orm pg zod
```

`drizzle-orm`, `zod`, `@zigordev/otel` and `@opentelemetry/api` are peers, so the app keeps one copy of each. `@zigordev/api`, `fastify`, `next` and `react` are optional peers, needed only by the entry that uses them.

Add the settings to the app's config schema, from [`@zigordev/config`](../config/README.md):

```ts
import { type AuthMethod, authConfigShape } from '@zigordev/auth';

export const authMethods: readonly AuthMethod[] = ['email', 'google', 'passkey'];

const schema = z.object({
  ...service,
  DATABASE_URL: z.url(),
  ...authConfigShape(authMethods),
});
```

| Variable                    | Holds                                                                                                   |
| --------------------------- | ------------------------------------------------------------------------------------------------------- |
| `AUTH_SECRET`               | at least 32 random characters, which sign cookies and tokens and encrypt OAuth tokens                   |
| `AUTH_URL`                  | the origin browsers use, such as `https://gpool.zigordev.com`, or `http://localhost:3001` on the laptop |
| `AUTH_GOOGLE_CLIENT_ID`     | the Google OAuth client's id, needed when `google` is a method                                          |
| `AUTH_GOOGLE_CLIENT_SECRET` | its secret, needed when `google` is a method                                                            |
| `AUTH_GOOGLE_STAND_IN_URL`  | the origin of a Google stand-in, only in tests                                                          |

`openssl rand -base64 48` makes a secret. In production `AUTH_SECRET` and the two Google values are secrets in AWS Parameter Store, which the owner stores, as every secret. On the laptop they live in an untracked env file of the app, never in git.

Re-export the tables from the app's schema file, so that drizzle-kit writes them into the app's own migrations, as the [`add-migration` skill](../../.claude/skills/add-migration/SKILL.md) does for any table:

```ts
export * from '@zigordev/auth/drizzle';
```

They follow the data rules: `users`, `sessions`, `accounts`, `passkeys`, `two_factors`, `verifications` and `rate_limits`, `uuid` keys that default to `uuidv7()`, `timestamptz` columns with `created_at` and `updated_at` on every table, and the user's sessions, accounts, passkeys and two-factor data deleted with the user. The app's own data about a user lives in its own tables, keyed by `user_id`. When a release of this package changes a table, the app generates a new migration.

The worked example is an API that signs people in and answers who they are:

```ts
import { createAuth } from '@zigordev/auth';
import { authenticateWith, serveAuth, userOf } from '@zigordev/auth/fastify';
import { createApi } from '@zigordev/api';

const auth = createAuth({
  appName: 'gpool',
  displayName: 'GPool',
  config,
  methods: authMethods,
  db,
  logger,
  sendEmail,
  deleteUserData: (userId) => pools.removeEverythingOf(userId),
  appSchemes: ['gpool'],
});

const app = await createApi({
  service: 'gpool-api',
  logger,
  docs,
  authenticate: authenticateWith(auth),
});
await serveAuth(app, auth);

app.get('/api/v1/me', async (request) => {
  const user = userOf(request);
  return { id: user.id, name: user.name };
});
```

- `appName` names the cookies: `__Secure-gpool.session_token` on https, `gpool.session_token` on http.
- `displayName` is the name a device shows when it saves a passkey, and the issuer an authenticator app shows.
- `deleteUserData` removes what the app keeps about a user before the account goes. If it throws, the account stays. `accountDeletion: false` turns deletion off, and `twoFactor: false` turns two-factor off.
- `serveAuth` serves Better Auth's endpoints under `/api/auth/*` as public routes, hidden from the API's documentation. They keep Better Auth's paths and its `{ code, message }` errors, because Better Auth's client depends on them.
- `authenticateWith(auth)` makes every other route need a session, as `createApi` does for any sign-in. It puts the user on the request, renews the session cookie when it is due, and answers the standard 401 problem when nobody is signed in. `userOf(request)` returns the user.
- Register the app's routes after `serveAuth`, as the example does. A plugin that Fastify loaded before it, such as the documentation pages of `createApi`, has no `user`, `authSession` or `authCookies` on its requests. Its answers still go out, without a cookie.

The web app makes `lib/auth.ts`, lazily, so that a build never needs the settings:

```ts
import { createNextAuth, type NextAuth } from '@zigordev/auth/next';

let nextAuth: NextAuth | undefined;

export function getNextAuth(): NextAuth {
  nextAuth ??= createNextAuth({ apiUrl: config.API_URL, signInPath: '/sign-in', logger });
  return nextAuth;
}
```

- `app/api/auth/[...all]/route.ts` exports `GET` and `POST` from `getNextAuth().handlers`. With an API it forwards each request, body, cookies and redirects included, and answers 502 while the API is down. When the browser goes away, it stops the call to the API, so a stream such as live updates ends with its page. Pass `{ auth }` in place of `{ apiUrl }` when Next.js runs Better Auth itself.
- `getUser()` and `getSession()` read the session once per request in server components, and never renew it.
- `requireUser('/account')` returns the user, or sends the browser to `/sign-in?next=%2Faccount`. The sign-in page accepts only local paths in `next`.
- `visitorHeaders(await headers())` gives what a page passes on when its server asks the API for data: the visitor's cookie, so that the API answers as it would answer them, and their address, so that the call counts for them. The template's `notesApi()` in `lib/notes-api.ts` hands them to the typed client.

In the browser, `createAuthClient()` from `@zigordev/auth/client` signs in with `signIn.email`, `signIn.social({ provider: 'google' })` and `signIn.passkey({ autoFill: true })`. Its `useSession()` renews the session while the user is active. `passkey.addPasskey({ name })` adds a passkey from the account page, `twoFactor.enable({ password })` gives the authenticator address for a QR code and the 10 backup codes, `twoFactor.verifyTotp({ code, trustDevice })` checks a code, and `deleteUser()` sends the deletion link.

A forgotten password takes two pages. The first calls `requestPasswordReset({ email, redirectTo })`, where `redirectTo` is the address of the second, and says the same for every email. The email's link opens the second page with `token` in its address, or with `error=INVALID_TOKEN` when it was used already or its hour is over. There, `resetPassword({ newPassword, token })` sets the password. The template's `/forgot-password` and `/reset-password` do both.

### Google

A product with real users gets its own Google Cloud project, because Google shows the project's name on its screen. On this Mac the template signs in with the `zigordev` project's client `template on this Mac`, whose return addresses are `http://localhost:3001/api/auth/callback/google` and `http://127.0.0.1:3001/api/auth/callback/google`: Google accepts plain http only for `localhost`. A product that goes live adds `https://<product>.zigordev.com/api/auth/callback/google` to its client.

### Google in a phone app

Google does not open its sign-in inside an app, so a phone app opens it in the phone's browser, and then has to get the session out of there. [Record 0110](../../docs/adr/0110-a-phone-app-signs-in-with-google-through-the-phones-browser.md) says why it goes this way. With `google` and `appSchemes`, the API has what the app needs:

| Step | Who     | What                                                                                                                                                                                                                |
| ---- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | App     | `POST /api/auth/app-sign-in/start` with `provider`, which is `google`, and `callbackURL`, an address of the app such as `template://sign-in`. The answer holds a `url` and a `secret`                               |
| 2    | Browser | Opens the `url`, goes on to Google, and comes back to `/api/auth/callback/google`, as on the web                                                                                                                    |
| 3    | Browser | The API sends it to `template://sign-in?code=…`, which opens the app. When the sign-in did not work, the address has `error` in place of `code`, such as `access_denied` when the person said no at Google          |
| 4    | App     | `POST /api/auth/app-sign-in/finish` with `provider`, `code` and `secret`. The answer sets the session cookie, and the sign-in counts from then on. It is 401 with `INVALID_GRANT` when the code is not good anymore |

- **Another app gets nothing.** Several apps on a phone can register the same scheme, and then the code can reach the wrong one. Without the secret it is worth nothing, and one wrong try uses it up.
- **The browser keeps what it had.** It gets no cookie, so a person who is signed in to the web app there stays signed in as they were.
- **Nothing to set up at Google.** Google sees the API's own address, with the client of the web app.
- **Only the app may start and finish.** Both answer 403 to a page of the web, whose browser always names the page's own origin.
- The phone's browser has to reach `AUTH_URL`, because the whole way through Google runs there.

### Codes by email in a phone app

A link in an email opens a web page, so a person who started in the phone app would have to leave it. [Record 0116](../../docs/adr/0116-an-email-that-a-phone-app-asks-for-brings-a-code.md) says why the app gets a code in place of the link. With `appSchemes`, the API has what the app needs, for a new account, a forgotten password and the deletion of an account:

| Step | Who    | What                                                                                                                                                                           |
| ---- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1    | App    | Asks for the email as a web page does: `signUp.email()`, `requestPasswordReset()` with the web page for a new password in `redirectTo`, or `deleteUser()`                      |
| 2    | API    | Calls `sendEmail` with `code` beside `url`                                                                                                                                     |
| 3    | Person | Reads the code in the email and types it into the app                                                                                                                          |
| 4    | App    | `POST /api/auth/emailed-code/redeem` with `kind`, `email` and `code`, and for `verify-email` the `password` too. The answer holds the `token` that the link would have carried |
| 5    | App    | Goes on as the web does with a link: `verifyEmail({ query: { token } })`, which signs the person in, `resetPassword({ newPassword, token })`, or `deleteUser({ token })`       |

- **The same code for an hour.** A code works once, and for an hour. When the person asks again within an hour of the first email, the new one brings the same code, and its hour starts again. So whichever email they open is right. After that a new email brings a new code, and no code is good for more than two hours.
- **A new address needs the password too.** Anybody can sign up with somebody else's address, and the only code in that person's mailbox is then the stranger's. So a code for `verify-email` counts only with the password of the account, which the app still has from the step before. With another password the answer is 401 with `INVALID_EMAIL_OR_PASSWORD`, and nothing is confirmed. The person chooses a new password, which makes the account theirs, and goes on.
- **Guessing ends after ten.** Ten wrong codes in 24 hours, for one address and one `kind`, end every code for it, whoever typed them. The answer is then 429 with `TOO_MANY_ATTEMPTS`, for the right code too. A right code in between changes nothing in the count, and a right code with a wrong password counts as a wrong one.
- **The link is the way out.** After ten wrong codes the next email has no `code`, and its link works, so nobody can lock a person out by guessing wrong on purpose. A product for phones alone keeps the web pages behind the links for this. The link for a new password opens the page in `redirectTo`, and leads nowhere without it. The link that deletes an account works in a browser that is signed in to that account.
- **Nobody learns who has an account.** An address without one gets the same answers, also after ten wrong codes.
- **A deletion stays with its person.** For `delete-account` the app has to be signed in to that address. Anybody else gets a 401, and their tries do not count.
- **Only the app may hand a code in.** A page of the web gets a 403.
- **Nothing readable is stored.** The rows are in `verifications`, under a name made from the address with `AUTH_SECRET`. The code and the token in them are encrypted.

## How to check that it works

`pnpm exec vitest run --project auth --project auth:db` in `toolkit` runs this package's tests. The second project needs Docker, and runs every sign-in path against a real PostgreSQL: sign-up and verification, sessions and their renewal, Google through a stand-in, on the web and from a phone app, passkeys, two-factor, password reset, deletion, the codes by email and the rate limits.

In tests, `startGoogleStandIn()` from `@zigordev/auth/testing` starts a local Google that checks the client, the return address and PKCE, and signs an ID token as Google does. Run the app with `AUTH_GOOGLE_CLIENT_ID`, `AUTH_GOOGLE_CLIENT_SECRET` and `AUTH_GOOGLE_STAND_IN_URL` from it, and Better Auth's real Google provider sends the browser to the stand-in. `totpCode(totpURI)` gives the current code of an authenticator app, and `createSoftwarePasskey()` is a passkey in memory, with a real key that Better Auth verifies.

| What you see                                                          | What it means, and what to do                                                                                                                   |
| --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Every route answers 401, also right after a sign-in                   | The browser does not send the cookie back. Check that `AUTH_URL` is the origin in the browser's address bar, with the same host and port        |
| 403 with `INVALID_ORIGIN` on a sign-in                                | The request came from an origin other than `AUTH_URL`. Open the app at `AUTH_URL`                                                               |
| Google says `redirect_uri_mismatch`                                   | The client lacks this return address. Add `<AUTH_URL>/api/auth/callback/google` to the client in Google's console                               |
| After "Continue with Google" the phone's browser cannot open the page | The phone does not reach `AUTH_URL`. On the laptop that address is this Mac's own, which an Android emulator reaches only through `adb reverse` |
| 401 with `INVALID_GRANT` on `app-sign-in/finish`                      | The code was used before, is over 2 minutes old, or came with another secret than the one of its start. The person starts again                 |
| 400 with `INVALID_CODE` on `emailed-code/redeem`                      | The code is wrong, was used before, came over an hour ago, or belongs to another address or `kind`. The person asks for a new email             |
| 401 with `INVALID_EMAIL_OR_PASSWORD` on `emailed-code/redeem`         | The code is right, and the account has another password: somebody signed up with this address before. The person chooses a new password         |
| 429 with `TOO_MANY_ATTEMPTS` on `emailed-code/redeem`                 | Ten wrong codes for that address and `kind` in 24 hours. The next email brings the link alone, and the link works                               |
| No verification email arrives, and the log has `auth.email_failed`    | The app's `sendEmail` threw. Its error is in the same log line                                                                                  |
| 429 on a sign-in                                                      | The rate limit for that address and route. It clears after its window                                                                           |
| A sign-in fails with a server error that names a table or a column    | The app's migrations lag behind this package. Generate a migration from the re-exported tables and run it                                       |
