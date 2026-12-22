# 0092. A pull request's run is cancelled only by a new push

- Status: accepted
- Date: 2026-12-22
- Supersedes: none

## Context

Every repo's `ci.yml` runs on six events of a pull request: opened, edited, synchronize, reopened, labeled and unlabeled. Its runs share the concurrency group `ci-<ref>`, and until 2026-12-22 a run of any of those events cancelled the run in progress.

When Renovate moves an open pull request to a newer version, it pushes a commit and edits the description about 2 seconds later. So the edit's run cancelled the push's run, on the same commit:

- The cancelled run's `check` job still runs, because of `if: always()`, and fails. Its other jobs end `cancelled`.
- Before it merges, Renovate reads every check on the commit. A failure means red, and a cancelled job keeps it from green. GitHub's own merge is off in our preset, `platformAutomerge: false`, so that merges keep the window of [record 0077](0077-renovate-brings-patch-and-minor-updates-once-a-week.md).
- So a pull request that Renovate updated never merged by itself, even with its newest run green.

This was found on 2026-12-14. platform#149, notifications#69 and toolkit#271 sat green from 2026-12-11 until sessions merged them by hand on 2026-12-22, and most updates of our own packages since 2026-12-07 were merged by hand. Toolkit released 43 times in the two weeks that record 0077 measured, so an open update of our packages is usually moved again before it merges. The wait had a cost: the CV, the one product copied in those days, got a pipeline without the Journeys job, because the template's pin waited in toolkit#271. toolkit#337 fixed that on 2026-12-22.

On 2026-12-22 the owner chose that only a new push cancels a running check.

## Decision

- In every repo's `ci.yml`, only a run of a new push to the pull request cancels the run in progress: `cancel-in-progress: ${{ github.event_name == 'pull_request' && github.event.action == 'synchronize' }}`.
- A run of any other event, such as an edit of the title or the description, or a label, waits until the run in progress ends, and then runs in full. GitHub keeps one waiting run per group, and a newer one takes its place.
- On `main` nothing changes: a run there is never cancelled.
- The pipeline's test holds the line in toolkit's caller and in the template's.

## Consequences

- **Renovate:** an update's push run and edit run both finish, so no check on the commit fails. Updates of our own packages merge by themselves again, on a weekday between 08:00 and 18:00, as record 0077 says.
- **Time:** each update runs the full pipeline twice, one run after the other. The runs are free on public repos. Measured on 2026-12-22, a run takes about 4 minutes in platform and in notifications, 7 to 9 in toolkit when the phone jobs are skipped, and about 36 in the playground, whose phone jobs run. So an update of the playground waits about 72 minutes instead of 36, and its second run needs a GitHub Mac again.
- **Our own pull requests:** an edit no longer cancels the run in progress. Its run starts when that one ends, so the newest `check` comes later. A push still cancels at once.
- **What stays:** a job that GitHub cancels itself, such as an iPhone job that no Mac picked up within 15 minutes, still fails `check`, and a re-run is still the fix.
- **Rollout:** toolkit's caller and the template's change here, so every new product starts with the rule. platform, playground, notifications and cv each change their own `ci.yml`, in a pull request of their own.

## Alternatives considered

- **Check the title and the description in a pipeline of their own**, as a large company would: the code's pipeline runs on a push only, and a quick second pipeline reads the text on an edit.
  - For: an edit costs seconds, and no run is doubled.
  - Against: every repo's ruleset needs a second required check, which is an infrastructure change through platform, and the shared pipeline and all five repos change. It is the biggest change.
- **Let GitHub merge the updates of our own packages**, with `platformAutomerge`, Renovate's default, for that group only.
  - For: one setting and no second run, because GitHub reads only the newest `check`.
  - Against: Renovate's documentation says that it then sets GitHub's merge when it opens the pull request, so `automergeSchedule` cannot be followed. Updates would merge, and products deploy, at any hour, nights and weekends included, against record 0077.
- **Keep merging the updates by hand.**
  - For: nothing changes.
  - Against: nearly every update of our own packages waits for a session and for the owner's word.
