# 0088. Only toolkit's template photographs the phone parts

- Status: accepted
- Date: 2026-12-21
- Supersedes: the line of [0069](0069-the-screen-tests-run-on-pull-requests-that-change-the-mobile-app.md) that keeps only the screenshots of a failed flow, and the line of [0074](0074-the-template-tests-its-phone-screens-with-one-smoke-journey.md) that gives the template one Maestro flow

## Context

On 2026-12-18 the owner chose to build the missing components of `@zigordev/ui-native`, the phone parts, at once, in three lanes. Nobody may build the phone app on the owner's Mac: that day its disk had about 14 GiB free, and one build takes several GiB. So the lanes see their parts only through the pipeline.

toolkit#317 gave the template's phone app a parts screen, `app/parts.tsx`, with every part in its main variants and states, one section each. Only a build made with `EXPO_PUBLIC_PARTS_SCREEN=1` opens it. Expo writes that value into the app when it builds it, so in any other build the screen's link leads to the start screen. A Maestro flow, `maestro/flows/parts.yaml`, opens the screen in light and in dark, and saves one picture of each part.

Its first run, 50373130220, passed on 2026-12-18 at 20:18 UTC:

- Screens (Android) took 13 min 23 s, and Screens (iOS) 35 min 45 s. All 20 pictures came out right.
- The step that runs the flows took 20 to 40 seconds longer: 1 min 47 s on Android, against 1 min 8 s to 1 min 24 s before, and 5 min 18 s on iOS, against 4 min 59 s.
- Android's dark picture of the alert showed the scroll bar at its right edge. The screen now hides it.

On 2026-12-21 the owner was asked where the parts screen lives: only in toolkit, in every product, or nowhere once the phone parts are done. They answered "A: Only in toolkit".

## Decision

- The parts screen and its flow live in toolkit's template only: `app/parts.tsx`, `src/parts/`, `maestro/flows/parts.yaml` and `maestro/flows/steps/photograph-parts.yaml`. The new-product skill leaves them out of every product, with the line of `app/_layout.tsx` that names the screen and the README's paragraphs about it.
- `check.yml` sets `EXPO_PUBLIC_PARTS_SCREEN=1` in the build step of both Screens jobs, in every repo that calls it. In a product, which has no parts screen, it does nothing.
- On every run that is not cancelled, each Screens job keeps the pictures for seven days, as the artifact `parts-ios` or `parts-android`. A run without pictures, as in every product, keeps none and passes. A failed flow's screenshots are kept as before, and Maestro's logs never.
- The template's phone app has two flows: the smoke journey of record 0074, and the parts flow. The parts flow compares nothing. It takes pictures for a person to look at.

## Consequences

- A lane sees each part on an iPhone and on an Android phone, in light and in dark, from the run of its pull request, as the README of `@zigordev/ui-native` says. A new part joins with one module and one line.
- A template pull request that reaches the phone app waits 20 to 40 seconds longer on each phone. A product's jobs do not change.
- A product's store builds carry no parts screen, and a product's copy cannot fall behind toolkit's parts, because it has none.
- A product does not see its own screens this way. It tests them with flows of its own, as record 0074 says.
- The pictures are public, like every artifact of toolkit's runs. They show only the screen's sample texts.
- `packages/dev/src/pipeline.test.ts` holds the flag in the two build steps, the two artifacts and their seven days, and the names that the flow gives its pictures.
- The other repos get the flag with the next release of `check.yml`.

## Alternatives considered

- **B: the parts screen in every product.** For: each product's pipeline would photograph the parts too. Against: a product's copy freezes at its template version and misses later parts, every product's phone jobs get slower, and its store builds carry a screen that nobody can open.
- **C: remove it once the phone parts are done.** For: the template's phone jobs get their 20 to 40 seconds back. Against: a later change to a part gets no pictures, and a build on the Mac to look at it does not fit the disk.
- **Storybook for React Native**, which shows each part's stories inside the app on a phone. Against: it is a new library, which waits for the owner's yes, and it runs inside a build of the app, so the pipeline would still need that build and a flow to take the pictures.
- **Build the app on the Mac** to look at each part. Against: one build takes several GiB, the disk had about 14 GiB free, and the lanes work at the same time.
