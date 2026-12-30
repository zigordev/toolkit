# 0105. A live page says when it was drawn

- Status: accepted
- Date: 2026-12-30
- Supersedes: none

## Context

[Record 0044](0044-live-updates-reach-pages-as-server-sent-events.md) decided that an open page hears of each change over a stream, and catches up after a gap. One gap stayed open: the time between the server reading a page's data and the page's stream opening for the first time. A change in that time never reached the page, which stayed old until the next change or a reload. The session that builds Gpool found it on 2026-12-30.

Measured that day with the template's web app, its API and PostgreSQL on the laptop, in Chromium with its network and its processor slowed down. Each number is the middle of 9 visits, from the API reading the data to the stream reaching the API:

| Device               | First visit | Loaded again | Inside the app |
| -------------------- | ----------- | ------------ | -------------- |
| Desktop, fibre       | 0.24 s      | 0.09 s       | 0.10 s         |
| Phone, 4G            | 1.1 s       | 0.4 s        | 0.4 s          |
| Cheap phone, slow 4G | 4.5 s       | 0.9 s        | 1.4 s          |

- **After the Back button the gap has no limit.** Next.js shows the page it kept, however old, and its stream opens at once. In the trial the list of notes still showed an old title, on a fast machine.
- **Reading a page again is not free.** For the list of notes with six notes it is 12 requests and 30 KB in the browser, because Next.js prefetches the page's links again, 3 calls of the API and 8 statements in PostgreSQL.

The owner was asked that day whether to take the rule below, or to mend only the tries that fail. They took it, in their words: "Merge toolkit#426".

## Decision

- A page that takes live updates says when the server drew it. It takes the time on the server before its first read, and hands it to `useLiveUpdates` as `drawnAt`.
- The hook names that time on the first stream it opens: `GET /api/v1/live?drawnAt=<milliseconds>`.
- The API remembers when each channel last changed. It sends the event `resync` at once when a channel of the stream changed after the page was drawn, and nothing when none did.
- When the API cannot know, it sends `resync` too: for a page drawn before the API began to listen, before its listener came back, or before the oldest change it remembers. It remembers the 10,000 channels that changed last.
- After a break, or a first try that failed, the hook asks the page to read again by itself, without asking the API.

## Consequences

- **Easier:** in the same trials every page caught up: after three failed tries, after a stream that opened 3 seconds late, and after Back. Each read its data again once. Nine steps of a normal session, with visits, Back and saving a note, caused no extra read.
- **Harder:** a page has one more thing to say. A page that forgets it keeps the old gap. The template's component asks for the time, so a page copied from it does not compile without.
- **The clocks have to agree.** The web app names the time and the API compares it. On one host they share a clock. When they no longer do, a difference between the clocks is the gap that comes back.
- **Memory:** 10,000 channels take 1.25 MB in each copy of the API.
- **To see it:** each catch-up counts in `zigordev.live.messages` with the event `resync`.
- **Rollout:** a product gets the catch-up after a failed try with its next version of `@zigordev/live`. For the rest its pages have to hand over `drawnAt`. The API and the web app may be deployed in either order: an older API ignores the time, and an older page does not name it. Gpool is the only product with live pages today. A test that looks for the stream by its whole address has to compare the path alone.

## Alternatives considered

None of them costs money.

- **Read again every time a page's first stream opens.** It is right in every case and needs no change in the API, but every visit reads its data twice.
- **Read again when the page is older than about a second.** The browser knows the age of its document, not of a page that Next.js drew or kept inside it, so Back stays broken. It would have read twice at every first visit from a phone, in all 18 of the trial, and left the first second open.
- **Send `resync` to each stream that opens within some seconds after a change.** Pages would not change. But the page that opens after every save would read twice, in a busy minute every page would, and after Back a page can be older than any number of seconds.
- **Replay the changes themselves,** as the standard's `Last-Event-ID` does after a break. A note's page could then ignore a change to another note. But the API would keep a list of changes in place of one time for each channel, and the page would still have to say where it starts.
