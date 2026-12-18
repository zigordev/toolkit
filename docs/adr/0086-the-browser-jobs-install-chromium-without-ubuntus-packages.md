# 0086. The browser jobs install Chromium without Ubuntu's packages

- Status: accepted
- Date: 2026-12-17
- Supersedes: the part of [0081](0081-the-browser-job-downloads-the-chromium-of-the-repos-own-playwright.md) that installs Ubuntu's packages with the browser, through `--with-deps`

## Context

[Record 0081](0081-the-browser-job-downloads-the-chromium-of-the-repos-own-playwright.md) made the Browser job download its Chromium on each run, with the Journeys job's command, `playwright install --with-deps --only-shell chromium`, and stop the step after 3 minutes. `--with-deps` first installs, with apt, the Ubuntu packages that Playwright lists for its browsers.

From 2026-12-14 to 2026-12-17, the step ran out of its 3 minutes on 3 of the Browser job's 54 runs:

- 2026-12-14 at 17:10 UTC, on a push to `main`: Ubuntu's server sent 52 kB/s, and the step would have needed about 12 minutes.
- 2026-12-16 at 15:36 UTC, on a pull request of Renovate: 103 kB/s, about 6.5 minutes.
- 2026-12-17 at 19:07 UTC, on toolkit#297 after an edit of its text: 104 kB/s, about 6.5 minutes.

Each time, the step was still fetching Ubuntu's packages, 36.3 MB from `azure.archive.ubuntu.com`, and Playwright's own download had not started. The packages are mostly fonts, for Japanese, Chinese and Thai among others, and newer versions of libraries that GitHub's amd64 image already holds. On the arm64 image of the Journeys job, they are fonts and 3 newer versions of pango, 23.8 MB.

The 51 passing runs took 22 s at the median and 59 s at most. The Journeys job's step, which has no limit, passed all 69 of its runs, in 16 s at the median and 140 s at most. Each failure waited for the owner's yes to a re-run, and a pull request of Renovate stayed red until then.

On 2026-12-17 the owner chose to install the browser without Ubuntu's packages.

## Decision

- The Browser job and the Journeys job install Chromium with `playwright install --only-shell chromium`, without `--with-deps`.
- No job installs Ubuntu packages for the browser. Chromium runs on the libraries and fonts of GitHub's images.
- The Browser job's step still stops after 3 minutes.

## Consequences

- **Failures:** a slow Ubuntu server no longer fails the pipeline. A stuck download from Playwright's server still fails the Browser job after 3 minutes, and a re-run is still the fix for it.
- **Download:** the step no longer fetches 36.3 MB from Ubuntu's server on amd64, or 23.8 MB on arm64.
- **What the tests rely on:** GitHub's images, which GitHub changes on its own schedule. When a new image lacks a library, the step's log warns under `Playwright Host validation warning`, and the tests fail when Chromium starts, with the names of the missing packages. The table of failures in [the pipeline's handbook page](../handbook/the-pipeline.md) says to add those packages by name to both steps.
- **Fonts:** the stories and pages draw their text in the fonts of GitHub's images. No test compares screenshots. A test that measures text, such as where a line wraps, measures it in those fonts.
- **Tests:** the pipeline's test holds the command of both steps, and fails when any job asks for `--with-deps` or `install-deps`.
- **Rollout:** the other repos get the change with the next release of toolkit's pipeline.

## Alternatives considered

- **Give the step 15 minutes.**
  - For: one number, and the command that Playwright's documentation gives.
  - Against: a slow day adds up to 12 minutes to the run, and a server that stops still fails the job, only later.
- **Keep the step as it is, with a re-run as the fix.**
  - For: nothing to change.
  - Against: about 1 run in 18 fails, each re-run waits for the owner, and a pull request of Renovate stays red until then.
- **Run the jobs in an image that already holds the browser and its packages**, as a large company would, so that no test run downloads from a public server.
  - For: no download at all.
  - Against: record 0022 did this with Playwright's image, and record 0081 left it, because the image had to move by hand at each Playwright release.
