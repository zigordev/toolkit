# 0073. A phone tests its push with a button, once a minute

- Status: accepted
- Date: 2026-12-10
- Supersedes: none

## Context

[Record 0070](0070-push-uses-expo-notifications-and-a-firebase-project-per-product.md) gave the template's mobile app the first half of push: the phone asks the person, reads its push token and registers it with the API. On 2026-12-10 the notifications service learned to send a push through FCM, Google's push service, in notifications#63, as its record 0005 says. Nothing in the template sent one yet, so nobody could see the whole path work, and phase 6's step was proven only "when a push reaches the Android emulator".

On 2026-12-10 three ways were put to the owner:

- **A, a test button.** "Send a test notification" on the phone's account screen, once notifications are on. The API sends one push to each of the person's phones, through the notifications service and FCM, and the phone shows "Notifications work" in the person's language. It is the smallest thing that proves every step, people use such a button when notifications seem broken, and every product gets the whole pattern to copy. It is no real event, so each product still writes its own, and it needs a limit, such as one press a minute.
- **B, a warning on a new sign-in.** A push to the person's other phones when someone signs in from somewhere new. A real safety feature, and a push started by an event, but product choices come first: what counts as new, the wording, whether people can turn it off and whether email does the same. A warning on every sign-in can annoy, and a test needs a second sign-in.
- **C, only a command for developers** that sends one push. The least code, but products get no pattern to copy, and the trial skips the template's API.

None of them costs money: FCM is free.

The owner chose, in their words, "A, a test button".

## Decision

- The mobile app's account screen shows "Send a test notification" once notifications are on. It calls `POST /api/v1/devices/test-push`, with the phone's language as `Accept-Language`, and shows the answer under the button.
- The API saves one `push.requested` event for each of the person's phones, in one transaction, through the outbox of `@zigordev/events`, and answers 202 with how many. A person with no phone gets 409 `device.none`.
- A person may ask once a minute. `limitEachCaller` of `@zigordev/api` counts each signed-in caller, and each route, on its own, on top of the limit for each address that every route keeps. A second press within the minute gets 429 with `Retry-After`.
- The push's title and body are in English and Spanish, in the API's code beside the route, like the emails' texts in `@zigordev/email`, because only the web app has an inlang project. The button's own texts are in that project, with the rest of the phone's.
- One consumer reads every outcome of the app, of emails and of pushes, in the group `<app>.notification-outcomes`. When `push.failed` says that the phone is gone, as `unregistered` or `invalid_token`, it deletes the phone in the same transaction. Every other failure is a warning in the log.

## Consequences

- One press proves push on a phone, on the laptop and in production, and a person can check that their phone gets the product's notifications.
- Every product made from the template has the button. A product that does not want it removes it on purpose.
- A phone whose token died is deleted at its next failed push, so a product never keeps sending to it.
- The consumer's group was `<app>.email-outcomes`. A product that takes this change has no offset in the new group, so it reads its outcome topic once more from the start: `events_handled` counts each group on its own. The template's consumer only logs and deletes phones by id, so the second reading adds log lines and changes nothing else. Platform's rules let each app read any group that starts with its name, so they need no change.
- The limit of one a minute is counted in the memory of each API process, like every other limit. Two processes would allow two presses a minute. The template runs one.

## Alternatives considered

- **B, a warning on a new sign-in**, and **C, only a command for developers**: the owner turned both down, for the reasons above. A warning on a new sign-in can still come later, as a product's choice.
- **The route's own `config.rateLimit`** of `@fastify/rate-limit`. It replaces the limit for each address on that route, so callers who fail to sign in would no longer be limited there. A second `app.rateLimit()` hook is skipped for any request that the first limit has counted already. `limitEachCaller` builds on the plugin's `createRateLimit` instead, which keeps counts of its own.
- **The push's texts in the inlang project.** inlang's check runs only on the web app's code, which never uses these texts, so it would call them unused. The emails already keep their texts in code for the same reason.
