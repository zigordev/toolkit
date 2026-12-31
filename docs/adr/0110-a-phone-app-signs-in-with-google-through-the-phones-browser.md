# 0110. A phone app signs in with Google through the phone's browser

- Status: accepted
- Date: 2026-12-31
- Supersedes: the part of [0065](0065-the-mobile-app-signs-in-with-better-auths-expo-client.md) that keeps Google on the web

## Context

The template's phone app signed people in with an email and a password alone. Somebody who had made their account with Google on the web has no password, so they could not get in. On 2026-12-31 the owner was asked which ways the phone offers, and chose, in their words: "Google too". Apple's sign-in comes later.

Google does not open its sign-in inside an app, so the page has to open in the phone's browser. The session at the end then belongs to that browser, and the app has to get it out of there. Better Auth's own way puts the whole session cookie in the address that opens the app, `template://…?cookie=…`. On Android any app can register the same scheme, and the standard for sign-in in phone apps, RFC 8252, warns that nobody can say which one gets the address. Its server plugin also stays out of our APIs, because it brings React Native into them.

The owner was then asked how Google opens, and agreed to Expo's library for the browser: "Yes, add it". `expo-web-browser` 58.1.0 has the MIT licence and is free. It runs only on the phone, so nothing is counted, and there is no paid step.

## Decision

- The app opens Google in a browser sheet over the app, with `expo-web-browser`: `ASWebAuthenticationSession` on an iPhone, and a browser tab on Android.
- `@zigordev/auth` hands the sign-in over with a **one-time code**. It works once, for two minutes, and only together with a secret that the API gave to the app that started. The session is made when the app brings both. The browser gets no session, and keeps the one it had.
- The client at Google and its return address are those of the web. A phone app needs nothing of its own there.
- An API has this way in when it has both an app's scheme and Google. Only the app may start and finish it.

## Consequences

- **Easier:** every product with a phone app gets Google without any setting of its own, and with the same accounts as on the web. Another provider, such as Apple, can come the same way.
- The whole way can be tested with the stand-in for Google, on an iPhone and on an Android phone.
- An app that catches the code cannot use it. An app that copies ours completely, and starts a sign-in under its name, is not stopped by this. Only links that the product's own domain confirms stop that, and they come with the stores.
- An iPhone asks first whether the app may use the product's address to sign in. The question is Apple's own, and an app cannot leave it out.
- The phone's browser has to reach the address where the product signs people in. In production it does. On the laptop, an Android emulator needs `adb reverse` for it.
- **Harder:** our own hand-over is ours to keep. It stands on Better Auth's public functions, and its tests run against a real database with every update.
- Before a first app goes to Apple's store, it has to offer Apple's sign-in beside Google, by guideline 4.8, last changed on 2026-10-16.

## Alternatives considered

- **Better Auth's hand-over,** with its Expo plugin on the server. It is ready made, but it sends the whole session through an address that another app can catch, and it brings React Native into every API.
- **Google's own account picker,** in the app itself. On Android it takes one tap. The best known library, `@react-native-google-signin/google-signin`, has Google's current part only in its paid version, for $79 a year for one developer. The free `react-native-nitro-google-signin` was first published on 2026-06-01 and has one maintainer. Either one needs two more clients at Google for each product, with the fingerprint of every signing key, and no test could run it without a real Google account.
- **The phone's own browser app,** without a library. The person leaves the app, and the page stays open in the browser afterwards.
- **The password alone.** Nothing to build, but people who came with Google have to make themselves a password first.
