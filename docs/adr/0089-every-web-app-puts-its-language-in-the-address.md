# 0089. Every web app puts its language in the address

- Status: accepted
- Date: 2026-12-21
- Supersedes: none

## Context

Until 2026-12-21 a page of the template had one address in every language. The language selector kept the person's choice in the cookie `template.locale`, through a server action. Without the cookie, the browser's `Accept-Language` chose, and then English. [Web apps](../handbook/web-apps.md) described this, and no record chose it.

The CV, planned from 2026-12-12, has to be found in English and in Spanish, and later in Basque. A search engine reads each address in one language, so with one address it indexes one language only. A shared link opens in the reader's language, not in the one the sender read.

While planning the CV, by 2026-12-13, the owner chose A for its question 8: the language in the address, in toolkit's template, so that every product gets it.

## Decision

- English, the default language, has no prefix: `/notes`. Every other language starts with its code: `/es/notes`.
- `/en/notes` redirects to `/notes`, so each page has one English address.
- Nothing redirects by the browser's language, and no cookie keeps the language. The address alone decides the page's texts and its `<html lang>`.
- Every page answers with a `Link` header that names each language's address with `hreflang`, and English as `x-default`.
- The language selector's languages are links to the same page in each language, with `hreflang`, and `aria-current="page"` on the current one.
- next-intl's routing does it, with `localePrefix: 'as-needed'`, `localeDetection: false` and `localeCookie: false`. Its middleware runs in the app's `proxy.ts`, after the security policy.

## Consequences

- A search engine finds each language at its own address. A shared link opens in the language it was sent in.
- The app sets one cookie fewer.
- A visitor whose browser speaks Spanish lands on English at `/`, and switches once.
- Every page lives under `src/app/[locale]/`. A link uses `Link` from `src/lib/link.ts`, and a move uses `src/i18n/navigation.ts`, so both keep the language. `next/link` and the router of `next/navigation` would drop it.
- The sign-in check sends a Spanish page to `/es/sign-in`, and Better Auth returns to an address in the same language.
- The emails of sign-in still follow the browser's `Accept-Language`. The API builds them, and it saw neither the cookie then nor the address now.
- The app is served on `localhost` or a name, never on `127.0.0.1`. Next 16.5 writes `127.0.0.1` as `localhost` in the middleware's copy of the address but not in its own, so the rewrite to English loops. The container starts Next with no host, and the dev server and the page check use `localhost`.
- A product made before this change keeps the cookie until it takes the change. The playground takes it in a pull request of its own.
- `LanguageSelector` keeps its other form, a choice passed to `onValueChange`, for an app that keeps the language somewhere else.

## Alternatives considered

- **One address, with the cookie, as before.** Nothing moves. But a search engine indexes one language, and a shared link changes language on the way.
- **A prefix for every language, with `/` redirecting by the browser's language.** This is next-intl's default. But `/` would answer each visitor differently, and a crawler would meet a redirect. The owner chose no redirect by the browser's language.
- **A name per language, such as `es.cv.zigordev.com`.** Each language would be a site of its own. But a product would need a name and a certificate per language, against the one address per product of [record 0014](0014-one-address-per-product.md).
