# 0100. The mobile app carries expo-network for Better Auth's client

- Status: accepted
- Date: 2026-12-24
- Supersedes: none

## Context

The template's mobile app logged an error at every start: React gave up its first drawing of the start screen and drew it again. It was found on 2026-12-23. Release builds showed it on 3 of 3 starts, on the iPhone simulator and on the Android emulator.

Two libraries cause it together. [Better Auth's Expo client](0065-the-mobile-app-signs-in-with-better-auths-expo-client.md) loads `expo-network`, Expo's module for the state of the network, while the start screen is drawn, to hear when the phone loses its network and gets it back. The app did not have that library. Better Auth lists it as optional and handles a load that fails, but Expo's loader throws at once, in the middle of the drawing, before Better Auth can handle it. On 2026-12-24 the newest release and the unreleased code of both libraries still did this.

The app also never heard that the network was back. On the Android emulator, a person whose session had ended while the phone was offline still looked signed in after the network returned.

The owner was asked on 2026-12-23, with three options: add `expo-network`, write a stand-in of our own, or wait for a fixed version. On 2026-12-24 they chose, in their words: "Add expo-network".

`expo-network` 58.0.6 is made by Expo, and it is the version that Expo names for SDK 58. It has the MIT licence and is free. It runs only on the phone, so nothing is counted, and there is no paid step.

## Decision

- The mobile app lists `expo-network`, at the version that Expo names for its SDK. No file of ours imports it: Better Auth's client loads it by itself.
- `src/auth-client.test.ts` in the app reads which Expo libraries that client loads, and fails when the app lacks one. The one exception is `expo-web-browser`, which the client loads only for a sign-in with Google or another provider, and the app has no such sign-in.

## Consequences

- The app starts without the error. When an open app loses its network and gets it back, it asks the API for the session again, at most once in five seconds, and a session that ended meanwhile sends the person to sign-in.
- An Android app that was opened with no network does not notice when one arrives. The library reports only changes there, and Better Auth starts from "online". The app asks for the session when the person next comes back to it, or when the API answers 401.
- The Android app declares one more permission, `ACCESS_WIFI_STATE`, which Android grants without asking the person. Each app grows by less than 50 KB.
- On Android, the network counts only once Android has confirmed that it reaches the internet. On a network that it cannot confirm, the app does not ask for the session when the person comes back to it. It still asks at every start.
- The greeting and the notes still wait until the person asks again. TanStack Query, which loads them, would have to hear about the network too.
- Renovate moves `expo-network` with the rest of Expo's group.

## Alternatives considered

- **A stand-in of our own** for the part of Better Auth that loads the library, about ten lines. It adds no library, and it removed the error on the iPhone simulator. But the app would still never hear that the network is back, and Better Auth exports that part without documenting it, so an update could break the stand-in unnoticed.
- **Waiting for a fixed version** of Better Auth or of Expo. There is nothing to add or to maintain, but the error stays until one of them changes.
- **NetInfo,** the community's library for the same job. Better Auth does not load it, so the app would need the stand-in as well.
