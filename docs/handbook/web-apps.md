# Web apps

This page covers what step 6.5 builds into a web app: its texts in English and Spanish and how a translator changes one, the design system on its pages, its content security policy, browser monitoring, and the browser check of every page.

## What it is

A product's web app is a Next.js app that shows what its API says. Every text a person reads in it exists twice, in English and in Spanish, in two files in git.

| Piece              | Where it lives                                          | What it does                                                                                                                                                   |
| ------------------ | ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `messages/en.json` | In the web app's folder                                 | Every text in English, under a name such as `signIn.title`                                                                                                     |
| `messages/es.json` | Beside it                                               | The same names, with the texts in Spanish                                                                                                                      |
| next-intl          | In the web app                                          | Picks the language of each request, and gives each page its texts                                                                                              |
| `project.inlang/`  | In the web app's folder                                 | Tells inlang's tools where the texts are: its `settings.json` names the languages, the one that translations start from, the plugin and the files              |
| The `texts` rule   | `zigordev check`, in `pnpm check` and in CI             | Runs `inlang check`, which fails on a text missing or empty in one language, short of a variable, or used by no code, and warns where it cannot tell           |
| Fink               | A web editor at fink.inlang.com, run by inlang's makers | Lets a person who is not a developer change a text in the browser and push it to a branch, for a pull request. We host nothing. Step 6.5 tries it on this repo |

| The design system | `@zigordev/ui` and its stylesheet, in every page | The shell, the navigation, the breadcrumbs, the language selector and the account menu, and every button, field, checkbox and message on a page, in light and in dark, in the product's own colours |
| The proxy | `src/proxy.ts` in the web app | Gives each page a content security policy with a fresh nonce |
| The page check | `browser/pages.test.ts` in the web app | Opens every page in Chromium, in both languages and both modes, and fails on an axe finding or on anything the policy blocks |
| The journey | `journeys/notes.test.ts` in the web app | Walks one path in Chromium against the product's own containers, behind the ingress, and fails a page above the speed budget |

## Why we have it, and what we would lose without it

The products serve people who read English and people who read Spanish. Without the two files, a text would sit in the code, in one language, and a translation would mean a developer's change in every page.

November ran a translation server, Tolgee, which served the texts at runtime and failed without a sound when it was down. [Record 0028](../adr/0028-translations-checked-by-inlang-edited-in-fink.md) keeps the texts in git instead: a text is reviewed and merged like code, nothing fetches texts while the app runs, and a check proves that both languages hold every text.

## How it works here

### Which language a page speaks

The address says it, as [record 0089](../adr/0089-every-web-app-puts-its-language-in-the-address.md) decides:

- The pages of the first language have no prefix, and those of the other start with its code. English is first in the template: `/notes` is in English, and `/es/notes` in Spanish.
- `/en/notes` redirects to `/notes`, so each page has one address in each language.
- Nothing follows the browser's language, and no cookie keeps it, so a shared link opens in the language it was sent in.
- Every answer names each language's address in a `Link` header, with `hreflang`, and that of the first language as `x-default`, for search engines.

A product chooses its first language, as [record 0115](../adr/0115-a-product-chooses-its-first-language.md) says. With Spanish first, `/notes` is in Spanish and `/en/notes` in English. `zigordev new-product --first-language es` makes it so, in every place at once:

| Place                                                                      | What it decides                                                                                 | What holds it to the list                         |
| -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| The order of `locales` in the web app's `src/i18n/locales.ts`              | The language without a prefix. Everything else follows it                                       | It is the list                                    |
| `baseLocale` and `locales` in the web app's `project.inlang/settings.json` | The language that translations start from, in inlang and in Fink                                | `src/i18n/locales.test.ts`                        |
| The phone app's `src/locale.ts`                                            | The language for an Android phone in a third one. An iPhone gets English there, from iOS itself | It reads the web app's list                       |
| `CFBundleLocalizations` in the phone app's `app.json`                      | The languages that an iPhone opens the app in                                                   | The phone app's `src/locale.test.ts`              |
| `firstLanguage` in the API's `src/product.ts`                              | The language of an email or a push to somebody whose browser or phone asks for neither          | `first-language.test.ts`, in the product's folder |

Settle it before the first visitor: a later change gives every link that somebody saved the other language. To change it all the same, turn the order of `locales` around, and the tests name each place in the code that has to follow. The product's README, its user manual and its `CLAUDE.md` say it in words, which no test reads.

next-intl's routing, in `src/i18n/routing.ts`, does it. Its middleware runs in `src/proxy.ts`, after the security policy is set, and `src/i18n/request.ts` gives each page the language of its address. Every page lives under `src/app/[locale]/`. Its layout, the language layout, draws each page's `<html>`, and answers 404 for a language the app does not have. Above it, `src/app/layout.tsx` only passes each page through and sets `metadataBase` from `APP_URL`, so the share image in `src/app/` gets the product's full address. `/api/`, `/health` and the icons stay outside `[locale]`.

A link inside the app uses `Link` from `src/lib/link.ts`. A move uses `useRouter`, `redirect` or `getPathname` from `src/i18n/navigation.ts`. Both keep the page's language, where `next/link` and the router of `next/navigation` would drop it. The sign-in check sends a Spanish page to `/es/sign-in`, and the addresses Better Auth returns to keep the language too.

The page's `<html lang>` follows the language, so a screen reader reads it right. The selector's languages are links to the same page in each language, with its query. Like every menu of the top bar, it needs the page's script to open.

Serve the app on `localhost` or a name, never on `127.0.0.1`. Next writes `127.0.0.1` as `localhost` in the middleware's copy of the address but not in its own, so the rewrite of an address without a prefix loops. The container starts Next with no host, and the dev server and the page check use `localhost`. A test that starts the app on `localhost` takes a port that is free on every address `localhost` names, `::1` and `127.0.0.1`. A client falls back from one address to the other, so a stand-in server that holds the same port on the other address would answer for the app while it still starts.

### The pages, on the design system

The language layout loads the stylesheet of `@zigordev/ui` and its two fonts, from Fontsource, and sets `data-mode` on `<html>` from the person's choice, `system` until they make one, so the page follows their light or dark setting. It sets `data-product` to the product's name too, such as `data-product="gpool"`. A product whose colours toolkit holds wears them from then on, as [record 0058](../adr/0058-each-product-wears-its-own-colours.md) says. Any other wears the default ones, lavender on anthracite, as the template itself does. The phone app looks its colours up by the same name, in `src/product.ts`.

Under the language layout, each kind of page has a shell of its own, in a route group. That is a folder whose name stands in round brackets and shows in no address, so `src/app/[locale]/(app)/notes/page.tsx` answers `/notes`. [Record 0106](../adr/0106-a-product-meets-a-visitor-with-a-front-page-and-one-sign-in-card.md) says why:

| Folder      | Its pages                                                                       | Its shell                                                                                                                               |
| ----------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `(site)`    | The front page, for a visitor. Somebody who is signed in goes on to the notes   | A top bar as wide as the page, with no line under it: the logo, the language selector and "Sign in". The foot of the site ends the page |
| `(sign-in)` | `/sign-in`, `/sign-up`, `/two-factor`, `/forgot-password` and `/reset-password` | A bar with the language selector alone. Each page draws its logo, its title and its one card with `Frame`, from `(sign-in)/frame.tsx`   |
| `(app)`     | Every other page, and the 404 page                                              | The app shell, which the next paragraph describes                                                                                       |

A page that fails shows the nearest `error.tsx`: the one of `(app)` in the app's shell, and the one of `[locale]` in the sign-in card for every page outside it. Its button calls `retry`, which asks the server for the page again. The older `reset` only draws again what the browser has, so it shows the same failure once more.

The app shell comes from the design system, as [record 0060](../adr/0060-every-app-navigates-from-one-list-of-places.md) says: a skip link first, a top bar with the product's logo and name and the language selector, the app's main places, and one `<main>`, which holds each page. The places, Notes and Account, show once somebody is signed in. They sit in a bar at the bottom of a phone and in a rail beside the content from 600 px wide. The bar goes out of sight while the phone's on-screen keyboard is open, so that it covers nothing of a form, as [record 0117](../adr/0117-the-bar-at-the-bottom-of-a-phone-goes-while-its-keyboard-is-open.md) says. The logo leads to the start page. The layout lists the places once, with their translated labels and Lucide icon names, and `src/app/[locale]/(app)/navigation.client.tsx` marks the current one from the address, so the mark follows each move between pages. The top bar has no search and no Ctrl+K, since the places and the language are each one tap away, as [record 0079](../adr/0079-the-template-has-no-command-palette.md) says. Everyone, signed in or not, finds the language selector in the top bar, as [record 0078](../adr/0078-every-app-chooses-its-language-from-one-selector-in-the-top-bar.md) says: a button with the current language, which opens the app's languages, each named in its own language. `src/app/[locale]/language-selector.client.tsx` builds it from the app's languages in `src/i18n/locales.ts`, so a language added there shows in it. A signed-in person also finds the account menu at the end of the top bar, after the selector, as [record 0066](../adr/0066-the-account-menu-holds-the-persons-own-choices.md) says: light, dark or the system's setting, the account page and sign out. `src/app/[locale]/(app)/account-menu.client.tsx` builds it. The mode lives in the cookie `template.mode`, which the language layout reads to set `data-mode`, and `src/app/[locale]/(app)/mode.ts` writes it. A note's page and the page of a new note show breadcrumbs back to the list, which the server renders, and which shrink to the way back on a phone. A tool with many sections uses the design system's side navigation and its drawer in place of the bar and the rail, as [record 0064](../adr/0064-tools-with-many-sections-navigate-from-a-side-navigation.md) says. A product whose phone needs only its main places, such as Gpool, keeps the bar on a phone and shows the side navigation from 600 px, with no menu button, as [record 0087](../adr/0087-a-product-with-few-main-places-keeps-the-bottom-bar-on-a-phone.md) says. A site with a few pages, such as the CV, puts its links in the top bar instead, and below a width it picks, in a menu sheet or in a floating bar at the bottom, as [record 0090](../adr/0090-a-sites-links-sit-in-the-top-bar-when-wide-and-in-a-floating-bar-when-narrow.md) says. Inside the navigation, every product's pages follow one look, the owner's choice of 2026-11-27: [The product look](the-product-look.md) shows it, with its patterns and tokens.

Every element comes from the design system: `PageHeader` at the top of every page, with `Breadcrumbs` on a deep page, `PageSection` for each part of the account page, `TextField`, `TextArea`, `Checkbox`, `Button`, `LinkButton`, `Alert`, `Tiles`, `Card`, `Pill`, `SegmentedControl`, and `EmptyState` when the notes list has nothing to show. The front page is made of `Hero`, `AppPicture`, `Points` and `SiteFoot`, and the pages around sign-in of `SignInFrame`, `GoogleButton` and `Divider`. The app's own CSS Modules only place them, with the tokens, such as `layout.module.css`, `forms.module.css` and `notes.module.css`.

Every form uses React Hook Form, with a Zod schema from `src/lib/forms.ts` and the small resolver there. A field that fails shows its message under it in the person's language, says `aria-invalid`, and takes the focus. The schemas turn Zod's JIT off, with `z.config({ jitless: true })`, because Zod otherwise tries `new Function` once in the browser, which the policy refuses and reports.

A phone's keyboard starts a text field with a capital, and changes a word it does not know into one it does. So a field for something that has to arrive letter for letter, such as a backup code, sets `autoCapitalize="none"` and `autoCorrect="off"`. A field with the type `email` or `password` needs neither.

Every form says how it is sent, because a person can send it before the page's scripts have arrived. The browser then sends it by itself. When the form names no method, it does so with GET, which writes every field into the page's address: the password on the sign-in page, or the name and the message on a contact form. The address stays in the browser's history, and the proxies in front of the app can read it. So each form does one of three things, as [record 0107](../adr/0107-a-form-keeps-a-press-that-comes-before-its-scripts.md) says:

- A form that the server draws hands its `action` to `useEarlyPress`, in `src/lib/early-press.client.ts`, beside its `onSubmit`. React holds an early press, and the form sends itself when the scripts run: one time, however often the person pressed, with what its fields held at the last press. Every later press goes through `onSubmit` alone.
- A form that only shows once the scripts run, such as the last step of turning on two-factor, carries `method="post"`.
- A search carries `method="get"`, because its words belong in the address.

`src/app/forms.test.ts` reads the app's source and fails on a form that does none of these. React's documentation does not promise that it keeps an early press for a function of the page, so the page check presses every form early.

### The page's title

Every page has a title of its own: what the page is, and then the product, such as "Your notes — Template". The browser shows it in the tab, in the history and on a bookmark, and a shared link shows it too. A screen reader says it when a page opens. After a move by a link it is Next.js that says the new title, and only when it differs from the last one, so pages with one title between them would stay silent. The front page puts the product first, and what the product does after it.

The text `app.pageTitle` holds the pattern. A page fills it in one of two ways:

- **From the app's texts.** `generateMetadata` returns `pageMetadata(t('title'))`, from `src/app/[locale]/page-metadata.ts`, with the words of the page's heading.
- **From the API,** such as the title of a note. The page draws `<PageTitle>{note.title}</PageTitle>`, from `src/app/[locale]/page-title.tsx`, beside its heading, and exports `metadata` with the title `null`, so that Next.js adds none. Its `generateMetadata` never reads the API. Next.js works out the metadata of every link that it loads ahead, so a list of 6 notes would ask the API 16 times and not 4, and after a click the tab could still show the title that the link was loaded with.

The page for a failure and the one for a missing address draw `PageTitle` too, because they can take the place of any page. The language layout gives the product's name alone to a page that has no title of its own, and the page check fails on such a page.

`next.config.ts` sets `htmlLimitedBots: /.*/`, so Next.js puts the title in the head of the first HTML for every browser, as [record 0072](../adr/0072-web-apps-send-the-page-title-in-the-first-html.md) says. Without it, Next.js 16 streams the title after the page, and a refresh, such as the one a live update makes on the notes pages, can leave the page without a title for 300 ms. The setting's name speaks of bots because Next.js meant it for crawlers that read only the HTML, and the pattern `.*` matches every browser. The setting makes the server wait for the metadata before it sends anything, so a `generateMetadata` stays quick: it never waits for the API. The front page adds a description, from its own texts, which search engines and shared links show.

### Reading and writing the API

The notes pages of the template show the way. A server component reads the API on the server through the product's typed client, so the data arrives in the page and the page works before its script loads. The client sends the headers that `visitorHeaders()` of [`@zigordev/auth`](../../packages/auth/README.md) picks from the page's request: the person's cookie, and the address they came from. The API then answers as that person, and counts the call for them alone. A component in the browser writes through TanStack Query, with `openapi-react-query` on the same typed client, and then asks the server for the page again with `router.refresh()`. The state of a list lives in its address, such as `/notes?status=done&q=milk`. The notes list follows [the product look](the-product-look.md): tiles with how many notes are open and done, from `GET /api/v1/notes/counts`, the filter as a segmented control of links, and each note as a card whose title links to it, with its state in a pill.

**A page stays when its refresh gets lost.** Next.js loads the whole page when such a refresh fails. Without a network that load ends on the browser's own error page, and what the person had typed is gone. So `src/instrumentation-client.ts`, which Next.js runs before the page can be used, calls `retryRefreshes()` of [`@zigordev/live`](../../packages/live/README.md). The page then stays as it is, and the refresh goes out again once the app can be reached. It covers every `router.refresh()`: after a save, on a live update, and at a time that the page waited for. A link that is pressed without a network still ends on the browser's own page, as on any website, and a refresh that reaches the app while its API is down still shows the page for failures. [Record 0114](../adr/0114-a-refresh-that-gets-lost-waits-for-the-network.md) says why we do not use Next.js's own setting for this, `useOffline`.

In containers the ingress sends `/api` to the API. The dev server and the page check have no ingress, so a route under `src/app/api/v1/` hands those requests on to the API.

### The content security policy

`src/proxy.ts` runs before every page. It makes a fresh nonce, a random value of 16 bytes, and sets this policy on the page, and on the request that Next.js renders, which stamps the nonce on each of its own scripts:

| Directive             | Value                               | What it allows                                                                        |
| --------------------- | ----------------------------------- | ------------------------------------------------------------------------------------- |
| `default-src`         | `'self'`                            | Anything the other directives do not name, from the page's own origin only            |
| `script-src`          | `'self' 'nonce-…' 'strict-dynamic'` | Scripts that carry the nonce, and the scripts they load. No inline script without it  |
| `style-src`           | `'self' 'nonce-…'`                  | Stylesheets from the origin, and style elements that carry the nonce. No inline style |
| `img-src`, `font-src` | `'self'`                            | Images and fonts from the origin                                                      |
| `connect-src`         | `'self'`                            | Requests to the origin, where the API answers under `/api/v1`                         |
| `object-src`          | `'none'`                            | No plug-ins                                                                           |
| `base-uri`            | `'none'`                            | No `<base>` element that would move every relative address                            |
| `form-action`         | `'self'`                            | Forms send only to the origin                                                         |
| `frame-ancestors`     | `'none'`                            | No other site may show the page in a frame                                            |

It can be this strict because the web app and its API share one address, as [record 0014](../adr/0014-one-address-per-product.md) says. Under `next dev` the proxy also allows `'unsafe-eval'` and WebSockets, which the dev server needs, and never in a build.

A nonce works only on a page that is rendered per request, so the language layout calls `connection()`, and no page is prerendered. A page never sets a `style` attribute: the browser's checkbox stands in for Base UI's, whose hidden input carries one, and the app has its own 404 page and error page, because those of Next.js carry inline styles.

### How a page reads its texts

`src/i18n/request.ts` gives next-intl the language and its messages for each request. A server component reads its texts with `getTranslations`, and a component that runs in the browser with `useTranslations`. The language layout hands the messages to the browser's components through `NextIntlClientProvider`.

The names are typed. `src/i18n/messages.ts` tells next-intl that the messages have the shape of `en.json`, so `t('signIn.titel')` fails the type check, and so does a Spanish file that lacks a name.

A text with a value inside uses a variable, as in `"trust": "Trust this device for {days} days"`, read with `t('trust', { days: 30 })`. The check makes sure the Spanish text names the same variables.

### The check

The `texts` rule of `zigordev check` runs `inlang check` on each committed `project.inlang`, with the command line and the next-intl plugin from the web app's own devDependencies. It fails on:

| Finding             | Example                                                                     |
| ------------------- | --------------------------------------------------------------------------- |
| A text missing      | `signIn.passkey` exists in `en.json` and not in `es.json`, or the other way |
| A text empty        | `"apiDown": ""`                                                             |
| A variable missing  | The Spanish text of `twoFactor.trust` lacks `{days}`                        |
| A text no code uses | A name that no `t(...)` in the app's `src` folder reads, and no phone app   |

So a page never shows a raw name, and the files hold no text that nobody reads. A text that only a test reads counts as unused.

inlang finds the texts in use by reading the code. It can follow a page that keeps to this:

- The name stands in the call: `t('title')`, or `t(done ? 'done' : 'open')`. A page never builds a name from pieces, and never looks one up in a list. It has one call for each name, in a `switch`, as `src/lib/problems.ts` does.
- The function that makes a translator, with `useTranslations` or `await getTranslations`, is the one that reads the texts with it. It hands the translator to no other function or component.
- No file imports the messages but `src/i18n/messages.ts`. The rule leaves that file out, because it hands next-intl all the texts at once.

When inlang cannot tell which texts a line uses, it reports no unused text in the whole app. The rule then prints a warning that names the line and the reason, and `pnpm check` still passes. So a warning is worth fixing: until then, an unused text stays in the files.

The phone app reads the same files, in a way that inlang cannot follow. There the rule looks by itself: a text is in use when its whole name stands in quotes in the phone app's code, as in `t('push.title')`. The texts that only the phone shows live in these files too, and a copy without the phone app does not get them.

The plugin is installed from npm at the catalog's exact version, and `settings.json` names it by its path in `node_modules`. The documented setup loads it from a public CDN at its latest version instead, which our supply-chain rules do not allow. inlang's machine translation is never used: it would send the texts to a service outside.

### Browser monitoring

The language layout renders a small client component, `src/app/[locale]/rum.client.tsx`, which starts [`@zigordev/rum`](../../packages/rum/README.md) once: Grafana Faro, with page speed, browser errors and a trace for each request, and a filter that keeps every query, user and console line in the browser. It starts only while the setting `RUM_URL` names a path on the product's own address, such as `/rum`, so the policy's `connect-src 'self'` lets it through.

The requests of a page to its own origin carry `traceparent`, so the API continues the trace that began in the browser. An interaction that the app tracks is on its list in `src/lib/interactions.ts`, and the code records it where it happens: the template records `note.created` and `note.deleted`. Any other name is dropped in the browser.

Platform's shared services route `/rum` on every product's address to Alloy's Faro receiver, since platform#97 on 2026-11-26, and on the laptop from `@zigordev/stack` 1.11.0 on. So the template's compose files set `RUM_URL` to `/rum`, as [record 0055](../adr/0055-browser-monitoring-carries-over-novembers-rum.md) planned. In Grafana, `{source="browser", app_name="<app>"}` finds an app's browser lines in Loki.

### The browser tests

A module that only runs in the browser, such as a form or the account's buttons, is named `*.client.tsx`. Its test sits beside it as `*.client.test.tsx`, and runs in Chromium through Vitest's browser mode on Playwright, with `vitest.browser.config.ts`. The test renders the component with `render` from `test/render.tsx`, which gives it the real texts in the first language and a query client, then clicks and types through `page` and `userEvent` from `vitest/browser`, as a person would. Base UI moves the focus into a menu or a dialog one frame after it shows, so a key pressed at once can reach the trigger instead. A test waits for the focus before it presses a key, with `await expect.element(menu).toHaveFocus()`, as `account-menu.client.test.tsx` does. It replaces only the edges with `vi.mock`: the auth client, the API's hooks in `src/lib/notes-client.ts`, the router, `@zigordev/rum`, `go`, and the link of Next.js, which a component takes from `src/lib/link.ts`, because Next's own reads `process.env`, which a browser lacks.

`vitest.browser.config.ts` names the tests a second time, as `optimizeDeps.entries`. Vite reads those files first, to prepare the packages they import. Vitest hands it each test by its path, and Vite reads a path as a search pattern, in which a folder in round brackets, such as `(app)`, never matches itself. Without the second line, Vite meets those packages in the middle of the first run and loads the page anew, and the tests of that run fail.

`go`, in `src/lib/navigate.ts`, loads a new page in full, after a passkey, the second step and a sign-out. A browser test replaces it, because a real load would leave the test's own page. After a password and after Google nothing calls it: the web app names the page as `callbackURL`, and Better Auth opens it.

The run counts the coverage of `src/**/*.client.{ts,tsx}` against the floor of 90%, and `pnpm check` leaves those modules out of its own coverage, because a test in Node.js renders them but cannot click them. Every other module keeps its tests in Node.js.

### The page check

`browser/pages.test.ts` starts the web app from its build with `next start`, with a small stand-in for the API, and opens every page in Chromium through Playwright: in English and in Spanish, in light and in dark, signed in where a page needs it, the notes pages and the 404 page too. On each it checks that:

- the page answers with its status and its policy;
- `<html lang>` is the language asked for;
- axe finds nothing;
- the policy blocked nothing, and the browser logged no error.

It also reads the first HTML of every page, in both languages: each holds one title, which says more than the product's name, and no two pages share one.

One case serves the start page with an inline script that has no nonce, and checks that the browser refuses it and reports it, so the check proves that the policy holds. Another makes a note through the form, through the API, so the browser's own requests run under the policy too. One opens the notes on a phone's width: the main places sit at the bottom, the skip link takes the first press of Tab, axe finds nothing, and a tap on Account moves the mark of the current place. One reads the notes list: the counts in its tiles, a filter that moves the current link, and a click on a card that opens its note. Another counts what the list asks the API, and fails when it reads a single note before somebody opens one. One opens the language selector on a signed-out page, lets axe check the open list, and turns the page Spanish. Another, on a phone's width, signed in, finds the selector beside the account menu with its current language hidden, and turns the page English. One sends a change through the live stream: the notes page refreshes, and keeps its title throughout. Another does so on a note's page, which goes from its old title to the new one, and to that of a missing page once the note is deleted. One drops the network just as an open note refreshes itself: the page stays with what was typed, and shows the change once the network is back. One moves between pages by links, and reads what a screen reader hears. One opens the front page with a session, and lands on the notes. A group opens each page of a visitor on a phone 320 pixels wide, in both languages, and fails on a label wider than its button and on a page that scrolls sideways. Another makes the API fail, looks at the page that says so with axe, mends the API and presses "Try again". A group signs in with the password, in both languages: the page in `next` opens, also after the second step, the account page opens without one, and the notes open for an address of another site or with two pages. The web app runs with `RUM_URL=/rum`, so Faro runs on every page, and two cases read what Faro posts: it names the app, and carries nothing of the address's query and nothing of a note's title. Its configuration is `vitest.pages.config.ts`. The web app's script `test:browser` runs it after the browser tests, so `pnpm test:browser` runs both, after `pnpm build`, and the pipeline's Browser job runs them in the Chromium it downloads for the workspace's Playwright.

A group of cases presses the button of each form before the scripts of its page have arrived, in both languages. It holds every script back, fills in the form, presses twice, and lets the scripts in, while the API answers with an error. The form has to ask the API once, with everything that was typed, say that it failed, and keep its fields as they were, with nothing of them in the address. One more case signs in that way, and checks that the page the person came for opens.

Two groups only open pages and read them: the one that opens every page, and the one with the narrow phone. They look at four pages at a time, with `it.concurrent.for`, because such a check mostly waits until the network of its page is quiet. `maxConcurrency` in `vitest.pages.config.ts` holds the number, which is that of the processors of GitHub's machine: with more pages at a time a run was hardly quicker there, and every single check was slower. Each check opens its page in a browser context of its own, and its 30 seconds start when its turn comes. It takes `expect` from its second argument, as Vitest asks of tests that run side by side, so a failure names its own page. Every other group runs one case after the other, because its cases change what the stand-in answers, hold back scripts or a stream, or press a button and wait for what follows. A group of a product joins the first two only when its cases do none of that.

### The journey

`journeys/notes.test.ts` runs against the product's containers, which `pnpm local:up` starts, at `http://template.localhost`. It makes an account on a `journeys.example` address through the API, confirms it in the database, then signs in, writes a note, signs out and checks that the notes page asks to sign in again. After the sign-in it waits with `page.waitForURL`, because the browser loads the next page anew, and a menu or a button outside a form does nothing until that page's scripts have arrived. Do the same after every press that loads a page. The journey deletes the account at the end, and refuses an address or a database that is not on the machine it runs on. It measures LCP, CLS and INP on each page it loads, prints them, and fails a page above the budget in [Tests](tests.md). It never writes out a text: it reads each one with `textsIn`, as the page check does. `pnpm --dir template run test:journeys` runs it, and the pipeline's Journeys job runs it on every pull request, as [record 0076](../adr/0076-the-template-tests-its-web-app-with-one-journey-and-a-speed-check.md) says.

### Changing a text in Fink

Step 6.5 tried it on 2026-11-26, and the change arrived as toolkit#145:

1. A developer pushes a branch for the translator, such as `chore/texts-spanish`, from `main`. Fink cannot create a branch, and `main` refuses its pushes.
2. The translator opens `https://fink.inlang.com`, enters `zigordev/toolkit`, and chooses Open. The repo has one inlang project, so Fink opens it at once. They switch to the branch with the branch menu in the header.
3. They change the text, choose Review, then Push. Fink asks them to sign in with GitHub, and pushing needs the Inlang GitHub App on the repo.
4. Fink commits through GitHub's API, as the person, with GitHub as the committer, its own message `chore: update translations`, and its co-author line. It changes only the messages files, and keeps their order, indentation and final newline.
5. Someone opens the pull request: Fink does not, for a person with write access. The `identity` and `attribution` rules accept the commit, as [record 0048](../adr/0048-a-text-changed-in-fink-keeps-its-translator-as-author.md) says, and it waits for the owner, who marks it ready.

The Inlang GitHub App asks for write access to the repo's administration, contents and workflows. It stays installed on toolkit, and on no other repo, as [record 0056](../adr/0056-the-inlang-github-app-stays-installed-on-toolkit.md) says. A product repo gets it only when the owner chooses so for it, and a person without write access works from a fork in their own account.

The trial taught one rule: **a test never repeats a text**. It reads it from the messages, through `textsIn` in `test/texts.ts`, so a translator's change cannot break a test. The first run of toolkit#145 failed on a test that held the old Spanish sentence.

## How to use it

To add a text:

1. Add the name and the English text to `messages/en.json`, under the page's own group, such as `account`.
2. Add the same name with the Spanish text to `messages/es.json`.
3. Read it in the page: `const t = await getTranslations('account')` on the server, or `const t = useTranslations('account')` in the browser, then `t('newName')`.
4. Run `pnpm exec zigordev check texts`. It names any text missing, empty, short of a variable or unused, with its file and line.

To rename or remove a text, change both files and run `pnpm check`. Its type check names every page and every phone screen that still asks for the old name, because the phone app reads the same files with the same types.

To test a form, write its test beside it, as `sign-up-form.client.test.tsx` does: render the form, fill it in through `userEvent`, and check what the person sees, through roles and texts from `textsIn`, and what reached the mocked edge. Run it with `pnpm --dir apps/<app> exec vitest run --config vitest.browser.config.ts`.

To add a form, give it its schema in `src/lib/forms.ts`, and keep its early press:

```tsx
const form = useForm({ resolver: zodResolver(noteFields), defaultValues: starting });
const save = form.handleSubmit(async (values) => send(values));
const early = useEarlyPress(form, save);

return (
  <form action={early} onSubmit={save} noValidate>
```

`useEarlyPress` reads texts, choices and ticks, and leaves a value alone that has no field on the page. A form with a number or a list among its values does not pass the type check: teach the piece about them then, for every form.

Then add the form to `earlyForms` in `browser/pages.test.ts`, with its page, its button, the request it makes and the message it shows when that fails.

Copy is short and in sentence case, with no emoji and no exclamation mark, and a button is a verb, as the web rules say. A test that checks a page reads the text with `textsIn(defaultLocale)('account.title')`, and never writes it out. It does not count on English either: `defaultLocale` is the first language, and `otherLocale` of `test/locale.ts` the other one.

## How to check that it works, and what to do when it does not

- `pnpm exec zigordev check texts` passes, and `pnpm check` runs it.
- The web app's tests render each page in English and in Spanish, through the real messages.
- In toolkit, `pnpm exec vitest run --project 'template*:es'` runs the template's unit tests with Spanish first, and `pnpm check` runs them too. `pnpm --dir packages/dev run test:browser` does the same for the forms, and `pnpm test:browser` runs it too.
- On the laptop, `pnpm dev web` and the language selector in the top bar show both languages.
- `pnpm build`, then `pnpm test:browser`, runs the browser tests of the forms and checks every page in Chromium with axe and the policy.

| What you see                                                   | Why                                                        | What to do                                                                  |
| -------------------------------------------------------------- | ---------------------------------------------------------- | --------------------------------------------------------------------------- |
| `the text "x.y" is missing in es: add it to this file`         | A name exists in one file only                             | Add it to the other file, or remove it from both                            |
| `no code uses the text "x.y"`                                  | No `t('y')` reads it, and no phone app has its whole name  | Use it, or remove it from both files                                        |
| `inlang could not finish its unused-message check`             | inlang cannot tell which texts the line uses               | Write the line as [the check](#the-check) says                              |
| `the inlang command line is not installed in apps/<name>-web`  | The web app lacks `@inlang/cli` or the plugin              | Add both to its devDependencies, as the template has them                   |
| `inlang cannot read the project: PluginImportError`            | `settings.json` names a plugin path that does not exist    | Run `pnpm install`, and check the path in `modules`                         |
| A page shows a name such as `signIn.title` instead of the text | The name is missing in the messages of that language       | The check should have failed: run it, and add the text                      |
| `forms.test.ts` names a form                                   | An early press would write its fields into the address     | Give it `action={early}`, or `method="get"` when it is a search             |
| The page check waits in vain for a form's message              | The form lost a press that came before the scripts         | Look for `action={early}`, and after an update of React read record 0107    |
| In toolkit, a test fails only in a project that ends in `:es`  | It counts on English as the first language                 | Ask `defaultLocale` or `otherLocale` in place of `'en'` or `'es'`           |
| The page check names `script-src-elem inline` or a script file | A script without the nonce, or a page that was prerendered | Render the page per request, and add no inline script by hand               |
| The page check names `style-src-attr inline`                   | An element with a `style` attribute                        | Move the style into a CSS Module, or use the component of the design system |
| The page check names an axe rule, such as `color-contrast`     | The page breaks that rule, in one mode or one language     | Fix the page, with the design system's components and roles, not the check  |
| The page check names `document-title: html`                    | The page lost its `<title>` for a moment while axe ran     | Keep `htmlLimitedBots: /.*/` in `next.config.ts`, as record 0072 says       |
| The page check lists a page whose title is the product's name  | The page has no title of its own                           | Give it `generateMetadata` or `PageTitle`, as above                         |
