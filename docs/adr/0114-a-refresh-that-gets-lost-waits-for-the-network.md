# 0114. A refresh that gets lost waits for the network

- Status: accepted
- Date: 2027-01-01
- Supersedes: none

## Context

An open page asks the server for itself again when its data changes, with `router.refresh()`, as [record 0044](0044-live-updates-reach-pages-as-server-sent-events.md) says. When that request fails, Next.js 16.5.3 loads the whole page instead. Without a network that load ends on the browser's own error page. The page is gone, and so is what the person had typed on it. The session that builds Gpool found it on 2026-12-31. It concerns every page that refreshes itself, and a phone on the move most of all.

Next.js has a setting for this, `experimental.useOffline`. Tried in the template on 2027-01-01, it kept the page. Three things speak against it today:

- **It can ask without end.** A request that always fails while the server answers, such as one that a browser extension blocks, went out again without a pause: about 220 times a second on the laptop, each time with a `HEAD` for which the server draws the whole page. The link behind it never opened. Next.js knows the fault, as [issue 102734](https://github.com/vercel/next.js/issues/102734), and has not repaired it yet.
- **A link waits without a word.** Pressed without a network, it does nothing that a person could see.
- **It is experimental,** in the words of its own page.

## Decision

- Each web app calls `retryRefreshes()` of `@zigordev/live/refresh` in `src/instrumentation-client.ts`, which Next.js runs before the page can be used. It stands in front of the browser's `fetch`, and looks after one kind of request: the one with which the open page asks for itself again.
- When that request fails, breaks off halfway, or gets a status above 501, which only something in front of the app gives, the page stays as it is. The function asks `/health` until the app answers, with pauses that grow from 1 to 5 seconds, and at once when the browser says that it is online again. Then the refresh goes out again.
- When the app answers there, and the refresh still fails three times in a row, the failure goes through, and Next.js loads the page as before.
- Everything else stays as it was: a link, a page that is loaded ahead, a form, a call of the API.
- The page check drops the network in the middle of a refresh. What was typed has to stay, and the change has to show once the network is back.

## Consequences

- **Easier:** a page with live updates never leaves by itself, and what a person types outlives a tunnel. Saving a note is safe in the same way, because it ends with a refresh too.
- **Harder:** it is code of our own around the browser's `fetch`. It knows two headers of Next.js, `rsc` and `next-router-prefetch`, and the mark `_rsc` in an address. The page check fails when a new version changes them.
- **A link can wait for the refresh.** A page shares its frame with the next one, so a link that is pressed just after the network came back opens once the refresh is through, 5 seconds later at most.
- **A link without a network** still ends on the browser's own page, as on any website, and takes along what was typed.
- **Two refreshes still replace the page:** one that reaches the app while the API behind it is down, which shows the page for failures, and the first one after a deploy, because Next.js loads the page of the new version whole.
- **Later:** once Next.js calls its setting stable and has repaired that fault, it can take the place of this function.
- **Elsewhere:** Gpool takes it over. The CV has no page that refreshes itself.

## Alternatives considered

None of them costs money.

- **Next.js's own setting.** It is one line, and covers links too. But one open tab could keep the server busy for hours, and nobody would know why.
- **Ask for the server before each refresh,** as Gpool's pages do today. It touches nothing of Next.js. But each refresh costs a request more, and the network can still drop in the refresh itself.
- **A service worker,** a script that the browser keeps between the page and the network. It is how an app works without a network as a whole. But it has versions and updates of its own, and every request would pass through it.
- **Read only the data again, and not the page.** A failure would then touch nothing else. But the server draws the pages today, and each would need a second way to show its data.
- **Wait for the repair.** There is nothing to build, and no date. Until then pages get lost.
