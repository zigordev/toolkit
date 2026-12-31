# 0111. One address may make 3,000 calls a minute

- Status: accepted
- Date: 2026-12-31
- Supersedes: none

## Context

Every API built on `@zigordev/api` limits how often one client may call it, and counts a client by its internet address. The limit was 300 calls a minute, unless an API set its own.

Everybody in an office, in a bar or behind one home router has the same address, so they share those calls, and a page makes several. Counted on the template's containers on 2026-12-31, in a browser:

- A visit to a page of notes made 5 to 7 calls, and one to the account page 3. So 300 calls were about 55 page views a minute, for everybody behind one address together.
- In Gpool's browser tests on 2026-12-29, seven people used them up in less than a minute. Gpool then set 3,000 for itself.

The owner was asked on 2026-12-31, with three ways and their measurements. They chose, in their words: "3,000 each".

## Decision

- An address may make 3,000 calls a minute. It is `defaultRateLimit` in `packages/api`, and every API gets it.
- What has to stay rarer still sets a lower limit of its own: `rateLimit` for a whole API, `limitEachCaller` for one route.

## Consequences

- **Easier:** everybody behind one address can open about 575 pages a minute together. That is some 95 people who each open one every ten seconds.
- **Harder:** one client that means harm can make ten times as many calls. Measured on a Mac with an M3 Pro, with the calls that the pages of a signed-in person make:
  - Spread over the minute, 3,000 took up to a quarter of one processor, API and database together, and another visitor's calls were no slower.
  - All at once, they kept the API busy for about 5 seconds. Another visitor then waited 0.2 seconds for an answer, and 0.5 at worst, in place of 5 milliseconds.
  - The server in production is about three times slower, as a job timed on both shows ([record 0037 of `platform`](https://github.com/zigordev/platform/blob/main/docs/adr/0037-kafka-setup-gets-a-whole-processor-and-java-settings-for-short-runs.md)). So there it would be an estimated half to three quarters of one of its two processors, or some 15 seconds of each minute in which others wait up to 1.5 seconds. A whole day of it would add an estimated half a dollar in AWS's processor credits.
  - It can also store ten times as much. A note of the template holds up to 10,000 characters, so one signed-in person could write some 30 MB a minute, and the disk of all products has 20 GB. The alert "The host is filling up" sounds at 80%, an hour or two before such a disk is full. A product that lets a person keep any number of things can give the route that writes them a lower limit.
- **As before:** what costs money or sends a message has a limit of its own, and none of them moves. CV takes 6 questions and 5 messages an hour from a visitor, and sign-in 3 passwords in ten seconds from one address.
- **Rollout:** every API gets it with its next version of `@zigordev/api`. Gpool can then drop its own number.

## Alternatives considered

None of them costs money.

- **Count each signed-in person, and each address on top,** as large APIs do. [GitHub](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api) allows a user 5,000 calls an hour, and an address with no sign-in 60. [Cloudflare's API](https://developers.cloudflare.com/fundamentals/api/reference/limits/) allows a user 1,200 calls in five minutes, and an address 200 a second (both read on 2026-12-31). With 300 for each person and 3,000 for each address, one signed-in person could take little more than before. But the API answers the call "who is signed in" before it knows the person, so it can count it only by address, and that call costs the most of all. So this holds back somebody who means harm only a little more, for more code and two numbers to explain. It can still come on top, for a product whose API is used by programs.
- **Keep 300, and let each product raise it,** as Gpool did. There is nothing to do, and it is the stronger brake on abuse. But every new product would meet the limit with its first group of people in one place.
- **A limit at Cloudflare's edge.** The owner decided against it on 2026-11-23, and it would count by address too.
