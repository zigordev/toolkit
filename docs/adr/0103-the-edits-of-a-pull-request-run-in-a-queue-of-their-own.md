# 0103. The edits of a pull request run in a queue of their own

- Status: accepted
- Date: 2026-12-29
- Supersedes: the lines of [0092](0092-a-pull-requests-run-is-cancelled-only-by-a-new-push.md) that make the run of an edit wait for the run of a push

## Context

[Record 0092](0092-a-pull-requests-run-is-cancelled-only-by-a-new-push.md) lets only the run of a new push cancel a run in progress, so that Renovate can merge an update that it pushed and then edited. It took for granted that the push's run starts first, and the edit's about 2 seconds later. Both runs shared one concurrency group, `ci-<ref>`.

- From the day each repo got that rule, 2026-12-22 for toolkit, platform and notifications, to 2026-12-29, Renovate's updates started two runs on the same commit 62 times. In 58 of them GitHub created both within a second of each other, and it can create either of the two first.
- When the edit's run comes first, the push's run cancels it, on the same commit. The `check` of the cancelled run fails, Renovate reads the commit as red, and it never merges, although the other run is green.
- That happened 6 times: 2 in toolkit, 2 in platform and 2 in cv. cv#54 waited until it was merged by hand on 2026-12-29, and toolkit#406 was still open that day.

On 2026-12-29 the owner chose that the two runs get queues of their own.

## Decision

- In every repo's `ci.yml`, the runs of a pull request wait in two concurrency groups:
  - `ci-<ref>` holds the runs of its commits: opened, synchronize and reopened;
  - `ci-<ref>-edits` holds the runs of its edits: edited, labeled and unlabeled.
- Only the run of a new push cancels, as record 0092 says, and only in the group of the commits. So a push never cancels the run of an edit.
- Every run still goes through the whole pipeline, and each group still keeps one waiting run, whose place a newer one takes.
- On `main` nothing changes: its runs keep the group `ci-<ref>`, and none is cancelled there.
- The pipeline's test holds both lines in toolkit's caller and in the template's.

## Consequences

- **Renovate:** both runs of an update finish, whichever GitHub creates first. So updates merge by themselves, on a weekday between 08:00 and 18:00, as [record 0077](0077-renovate-brings-patch-and-minor-updates-once-a-week.md) says.
- **Time:** the two runs go side by side, so an update waits for one run in place of two.
- **Machines:** an update asks for twice as many at once. [GitHub's limit](https://docs.github.com/en/actions/reference/limits) on the Free plan is 20 jobs at a time, 5 of them on macOS. On 2026-12-24, 28 of our jobs ran at the same time. In the two busiest half hours of that day 14 jobs waited more than 30 seconds, the longest 303 seconds, and none was cancelled for the limit.
- **Our own pull requests:** the run of an edit starts at once. A push no longer cancels the run of an earlier edit, which then finishes for nothing on the old commit. Runs are free on public repos.
- **What stays:** a job that GitHub cancels itself, such as an iPhone job that no Mac picked up, still fails `check`. `rerun.yml` runs it again only in the newest run of the commit, as [record 0095](0095-a-job-that-no-machine-picked-up-runs-again-by-itself.md) says, so the older of the two runs can stay red.
- **Proof:** tried on cv#59 on 2026-12-29. The run of an edit started beside the pull request's first run, 11 seconds after it. A push came a minute later. It cancelled the first run, on the old commit, and left the edit's run alone, which ended green. The push and a second edit arrived within a second of each other, as Renovate's do, and both of their runs ended green on the same commit.
- **Rollout:** toolkit's caller and the template's change here, so every new product starts with the rule. platform, notifications, cv and gpool each change their own `ci.yml`, in a pull request of their own.

## Alternatives considered

- **Check the title and the description in a pipeline of their own**, as a large company would. Record 0092 holds the reasons for and against, and they still stand: every repo's ruleset would need a second required check.
- **A queue for each commit**, with the commit in the group's name:
  - For: no run of a commit ever cancels another run of the same commit.
  - Against: a new push would not cancel the run of the old commit either, and in toolkit that run can hold a Mac for half an hour.
- **Let more runs wait**, with GitHub's `queue: max`:
  - Against: it changes how many runs wait, not which run is cancelled, and GitHub refuses it together with `cancel-in-progress: true`.
- **Keep merging the stuck updates by hand:**
  - For: nothing changes.
  - Against: about one update in ten waits for a session and for the owner's word.
