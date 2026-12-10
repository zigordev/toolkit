# 0077. Renovate brings patch and minor updates once a week, in one pull request

- Status: accepted
- Date: 2026-12-10
- Supersedes: [0012](0012-renovate-merges-small-updates-in-working-hours.md)

## Context

[Record 0012](0012-renovate-merges-small-updates-in-working-hours.md) lets Renovate open a pull request for every update at any hour. Patch and minor updates merge by themselves on weekdays between 08:00 and 18:00. The owner found the result a lot of noise. These figures were measured in toolkit, platform, notifications and playground, from 2026-11-26 to 2026-12-10:

- Renovate opened 180 pull requests and pushed to them 547 times. 462 of the pushes were rebases. With automatic merging, Renovate rebuilt every open pull request on each new commit on `main`.
- Renovate merged 62 pull requests itself, and sessions merged 94 by hand. Renovate merges one pull request per run, and never in the run that pushed it. The free Mend app runs each repo about every 4 hours and also on events, one job at a time for the whole account.
- Renovate's pull requests ran the pipeline 856 times, against 151 for our own, and used 70% of all job minutes.
- New versions of our own packages made 45 of the pull requests. toolkit released 43 times in those two weeks.
- From 2026-11-30 to 2026-12-04 we opened no pull request. Renovate still opened 34, pushed 136 times and merged 22.

What Renovate's documentation says, read on 2026-12-10:

- A schedule only limits when Renovate may act, and a window should last at least 3 to 4 hours.
- With `updateNotScheduled: false`, nothing moves outside the schedule, not even an automatic merge.
- A security fix always skips the schedule.
- `rebaseWhen: conflicted` is not recommended with automatic merges, because two updates could merge one after the other without being tested together.

The owner took four decisions on 2026-12-10, one at a time, in their words:

1. "C": one weekly pull request per repo.
2. "A: Monday": the window is Monday.
3. "A: at once": our own packages keep coming at once.
4. "B: only on conflict": Renovate rebases only when a pull request conflicts.

## Decision

- Renovate opens and updates pull requests only on Monday from 06:00 to 18:00, Madrid time. It merges only on Monday from 08:00 to 18:00. Outside that window it opens, updates and merges nothing.
- Every patch, minor, pin and digest update of a repo goes into one pull request, `update all non-major dependencies`.
- A major version keeps a pull request of its own. As before, it waits a month and then for a person.
- A security fix opens at once, on its own and with no day's wait. It merges by itself on a weekday between 08:00 and 18:00.
- Our own packages and the pipeline a repo calls open at once, on any day, in the `zigordev` pull request. It merges by itself on a weekday between 08:00 and 18:00.
- Renovate rebases a pull request only when it conflicts with `main`.
- `renovate/default.json` holds the settings, and `packages/dev/src/renovate.test.ts` holds them to this record. The one-day wait, the titles and the squash merge do not change.

## Consequences

- Across the four repos, Renovate's pull requests drop from about 86 a week to about 25: 4 weekly ones plus about 21 for our own packages. Its pushes drop from about 262 a week to a few dozen, and its pipeline runs fall with them.
- A patch or minor update waits up to a week.
- A pull request that holds several updates takes the strongest title among them. So in toolkit, the weekly pull request is titled `fix(deps)` whenever one of its updates changes what a package ships, and its merge makes a release that Renovate then carries to every repo.
- An update that breaks the check holds back the whole weekly pull request. It waits until a session fixes it in a pull request of its own, or until a rule in the preset holds that package back. Such a rule applies to every repo: a repo cannot add one, because `renovate.json` is a shared copy.
- A weekly pull request that misses Monday's window waits for the next Monday, or for a person to merge it once `check` is green. A tick under Awaiting Schedule in the Dependency Dashboard opens an update at once.
- A Renovate update and a change of ours, each green alone, can merge without being tested together. `main`'s own pipeline checks the result before a product deploys, and a red `main` is fixed first. Our own pull requests already merge this way.
- Outside Monday, Renovate no longer races our own pull requests for the lockfile.
- A security fix needs GitHub's Dependabot alerts to be on in the repo.

## Alternatives considered

- **Keep record 0012.** About 86 pull requests and 262 pushes a week, most of them merged by hand.
- **A window with one pull request per update.** The free app merges one pull request per run, every 4 hours, so a window would merge only 1 to 3 per repo. toolkit gets about 35 updates a week, so its queue would grow every week.
- **No window, but rebases only on a conflict and at most 3 open pull requests per repo.** Most rebases would go, but about 86 pull requests a week would stay.
- **Approval in the Dependency Dashboard.** Nothing would open until a person ticked it, against record 0012's aim that nobody has to look at an update the check passed.
- **Monday and Thursday, or Saturday.** The first doubles the pull requests. The second deploys with nobody around.
- **Our own packages in the Monday window, or on weekdays only.** The window would have been the quietest choice. The owner kept them at once, so that a release reaches every repo the same day.
- **A rebase whenever `main` moves.** Each update would be tested on the newest `main`, but on busy Mondays toolkit's weekly pull request could keep missing the window.
- **Paid or self-hosted Renovate.** Mend Renovate Enterprise runs each repo hourly with 16 jobs at once, for up to $250 per developer per year on Mend's pricing page on 2026-12-10. Renovate itself is free under AGPL-3.0 and could run on a timer in GitHub Actions. That would need a GitHub App key stored as a secret, and upkeep. Neither option cuts the number of pull requests on its own: the weekly pull request does.
