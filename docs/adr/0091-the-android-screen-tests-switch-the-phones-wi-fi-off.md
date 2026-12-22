# 0091. The Android screen tests switch the phone's Wi-Fi off

- Status: accepted
- Date: 2026-12-22
- Supersedes: none

## Context

Screens (Android) failed twice on toolkit#326, on 2026-12-21 at 21:59 UTC and on 2026-12-22 at 08:36 UTC. Both times the sign-in journey ended on the sign-in screen, and the API logged no sign-in from the app. From 2026-12-21 at 10:00 UTC to 18:57 UTC, every Android job that ran to the end had passed, #326's own at 17:17 UTC among them. The pull request changed only the colours of a switch.

On 2026-12-22 the failure came back on the laptop, on a new Android 15 emulator:

- The phone's default network was its Wi-Fi, which the emulator starts on its own, and that network's routing table was empty. Every request of the app failed with "Network is unreachable", and the app showed "Sign-in did not work. Try again."
- A relay on the API's port saw no request from the phone. The phone's mobile network had its route to the laptop, at `10.0.2.2`.
- With the Wi-Fi off, the same build passed both flows. Of three new phones that day, the first started that way. The other two gave their Wi-Fi its route, and #326 and `main` passed on them.
- The pipeline's emulator starts the same Wi-Fi: its log says "Successfully initialized netsim WiFi". It does not log the phone's routes, so the pipeline's failures are not proven to be this one.

Each red job waits for the owner's yes to a re-run.

On 2026-12-22 the owner chose to switch the phone's Wi-Fi off in the pipeline.

## Decision

- Once the emulator has started, the step "Wait for the emulator" of Screens (Android) switches the phone's Wi-Fi off, with `adb shell svc wifi disable`. The phone then uses its mobile network.
- The step then waits up to 2 minutes until the phone answers a ping to the host of `EXPO_PUBLIC_API_URL`, today `10.0.2.2`.
- When the 2 minutes pass, the step prints the phone's networks and routes, and fails before the build.
- `packages/dev/src/pipeline.test.ts` holds the step and its order.

## Consequences

- **Failures:** a phone that starts its Wi-Fi with no route no longer fails the flows. A phone that cannot reach the runner fails in 2 minutes, before the 10-minute build, and its log names the network and the routes.
- **The flows:** they run on the phone's mobile network. No flow of the template needs Wi-Fi. A product flow that tests Wi-Fi itself would have to switch it on.
- **The laptop:** `adb shell svc wifi disable` does the same on a local emulator, and [the pipeline's handbook page](../handbook/the-pipeline.md) says so in its table of failures.
- **Rollout:** the other repos get the change with the next release of toolkit's pipeline.

## Alternatives considered

- **Keep the Wi-Fi, and only wait for the address and print the routes.**
  - For: the phone stays as the emulator starts it.
  - Against: the job still fails on each phone whose Wi-Fi has no route, and each re-run waits for the owner.
- **Change nothing, and re-run a red job.**
  - For: nothing to change.
  - Against: each re-run waits for the owner, and the log shows only "Sign-in did not work", with no cause.
- **Pin the emulator and its system image**, as a large company would, so that every run starts the same phone.
  - For: a new release of the emulator could no longer change the phone.
  - Against: the laptop's emulator, 36.6.11 from 2026-06-24, and its system image from 2025-09-27 started the same broken Wi-Fi, so pinning would not remove it. A pin also has to move by hand.
