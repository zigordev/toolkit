# 0115. A product chooses its first language

- Status: accepted
- Date: 2027-01-01
- Supersedes: the part of [0089](0089-every-web-app-puts-its-language-in-the-address.md) that makes English the default language of every web app

## Context

Record 0089 puts the language of every page in its address, and gives English the addresses without a prefix. That suits a product whose visitors come from anywhere. It does not suit Kini, planned since 2026-12-14 for groups of friends in Spain: whoever types its address would meet it in English, and would have to switch.

The template fixed English in five places: the web app's list of languages, inlang's settings, the phone app's list, its `app.json`, and the API, which writes the emails and the pushes. About 30 of its test files counted on English too. So a product that changed the language by hand would have had to mend them all.

The owner chose Spanish first for Kini on 2026-12-15, and on 2027-01-01 that the template learns it before Kini's repo exists.

## Decision

- Every product has one first language, English or Spanish. Its pages have no prefix, and those of the other language start with its code. With English first that is `/notes` and `/es/notes`, and with Spanish first `/notes` and `/en/notes`. The rest of record 0089 holds: nothing follows the browser's language, and no cookie keeps one.
- The first language is also the answer wherever nothing names a better one: for a search engine, as `x-default`, for an email or a push to somebody whose browser or phone asks for neither language, and for an Android phone in a third language. Translations start from it, as the base language of inlang.
- The order of `locales` in the web app's `src/i18n/locales.ts` decides it, and the phone app reads that list. inlang's settings, `app.json` and the API's `src/product.ts` cannot read it, so they say it again, and a test holds each of them to the list.
- `zigordev new-product --first-language es` makes a product with Spanish first. Without the option, English is first.
- No test of the template counts on English. toolkit runs the template's unit tests and form tests a second time with Spanish first, through the same changes that the command makes.

## Consequences

- **Easier:** Kini opens in Spanish at its plain address from its first day, and so does any later product for people in Spain.
- **Harder:** whoever writes a test in the template asks the list for the first language. A unit test or a form test that counts on English fails in the second run, which takes about 4 seconds for the unit tests and 3 for the forms.
- The tests hold the code to the list. The sentences in a product's README, user manual and `CLAUDE.md` are turned around by the command, and by nobody later.
- A product settles this before its first visitor. A later change gives every saved link, and every page that a search engine knows, the other language.
- The tests that need a database or a built app run in toolkit with English first only: the API's, the one of the web app's server, the page check, the journey and the phone's screen tests. A product runs them in its own order, so one that counts on English would show there first. A second run of the API's would take 17 seconds, a PostgreSQL and a Kafka more at every check, and two of its lines name the first language.
- The emails of sign-in still follow the browser's `Accept-Language`, as record 0089 says. Somebody who reads Kini in Spanish in a browser set to English gets them in English.
- An iPhone in a third language gets English, whichever language is first, because iOS hands the app English there. Tried on iOS 26.0 on 2027-01-01. Only a library that reads the phone's own list of languages, such as Expo's `expo-localization`, changes that, and a new library is a decision of its own.
- Nothing changes for the products that exist. All of them have English first.

## Alternatives considered

- **English first everywhere,** with Kini's links always shared as `/es`. There is nothing to build. But the address that people type and remember is the plain one, and it would open in English.
- **The browser's language at the plain address.** Record 0089 refused it for every product, because one address would answer each visitor differently. The owner refused it again for Kini.
- **A setting in the environment.** One image could then serve either order. But inlang's settings and `app.json` are files that no environment reaches, and a wrong value in production would turn every address of the product around.
- **The change by hand, in Kini's repo.** The code is a few lines. But the tests came with English in them, and the next product with Spanish first would start over.
