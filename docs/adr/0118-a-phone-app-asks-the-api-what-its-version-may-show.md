# 0118. A phone app asks the API what its version may show

- Status: proposed
- Date: 2027-01-02
- Supersedes: none

## Context

A web page is as new as the last deploy. A phone app is as new as the last update that its owner installed, and every change reaches it through a store release, as [record 0045](0045-mobile-apps-are-built-with-expo-beside-the-web-app.md) decided. The same record says that flags switch features on and off without a release, and that the API can tell an outdated app to update. Neither existed yet.

Two things went wrong without them. The template's app offers notifications on an iPhone, says that they are on, and no push ever arrives, because the notifications service does not know Apple's push service yet. And an API could never drop an old route, because nothing tells the phones that still call it.

[Record 0046](0046-each-app-reads-its-own-flags-in-the-app.md) keeps the flags in the API's `flags.json`. A web app asks them on its server. A phone app has no server of its own.

## Decision

- **One question.** A phone app asks `GET /api/v1/phone-app` with its platform and its version, when it starts and whenever a person comes back to it. It needs no sign-in, and the API keeps nothing of it but a count.
- **The answer names what this version shows.** The API asks its own flags, with the platform and the version, and answers one word per feature, yes or no. The phone never sees a flag's rule or a flag of the API alone.
- **Unknown means hidden.** A phone that has no answer yet shows none of these features. It keeps the last answer for its version, so the next start shows the same at once, also without a network.
- **The answer says whether the version still works.** The API holds the oldest version that works, one for Android and one for iOS, in its code. An older app shows one screen and nothing else: that it has to be updated, with a button that opens its store.
- **The oldest version goes up only when both the newer app is in that store and the API really stops serving the old one.** A test fails when it is newer than the app in the repo, because then nobody could use the app.
- **A name leaves the answer last.** An installed app goes on asking for a feature after its flag is gone. So the API answers yes for that name until the oldest version no longer asks for it.

## Consequences

- **Easier:** an unfinished screen ships hidden and appears without a store release, on one platform alone or from one version on. An old version can be retired on a known day.
- The template's app hides notifications on an iPhone, with the flag `push-messages`, until the service knows Apple's push service.
- Every start of an app costs the API one small request more, with no database behind it.
- **Harder:** a flag for a phone lives longer than one for the web, because old versions stay on phones for months.
- A phone that stays in front for days, without anybody leaving the app, learns of a change only when they come back to it. Until then an old route that is gone fails like any other error.
- A hidden feature is hidden, not secret: its code is in the app. What a person may do is still decided by the API.

## Alternatives considered

- **The flags file inside the phone app.** It works without a network. But it is as old as the app, so nothing could be switched on, or off, without a store release.
- **Firebase Remote Config,** Google's service for exactly this. It is free up to 100,000 requests a day, and $0.06 for each 10,000 after that, by [its price list](https://firebase.google.com/pricing) on 2027-01-02. The flags would live in a second place, outside git, and every iPhone would carry Google's library and call Google at each start.
- **OpenFeature's own protocol for asking from afar, OFREP.** An open standard, with clients ready made. It needs a flag server, or the whole protocol in each API, and a new library in the app. It becomes worth it with many flags, or with a console for them.
- **The version in every request, and a refusal from every route.** It also reaches the phone that stays in front for days. It puts a check before every route, sign-in and live updates included, and a way out into every screen. It can still come on top, because the screen for an old version is there.
