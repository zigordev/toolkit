# 0070. Push uses expo-notifications and a Firebase project per product

- Status: accepted
- Date: 2026-12-07
- Supersedes: none

## Context

[Record 0045](0045-mobile-apps-are-built-with-expo-beside-the-web-app.md) fixed the push path. The notifications service sends each push straight to Google's Firebase Cloud Messaging, FCM, and to Apple's push service. Their keys live in Parameter Store, set by the owner. Each product keeps its users' device tokens and sends them with each push request over Kafka.

Two choices were left before Android push could be built:

- the library in the app that reads the phone's device token
- how the Firebase projects that hold the apps and their keys are organised

Facts, read on the vendors' own pages on 2026-12-07:

- FCM is "No-cost" on both Firebase plans, with no message limit listed. A project may send 600,000 messages a minute, and one Android phone may receive 240 a minute and 5,000 an hour.
- A server outside Google's cloud signs in to FCM's HTTP v1 API with a service account's key file. The key turns into a short-lived OAuth 2.0 token with the scope `firebase.messaging`.
- `expo-notifications` 58.1.11 is Expo's own module for SDK 58, under MIT. `getDevicePushTokenAsync` gives the phone's own FCM token on Android and its APNs token on iOS, so it needs no push service of Expo's. Android 13 asks the person first, and only once the app has a notification channel.
- React Native Firebase needs two packages, `@react-native-firebase/app` and `/messaging`, under Apache-2.0. On iOS it routes each push through Firebase.
- Firebase advises against putting different apps in one project, and advises a project for each environment. A free Google account can create "usually around 5-10" projects, and past that Google may ask for a payment. A deleted project counts for 30 days. A project costs nothing.
- A push reaches an Android emulator only when its system image has Google Play services. The image the screen tests use has none.

On 2026-12-07 the owner chose, in their words, "expo-notifications" for the library and "B: per product, one test" for the projects.

## Decision

- The mobile app asks for the person's permission, creates its notification channel, and reads its device token with `expo-notifications`. It registers the token with the product's API, which keeps it.
- Each product that ships a phone app has its own Firebase project for production, created when it first ships. One shared Firebase project, for testing, holds the test builds of every app, the template's included. Laptops and test builds use only that project.
- Each project's service account key is a SecureString under `/notifications/` in Parameter Store, set by the owner. The notifications service reads the key of the product that asks it to send.
- An app's `google-services.json` stays out of git, because it holds a Google API key that GitHub's push protection refuses. A build reads it from the path in `GOOGLE_SERVICES_FILE`. A build without it has no push, and the app says so.

## Consequences

- One library serves Android now and the iPhone later, with no Firebase code in the iPhone app.
- A key on a laptop never reaches real users, and one product's key never reaches another product's users.
- Each product that ships a phone app costs the owner one Firebase project and one key, about ten minutes of clicks. The free limit of about 5 to 10 projects covers four or more products with apps.
- The shared test project mixes the test builds of different products, against Firebase's advice. It holds no real user.
- The screen tests in the pipeline cannot receive a push. Push is tried on the laptop, on an emulator image with Google Play services.
- The template needs a device-token table and routes in its API, a push request in the notifications service's contract, a sender for FCM in that service, and a parameter for the test project's key in `platform`.

## Alternatives considered

- **React Native Firebase.** Google's own SDK in the app, with more of Firebase ready. But it takes two packages and a heavier app, and on iOS it routes every push through Firebase, against record 0045.
- **A project per product and per environment.** Exactly Firebase's advice. But two projects for each product would use up the free limit after about 3 to 5 products with apps.
- **One project for every product.** One key and the fewest projects. But it goes against Firebase's advice, one key could push to every product's users, and laptops would hold it.
