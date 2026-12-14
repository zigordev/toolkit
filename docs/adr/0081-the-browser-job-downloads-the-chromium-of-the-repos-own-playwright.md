# 0081. The Browser job downloads the Chromium of the repo's own Playwright

- Status: accepted
- Date: 2026-12-14
- Supersedes: the line of [0022](0022-design-system-starts-small-with-storybook.md) that runs the stories inside the pinned Playwright image

## Context

[Record 0022](0022-design-system-starts-small-with-storybook.md) ran the Browser job inside Playwright's official image, `mcr.microsoft.com/playwright`, pinned by its digest. A browser download had hung November's pipeline for 30 minutes on 2026-11-20. The image holds the browsers of one Playwright version, and Playwright's library only runs the browser build of its own version.

On 2026-12-14 the first weekly batch of updates ([record 0077](0077-renovate-brings-patch-and-minor-updates-once-a-week.md)) moved the library to 1.66.0 in toolkit and in playground. Both Browser jobs failed, because the 1.65.2 image did not hold the browser that 1.66.0 looks for.

- **Renovate never proposed the image.** Microsoft's registry gives no release dates. With a minimum age set, one day here, Renovate holds an update that has no date forever, as its documentation says. The image moved only by hand, on 2026-11-25 and on 2026-12-07.
- **A product could not move either one alone.** Its image comes with toolkit's pipeline, which arrives at once. Its own `playwright` arrives in its Monday batch. Each Playwright release, about once a month, needed a pull request made by hand in toolkit and in every product with browser tests.
- **The Journeys job already downloads its Chromium on the runner**, as [record 0076](0076-the-template-tests-its-web-app-with-one-journey-and-a-speed-check.md) says. Over toolkit's last 60 pipeline runs, from 2026-12-11 to 2026-12-14:
  - Journeys' download, on GitHub's arm64 runner, took 16 s at the median and 28 s at most, and never failed.
  - The Browser job's image pull took 26 s at the median and 76 s at most.

On 2026-12-14 the owner chose to download the browser on each run.

## Decision

- The Browser job runs on the runner, not in a container.
- After the install, it downloads the Chromium of the Playwright version that the product folder installs, with `playwright install --with-deps --only-shell chromium`. This is the Journeys job's command.
- The download stops after 3 minutes. A stuck download then fails the job fast, and a re-run of the job is the fix.
- A repo's own `playwright` is the one version that decides its browser.

## Consequences

- **Updates:** Renovate's update of `playwright` is all a new version needs. Nothing moves by hand, in toolkit or in a product.
- **Speed:** about the same. On this change's own run, the Browser job's download, on GitHub's amd64 runner, took 35 s, against 26 s at the median for the image pull.
- **Where the browser comes from:** Playwright's download server, on each run, and no longer an image pinned by its digest. The lockfile pins the library, and the library names its browser build.
- **Failures:** a failed download fails the job. The 3-minute limit keeps it from holding the pipeline, as it did on 2026-11-20.
- **Tests:** `packages/ui/scripts/browser-image.test.ts` goes, because there is no image left to hold to the workspace's version. The pipeline's test now holds the new step, its time limit and its place before the tests.
- **Rollout:** the other repos get the job with the next release of toolkit's pipeline.

## Alternatives considered

- **Keep the image, and let Renovate propose it beside the library**, with a rule that accepts a release without a date.
  - For: no download.
  - Against: the image would skip the one-day wait. A product would still need a hand-made pull request at each Playwright release, unless each repo named its own image.
- **As before, with the image moved by hand.**
  - For: nothing to build.
  - Against: each Playwright release turns the weekly batches of toolkit and of every product with browser tests red, until someone moves the image.
