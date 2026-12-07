# 0072. Web apps send the page title in the first HTML

- Status: accepted
- Date: 2026-12-07
- Supersedes: none

## Context

Every page of a web app takes its `<title>` from `generateMetadata` in the root layout: the product's name, in the person's language. A screen reader reads the title when a page loads, and axe's rule `document-title` fails a page without one.

Since version 15.2, Next.js streams the metadata of a page that is rendered per request, and every page of the template is. The `<title>` renders inside a Suspense boundary of its own, in a hidden `<div>`, and arrives when it is ready. Only a browser whose user agent matches the setting `htmlLimitedBots` gets the metadata before the page. By default the setting names crawlers that read only the HTML.

From 2026-12-04 to 2026-12-07 the page check failed five times with `document-title: html`, in toolkit and in playground, always on `/notes` or `/notes/<id>`. The failure on playground's `main` at 15:59 UTC on 2026-12-07 skipped the deploy of playground#48.

The cause, found on 2026-12-07:

1. The notes pages follow live updates. The page check's stand-in API ends the live stream at once, so the browser opens it again 0.5 to 1 second later, and the reopened stream asks the server for the page again with `router.refresh()`. That often happens while axe runs.
2. A refresh mounts the metadata's Suspense boundary again. On a busy machine the title's part of the answer can come after the rest of the page. React then shows the boundary's empty fallback, and holds the title back for its fixed reveal delay of 300 ms. For that time the document has no `<title>`.
3. axe reads `document.title` once, so a run inside the gap reports the finding. A person gets the same gap: the tab's title goes blank on each live refresh.

On the laptop, under load (four runs at once, with Chromium's CPU slowed down two times), the title went blank in 15 and in 12 of 64 visits to the notes pages, for 298 to 300 ms each time. With `htmlLimitedBots: /.*/` it went blank in none of 64.

On 2026-12-07 the owner chose, in their words, "A: one setting".

## Decision

- Each web app's `next.config.ts` sets `htmlLimitedBots: /.*/`. The pattern matches every user agent, which is how the [Next.js docs](https://nextjs.org/docs/app/api-reference/config/next-config-js/htmlLimitedBots) turn streaming metadata off. The server then waits for the title and puts it in the head of the first HTML, and a refresh leaves the page as it was until the new title is ready.
- `src/next-config.test.ts` holds each web app to the setting. The page check's case for live updates fails when a refresh leaves the page without its title.
- The template's web app follows this rule, and so does playground's from 2026-12-07.

## Consequences

- A page keeps its title through every refresh, and the first HTML always carries it, for a person and for a screen reader.
- The server sends nothing of a page until its metadata is ready. Today the title is a text from the messages, so this costs nothing. A `generateMetadata` that asks the API would make the whole page wait for that answer, so a page keeps its metadata quick.
- With Cache Components, the partial prerendering of Next.js, a matching browser skips the prerendered shell and gets a full render per request. The template already renders every page per request, because the nonce needs it, so nothing changes today. Turning Cache Components on would need this record revisited.
- The setting's name speaks of bots, because Next.js meant it for crawlers that read only the HTML. The handbook's page on web apps says why we set it, and so does the name of its test.
- Next.js reads the setting only when a request has a user agent, so a request without one still gets streamed metadata. Every browser sends one.

## Alternatives considered

- **Fix only the page check.** The stand-in would answer the live stream with HTTP 204, so the browser would not open it again during a check. The app would not change, but a person would keep the gap of 300 ms, and the check would stop looking at it.
- **Write the `<title>` in the root layout by hand**, in place of `generateMetadata`. The title would never go, and no setting is added. But the Next.js docs on layouts say not to add a `<title>` to a root layout by hand, and a page could then not set its own title through Next.js without a second `<title>`.
- **Wait for the title before axe runs.** It narrows the gap but does not close it, because a refresh can begin while axe runs. A person would keep the gap.
- **Report it to Next.js and wait.** The gap comes from React's reveal delay on a boundary that a refresh mounts again, so a fix upstream could keep streaming and keep the title. It might come late or never, and the check would stay flaky until then. Reporting it is still open, and waits for the owner, since it is a message outside our repos.
