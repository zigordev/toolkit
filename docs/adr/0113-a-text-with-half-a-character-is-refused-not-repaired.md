# 0113. A text with half a character is refused, not repaired

- Status: accepted
- Date: 2026-12-31
- Supersedes: none

## Context

JSON can carry half a character. It may write an emoji as two codes, such as `\ud83d\ude00`, and one of them alone, a lone surrogate, is no character. A program leaves one behind when it cuts a text in the middle of an emoji. [RFC 7493](https://www.rfc-editor.org/rfc/rfc7493#section-2.1), the stricter rules for JSON between programs on the internet, forbids it.

PostgreSQL treats such a text in two ways. A `text` column stores `�` in place of the half. A `jsonb` column refuses it, and the outbox of `@zigordev/events` is one. So the same broken request got a 201 from one route and a 500 from another. A 500 counts as a failure of the service. The CV's contact form answered with one, and it is open to anybody, so a stranger could set off the alert that wakes the owner.

A person at a browser does not send one by accident. On 2026-12-31 we tried the engines of Chrome and Safari: a field with a `maxlength` drops an emoji that no longer fits, and never leaves half of it.

## Decision

- `createApi` of `@zigordev/api` refuses a body that holds half a character, in a value or in a name. The answer is the 400 `request.invalid`, which names the field with the code `lone_surrogate`. A zero byte is refused in the same way, so there is one rule for every text.
- The rule holds wherever the text goes, even into a `text` column that would take it.
- Half a character that the service made itself stays a 500, because the service is at fault and its alerts have to see it.

## Consequences

- **Easier:** no event and no `jsonb` column meets half a character from a request, and no route needs a line of its own for it. Nothing is changed behind the sender's back.
- **Harder:** a request whose text goes into a `text` column got a 2xx, and now gets a 400. A program that cuts texts badly is told so, and the person who uses it cannot send that text until the program is mended.
- **What to watch:** code that shortens a text has to count characters, as in `[...text].slice(0, 80).join('')`. `text.slice(0, 80)` can cut an emoji in two.
- **Not covered:** the sign-in routes of `@zigordev/auth` read their requests themselves, and answer as before. They store a name with `�` in place of the half. One of them, `POST /two-factor/enable`, still answers 500 to half a character in its `issuer`, but only to somebody who is signed in. Bytes that are not valid UTF-8 are no half characters: Node.js turns them into `�` while it reads the request, before any check can see them.
- **Elsewhere:** every product gets the rule with its next version of `@zigordev/api`. The 1,123 API tests of the CV, Gpool and notifications pass with it, unchanged.

## Alternatives considered

None of them costs money.

- **Repair the text**, with `�` in place of the half, as a `text` column does. Nobody would be refused, and every request that worked would still work. But the stored text would not be the one that was sent, and nobody would be told. There would be two rules, because a zero byte is refused. And the API would have to change a request before its route reads it.
- **Turn the database's refusal into a 400.** Its code, `22P02`, also stands for a wrong number or a wrong id that the service itself sent. A fault of the service would then look like a fault of the request, and no alert would see it. The error handler does it in one narrow case only: a part of the request that has no schema, when PostgreSQL's message names the half and the request holds one.
