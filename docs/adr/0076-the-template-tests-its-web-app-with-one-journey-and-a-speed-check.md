# 0076. The template tests its web app with one journey and a speed check

- Status: accepted
- Date: 2026-12-10
- Supersedes: none

## Context

The plan's step 6.6 asked for browser tests of every critical path of the template, against the production-shaped containers, with a speed check. Phase 6 counted as done when every critical path had one.

The web app already has two kinds of browser tests, which the Browser job runs on every pull request:

- the tests of each `*.client.tsx` module, which count toward the floor of 90% that each product meets on its own;
- the page check, which opens every page of the app's build in both languages and both modes, against a stand-in for the API, with axe and the content security policy.

Nothing yet tried the built web app, the API, the database and the ingress together in a browser.

On 2026-12-10 the owner chose that the template's tests prove the wiring, and that each product tests its own features. [Record 0074](0074-the-template-tests-its-phone-screens-with-one-smoke-journey.md), "The template tests its phone screens with one smoke journey", applies that choice to the phones. For the web they were offered three options: one journey plus the speed check, a speed check alone, or a journey for every path. They chose one journey plus the speed check.

## Decision

- The template's web app has one journey, `journeys/notes.test.ts`. It signs in, writes a note, signs out, and checks that the notes page then asks to sign in. It runs in Chromium against the template's containers, which `pnpm local:up` starts, behind the ingress at `http://template.localhost`.
- On the way it measures the three Core Web Vitals of each page it loads. It fails above the thresholds that web.dev calls good: a Largest Contentful Paint (LCP) of 2.5 seconds, an Interaction to Next Paint (INP) of 200 milliseconds and a Cumulative Layout Shift (CLS) of 0.1.
- The pipeline gets a job, Journeys, which a caller asks for with `journeys: true`. It runs on an arm64 machine, because the images are built for arm64 only. It installs Playwright's Chromium beside Docker, runs `local:up`, then runs `test:journeys` in the product's folder.
- The details of a page are tested by the page check, and by the product that owns the page. The template's journey changes only when the wiring it proves changes.

## Consequences

- Every pull request starts the shared services and the template's containers once more, in a job of its own beside the others, and builds the images a second time beside the Contract job. Its first green run, on 2026-12-10, took 6 minutes. The Browser job, until then the longest job outside the phone jobs, took 5 and a half.
- The job catches what no other test sees before a product takes a change: an ingress route that broke, a session cookie that the browser refuses, or a web app that cannot reach its API.
- A shared CI machine measures speed less steadily than a person's computer, so the budget is the "good" line and no tighter. Real visits are measured in production, through `@zigordev/rum`.
- The plan named the pinned Playwright image for the journeys. The job installs Chromium on the runner instead, because it needs Docker beside the browser to start the containers. The browser's version still follows the pinned `playwright` package.
- The template's own caller, which every product copies, asks for the job once its pin reaches the release that brings the input. If the caller passed an input that its pinned version lacks, the workflow would not start.
- The plan's step 6.6, and the end of phase 6, change from every critical path to this one journey.

## Alternatives considered

- **A speed check alone.** The least work. But nothing would try the built containers together in a browser before a product's first deploy.
- **A journey for every path, as the plan said.** The deepest check. But it brings a product's depth into a template whose notes are a demo, with more steps that can flake and more minutes on every pull request, against what the owner chose for the phones.
- **Lighthouse CI for the speed check.** Free and open source, from Google, and it scores one page load in a lab run. It is a tool the handbook does not list, and it does not walk a path through sign-in. Playwright, which the handbook lists, reads the same three numbers from the browser.
- **The journey inside the Contract job, which already builds the images.** It would save the second build. But a failed journey would then look like a broken contract.
