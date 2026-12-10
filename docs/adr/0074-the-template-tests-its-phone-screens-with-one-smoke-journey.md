# 0074. The template tests its phone screens with one smoke journey

- Status: accepted
- Date: 2026-12-10
- Supersedes: none

## Context

toolkit#190, merged on 2026-11-27, gave the template's mobile app four Maestro flows:

- sign-in with a wrong password first, a restart that keeps the session, and sign-out;
- two-factor with a backup code;
- writing, changing and deleting a note;
- paging, filtering and searching 21 notes.

[Record 0069](0069-the-screen-tests-run-on-pull-requests-that-change-the-mobile-app.md) runs them on the iOS simulator and the Android emulator in every pull request that changes the app.

Three facts from 2026-12-10:

- A flaky flow holds up merging. 3 of the 7 iPhone jobs that finished that day failed in the sign-in flow.
- The flows are not what makes the jobs long. In that day's passing runs, the app's release build took 18½ of the Android job's 25 minutes and 51 of the iPhone job's 70. The four flows took 4½ and 11 minutes.
- Most of what the flows checked is the notes feature, a demo that every product replaces with its own. The server side of sign-in and two-factor has its own tests, in `@zigordev/auth` and in the template's API.

On 2026-12-10 the owner asked why a template runs detailed screen tests when each product writes its own. They were offered one smoke journey per phone, a test that only opens the app, or the four flows, and they chose the smoke journey.

## Decision

The template's mobile app has one Maestro flow, `maestro/flows/smoke.yaml`: sign in, write a note, restart the app, find the session kept on the account screen, and sign out. `maestro/run.ts` makes the one account it needs.

A detail of one screen is tested in the product that owns the screen, by a flow in that product's repo, never in the template. The template's flow changes only when the wiring it proves changes: the session in the phone's secure store, signed-in calls to the API, the database and the navigation.

## Consequences

- A pull request that changes the app still waits for both phones, for nearly as long, because the build stays. Reusing the build when no native code changed is a separate choice.
- One flow instead of four leaves fewer steps that can flake. It still catches an update of Expo or Better Auth that breaks sign-in on a phone, before products take the update.
- On a phone, the template no longer checks the wrong-password message, two-factor, changing and deleting a note, or paging, filtering and searching. A product that keeps those screens as they are adds the flows it needs. The removed flows stay in git's history, from toolkit#190, as examples.
- The steps in `maestro/flows/steps` stay for products to reuse: start clean, sign in, and turn down iOS's offer to save the password.
- The troubleshooting rows of [The pipeline](../handbook/the-pipeline.md) stay, because a product's own flows can meet them.

## Alternatives considered

- **A test that only opens the app and shows the API's greeting.** The least upkeep. But it misses sign-in, the wiring most likely to break and the one every product keeps, and it saves no more time than one journey.
- **Keep the four flows.** The deepest check. But it tests the details of a demo on two phones, with four flows that can flake instead of one, and products replace most of what it checks.
